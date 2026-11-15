import { Planner } from '../models/Planner.js';
import { Syllabus } from '../models/Syllabus.js';
import { User } from '../models/User.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { SyllabusTopic } from '../models/SyllabusTopic.js';
import {
  generateStudySchedule,
  executeTaskRollover,
  rescheduleOverdueTasks,
  formatDateISO
} from '../services/schedulingEngine.js';
import { awardUserXP } from '../services/gamificationService.js';

export const generateSchedule = async (req, res, next) => {
  try {
    const { syllabusId, startDate, targetExamDate } = req.body;

    let subjects = [];
    let syllabusTitle = 'Personal Study Plan';
    let totalTopicsCount = 0;

    if (syllabusId) {
      const syllabus = await Syllabus.findById(syllabusId);
      if (syllabus) {
        subjects = syllabus.subjects || [];
        syllabusTitle = syllabus.courseTitle;
        totalTopicsCount = syllabus.totalTopics;
      }
    }

    // If no syllabus found, check user profile or provide defaults
    if (!subjects || subjects.length === 0) {
      subjects = [
        {
          subjectName: 'Core Foundations',
          topics: [
            { topicName: 'Foundational Theory & Models', estimatedMinutes: 60 },
            { topicName: 'Problem Solving & Pattern Analysis', estimatedMinutes: 90 },
            { topicName: 'Applied System Architecture', estimatedMinutes: 75 }
          ]
        }
      ];
      totalTopicsCount = 3;
    }

    const user = await User.findById(req.user._id);
    const dailyHours = user?.profile?.dailyAvailableHours || 2;
    const preferredDays = user?.profile?.preferredStudyDays || ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    const generated = generateStudySchedule({
      subjects,
      startDate: startDate || formatDateISO(new Date()),
      targetExamDate,
      dailyAvailableHours: dailyHours,
      preferredStudyDays: preferredDays
    });

    // Upsert or replace student's planner
    let planner = await Planner.findOne({ studentId: req.user._id });
    if (planner) {
      planner.syllabusId = syllabusId || null;
      planner.syllabusMeta = {
        title: syllabusTitle,
        parsedAt: new Date(),
        totalTopics: totalTopicsCount
      };
      planner.startDate = generated.startDate;
      planner.targetExamDate = generated.targetExamDate;
      planner.density = generated.density;
      planner.subjects = generated.subjects;
      planner.schedule = generated.schedule;
      await planner.save();
    } else {
      planner = await Planner.create({
        studentId: req.user._id,
        syllabusId: syllabusId || null,
        syllabusMeta: {
          title: syllabusTitle,
          parsedAt: new Date(),
          totalTopics: totalTopicsCount
        },
        startDate: generated.startDate,
        targetExamDate: generated.targetExamDate,
        density: generated.density,
        subjects: generated.subjects,
        schedule: generated.schedule
      });
    }

    // Populate UserTopicProgress collection (Requirement 6)
    for (const day of generated.schedule) {
      for (const t of day.topics) {
        let topicDoc = await SyllabusTopic.findOne({ title: t.topicName });
        if (!topicDoc) {
          topicDoc = await SyllabusTopic.create({
            source_type: 'STUDENT_UPLOAD',
            student_id: req.user._id,
            classroom_id: null,
            title: t.topicName,
            chapter: day.subjectName || '',
            subject_name: t.subjectName || day.subjectName,
            estimated_minutes: t.estimatedMinutes || 60,
            difficulty: 'MEDIUM'
          });
        }

        const existingProg = await UserTopicProgress.findOne({
          student_id: req.user._id,
          topic_id: topicDoc._id
        });

        if (!existingProg) {
          await UserTopicProgress.create({
            student_id: req.user._id,
            topic_id: topicDoc._id,
            status: 'PENDING',
            assigned_date: day.date,
            completed_at: null,
            rescheduled_count: 0
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'AI study schedule generated successfully.',
      planner
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayTasks = async (req, res, next) => {
  try {
    const planner = await Planner.findOne({ studentId: req.user._id });

    if (!planner || !planner.schedule || planner.schedule.length === 0) {
      return res.status(200).json({
        success: true,
        tasks: [],
        message: 'No study plan found. Please upload a syllabus to generate your daily plan.'
      });
    }

    const todayStr = formatDateISO(new Date());
    const user = await User.findById(req.user._id);
    const dailyHours = user?.profile?.dailyAvailableHours || 2;

    // Automated Rollover Check (Requirement 2):
    // If there are uncompleted tasks from past days, automatically execute rollover
    // to the next free day on the student's study calendar without clustering.
    const rolloverResult = executeTaskRollover(planner.schedule, {
      dailyAvailableHours: dailyHours,
      asOfDate: todayStr,
      includeToday: false
    });

    if (rolloverResult.rescheduledCount > 0) {
      planner.schedule = rolloverResult.updatedSchedule;
      await planner.save();

      // Sync UserTopicProgress rescheduled dates & counts
      for (const item of rolloverResult.rolledOverTasks) {
        const topicDoc = await SyllabusTopic.findOne({ title: item.topicName });
        if (topicDoc) {
          await UserTopicProgress.updateOne(
            { student_id: req.user._id, topic_id: topicDoc._id },
            {
              $set: { assigned_date: item.toDay, status: 'PENDING' },
              $inc: { rescheduled_count: 1 }
            }
          );
        }
      }
    }

    // Look for today's entry
    let dayEntry = planner.schedule.find(d => d.date === todayStr);

    // If today is a rest day or not scheduled, find first upcoming day
    if (!dayEntry) {
      dayEntry = planner.schedule.find(d => d.date >= todayStr) || planner.schedule[0];
    }

    const tasks = (dayEntry?.topics || []).map(topic => ({
      _id: topic._id || topic.topicId,
      taskId: topic._id || topic.topicId,
      topicId: topic.topicId,
      topicName: topic.topicName,
      subjectName: topic.subjectName,
      estimatedHours: topic.estimatedHours || 1,
      estimatedMinutes: topic.estimatedMinutes || 60,
      completed: !!topic.completed,
      status: topic.completed ? 'COMPLETED' : (topic.status || 'PENDING'),
      rescheduled_count: topic.rescheduled_count || 0,
      date: dayEntry.date
    }));

    res.status(200).json({
      success: true,
      date: dayEntry?.date || todayStr,
      tasks,
      rolledOverCount: rolloverResult.rescheduledCount || 0
    });
  } catch (error) {
    next(error);
  }
};

export const toggleTaskCompletion = async (req, res, next) => {
  try {
    const taskId = req.body.taskId || req.params.taskId;
    const { date, topicId } = req.body;

    const planner = await Planner.findOne({ studentId: req.user._id });
    if (!planner) {
      return res.status(404).json({ success: false, error: 'Planner not found for this student.' });
    }

    let foundTopic = null;
    let foundDay = null;

    // Search through all schedule days and topics
    for (const day of planner.schedule) {
      if (date && day.date !== date) continue;

      for (const topic of day.topics) {
        if (
          (taskId && (topic._id.toString() === taskId || topic.topicId === taskId)) ||
          (topicId && topic.topicId === topicId)
        ) {
          foundTopic = topic;
          foundDay = day;
          break;
        }
      }
      if (foundTopic) break;
    }

    if (!foundTopic) {
      return res.status(404).json({ success: false, error: 'Topic not found in your study planner.' });
    }

    // Toggle completion status
    foundTopic.completed = !foundTopic.completed;
    foundTopic.completedAt = foundTopic.completed ? new Date() : null;
    foundTopic.status = foundTopic.completed ? 'COMPLETED' : 'PENDING';

    // Recalculate subject completion summary
    if (foundTopic.subjectName && Array.isArray(planner.subjects)) {
      const sub = planner.subjects.find(s => s.subjectName === foundTopic.subjectName);
      if (sub) {
        let count = 0;
        planner.schedule.forEach(d => {
          d.topics.forEach(t => {
            if (t.subjectName === sub.subjectName && t.completed) count++;
          });
        });
        sub.completedTopicsCount = count;
      }
    }

    await planner.save();

    // Sync UserTopicProgress collection (Requirement 6)
    const topicDoc = await SyllabusTopic.findOne({ title: foundTopic.topicName });
    if (topicDoc) {
      await UserTopicProgress.updateOne(
        { student_id: req.user._id, topic_id: topicDoc._id },
        {
          $set: {
            status: foundTopic.completed ? 'COMPLETED' : 'PENDING',
            completed_at: foundTopic.completed ? new Date() : null
          }
        }
      );
    }

    // Award +50 XP if marked as completed, deduct if uncompleted
    let updatedUser = null;
    if (foundTopic.completed) {
      updatedUser = await awardUserXP(req.user._id, 50, 'TASK_COMPLETED');
    } else {
      updatedUser = await awardUserXP(req.user._id, -50, 'TASK_UNCOMPLETED');
    }

    res.status(200).json({
      success: true,
      message: foundTopic.completed ? 'Topic completed! +50 XP awarded.' : 'Topic marked as pending.',
      topic: foundTopic,
      userXp: updatedUser?.gamification?.xp || 0,
      currentStreak: updatedUser?.gamification?.currentStreak || 0
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Explicit Task Rollover & Rescheduling Endpoint (Requirement 2)
 */
export const rescheduleTasks = async (req, res, next) => {
  try {
    const planner = await Planner.findOne({ studentId: req.user._id });
    if (!planner) {
      return res.status(404).json({ success: false, error: 'No active study planner found.' });
    }

    const user = await User.findById(req.user._id);
    const dailyHours = user?.profile?.dailyAvailableHours || 2;
    const includeToday = req.body?.includeToday || false;

    const result = executeTaskRollover(planner.schedule, {
      dailyAvailableHours: dailyHours,
      includeToday
    });

    planner.schedule = result.updatedSchedule;
    await planner.save();

    // Sync UserTopicProgress
    for (const item of result.rolledOverTasks || []) {
      const topicDoc = await SyllabusTopic.findOne({ title: item.topicName });
      if (topicDoc) {
        await UserTopicProgress.updateOne(
          { student_id: req.user._id, topic_id: topicDoc._id },
          {
            $set: { assigned_date: item.toDay, status: 'PENDING' },
            $inc: { rescheduled_count: 1 }
          }
        );
      }
    }

    res.status(200).json({
      success: true,
      message: result.message,
      rescheduledCount: result.rescheduledCount,
      rolledOverTasks: result.rolledOverTasks,
      schedule: planner.schedule
    });
  } catch (error) {
    next(error);
  }
};

export const getFullPlanner = async (req, res, next) => {
  try {
    const planner = await Planner.findOne({ studentId: req.user._id });
    if (!planner) {
      return res.status(200).json({ success: true, planner: null });
    }

    const todayStr = formatDateISO(new Date());
    const user = await User.findById(req.user._id);
    const dailyHours = user?.profile?.dailyAvailableHours || 2;

    // Automated rollover check
    const rolloverResult = executeTaskRollover(planner.schedule, {
      dailyAvailableHours: dailyHours,
      asOfDate: todayStr,
      includeToday: false
    });

    if (rolloverResult.rescheduledCount > 0) {
      planner.schedule = rolloverResult.updatedSchedule;
      await planner.save();
    }

    res.status(200).json({
      success: true,
      planner,
      rolledOverCount: rolloverResult.rescheduledCount || 0
    });
  } catch (error) {
    next(error);
  }
};
