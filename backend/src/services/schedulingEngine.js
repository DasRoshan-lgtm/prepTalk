import mongoose from 'mongoose';
import { Planner } from '../models/Planner.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { SyllabusTopic } from '../models/SyllabusTopic.js';

/**
 * Helper to format a Date object as YYYY-MM-DD
 */
export const formatDateISO = (date) => {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

/**
 * Helper to get short weekday name (MON, TUE, WED, etc.)
 */
export const getDayOfWeek = (date) => {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return days[new Date(date).getDay()];
};

/**
 * Builds a structured daily study schedule from syllabus subjects and date constraints.
 */
export const generateStudySchedule = ({
  subjects = [],
  startDate = formatDateISO(new Date()),
  targetExamDate,
  dailyAvailableHours = 2,
  preferredStudyDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
}) => {
  const start = new Date(startDate);
  // Default to 30 days from start if targetExamDate is not specified
  const target = targetExamDate
    ? new Date(targetExamDate)
    : new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);

  const diffTime = Math.max(1000 * 60 * 60 * 24, target.getTime() - start.getTime());
  const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  // Flatten all topics across subjects with their subject context
  const allTopics = [];
  const subjectsSummary = [];

  subjects.forEach(sub => {
    let subTopicCount = 0;
    (sub.topics || []).forEach(t => {
      subTopicCount++;
      const estMinutes = Number(t.estimatedMinutes) || 60;
      allTopics.push({
        topicId: t.topicId || new mongoose.Types.ObjectId().toString(),
        topicName: t.topicName,
        subjectName: sub.subjectName,
        estimatedMinutes: estMinutes,
        estimatedHours: Math.round((estMinutes / 60) * 10) / 10,
        completed: false,
        completedAt: null,
        rescheduled_count: 0,
        status: 'PENDING'
      });
    });

    subjectsSummary.push({
      subjectId: sub.subjectId || new mongoose.Types.ObjectId().toString(),
      subjectName: sub.subjectName,
      totalTopicsCount: subTopicCount,
      completedTopicsCount: 0
    });
  });

  const totalEstimatedHours = allTopics.reduce((sum, t) => sum + t.estimatedHours, 0);
  const totalCapacityHours = totalDays * dailyAvailableHours;
  const density = totalEstimatedHours > totalCapacityHours ? 'HIGH_DENSITY' : 'NORMAL';

  const schedule = [];
  let topicIndex = 0;
  let currentDate = new Date(start);

  while (topicIndex < allTopics.length) {
    const dateStr = formatDateISO(currentDate);
    const dayName = getDayOfWeek(currentDate);

    // Check if day is preferred study day
    if (preferredStudyDays.includes(dayName)) {
      let dayAllocatedMinutes = 0;
      const maxDayMinutes = dailyAvailableHours * 60;
      const dayTopics = [];
      let dominantSubject = '';

      while (topicIndex < allTopics.length && dayAllocatedMinutes < maxDayMinutes) {
        const currentTopic = allTopics[topicIndex];
        dayTopics.push({ ...currentTopic });
        dominantSubject = currentTopic.subjectName;
        dayAllocatedMinutes += currentTopic.estimatedMinutes;
        topicIndex++;
      }

      if (dayTopics.length > 0) {
        schedule.push({
          date: dateStr,
          dayOfWeek: dayName,
          subjectName: dominantSubject,
          topics: dayTopics
        });
      }
    }

    // Advance to next day
    currentDate.setDate(currentDate.getDate() + 1);

    // Safeguard to prevent infinite loops (max 365 days)
    if (schedule.length > 365) break;
  }

  return {
    startDate: formatDateISO(start),
    targetExamDate: formatDateISO(target),
    totalDays,
    density,
    subjects: subjectsSummary,
    schedule
  };
};

/**
 * Dynamic Task Rollover Engine (Requirement 2):
 * Tracks uncompleted / missed daily study tasks assigned to students.
 * If a student fails to mark an assigned task as DONE by the end of the day or session boundary,
 * reassigns that pending task to the next free day on their study calendar without clustering
 * or creating schedule overlaps.
 */
export const executeTaskRollover = (currentSchedule = [], options = {}) => {
  const {
    dailyAvailableHours = 2,
    asOfDate = formatDateISO(new Date()),
    includeToday = false,
    maxTopicsPerDay = 3
  } = options;

  const maxDailyMinutes = dailyAvailableHours * 60;
  const overdueTasks = [];
  const preservedPastSchedule = [];
  const futureSchedule = [];

  // 1. Separate past vs future days, identifying pending uncompleted tasks
  currentSchedule.forEach(day => {
    const isPast = includeToday ? day.date <= asOfDate : day.date < asOfDate;

    if (isPast) {
      const completedOnly = [];
      (day.topics || []).forEach(topic => {
        if (topic.completed || topic.status === 'COMPLETED') {
          completedOnly.push(topic);
        } else {
          // Uncompleted / Pending task detected! Collect for rollover
          const reschedCount = (topic.rescheduled_count || 0) + 1;
          overdueTasks.push({
            topicId: topic.topicId || (topic._id ? topic._id.toString() : new mongoose.Types.ObjectId().toString()),
            topicName: topic.topicName,
            subjectName: topic.subjectName,
            estimatedMinutes: topic.estimatedMinutes || 60,
            estimatedHours: topic.estimatedHours || 1,
            completed: false,
            completedAt: null,
            status: 'PENDING',
            rescheduled_count: reschedCount,
            originalDate: day.date
          });
        }
      });

      preservedPastSchedule.push({
        ...(day.toObject ? day.toObject() : day),
        topics: completedOnly
      });
    } else {
      futureSchedule.push(day.toObject ? day.toObject() : day);
    }
  });

  // If no overdue tasks found, return original schedule untouched
  if (overdueTasks.length === 0) {
    return {
      updatedSchedule: currentSchedule,
      rescheduledCount: 0,
      rolledOverTasks: [],
      message: 'All daily tasks are up-to-date. No rollover needed!'
    };
  }

  const rolledOverDetails = [];
  let overdueIdx = 0;

  // 2. Next Free Day Allocation (Without clustering or overlaps)
  // Step A: Check upcoming future days in chronological order for capacity
  for (let i = 0; i < futureSchedule.length && overdueIdx < overdueTasks.length; i++) {
    const day = futureSchedule[i];
    const currentAllocatedMinutes = (day.topics || []).reduce((acc, t) => acc + (t.estimatedMinutes || 60), 0);
    const currentTopicCount = (day.topics || []).length;

    // Check if day has free capacity for another topic
    const nextTask = overdueTasks[overdueIdx];
    const taskMinutes = nextTask.estimatedMinutes || 60;

    if (currentAllocatedMinutes + taskMinutes <= maxDailyMinutes && currentTopicCount < maxTopicsPerDay) {
      // Free slot found! Assign to this next free day
      day.topics.push({
        topicId: nextTask.topicId,
        topicName: nextTask.topicName,
        subjectName: nextTask.subjectName,
        estimatedMinutes: nextTask.estimatedMinutes,
        estimatedHours: nextTask.estimatedHours,
        completed: false,
        completedAt: null,
        status: 'PENDING',
        rescheduled_count: nextTask.rescheduled_count
      });

      rolledOverDetails.push({
        topicId: nextTask.topicId,
        topicName: nextTask.topicName,
        fromDay: nextTask.originalDate,
        toDay: day.date,
        rescheduledCount: nextTask.rescheduled_count
      });

      overdueIdx++;
    }
  }

  // Step B: If there are still overdue tasks remaining (e.g. all future days are full),
  // append new free days onto the end of the calendar without overlap or clustering
  let lastDate = futureSchedule.length > 0
    ? new Date(futureSchedule[futureSchedule.length - 1].date)
    : new Date(asOfDate);

  while (overdueIdx < overdueTasks.length) {
    lastDate.setDate(lastDate.getDate() + 1);
    const dateStr = formatDateISO(lastDate);
    const dayTopics = [];
    let minutes = 0;

    while (overdueIdx < overdueTasks.length && minutes + (overdueTasks[overdueIdx].estimatedMinutes || 60) <= maxDailyMinutes && dayTopics.length < maxTopicsPerDay) {
      const task = overdueTasks[overdueIdx];
      dayTopics.push({
        topicId: task.topicId,
        topicName: task.topicName,
        subjectName: task.subjectName,
        estimatedMinutes: task.estimatedMinutes,
        estimatedHours: task.estimatedHours,
        completed: false,
        completedAt: null,
        status: 'PENDING',
        rescheduled_count: task.rescheduled_count
      });

      rolledOverDetails.push({
        topicId: task.topicId,
        topicName: task.topicName,
        fromDay: task.originalDate,
        toDay: dateStr,
        rescheduledCount: task.rescheduled_count
      });

      minutes += task.estimatedMinutes || 60;
      overdueIdx++;
    }

    if (dayTopics.length > 0) {
      futureSchedule.push({
        date: dateStr,
        dayOfWeek: getDayOfWeek(lastDate),
        subjectName: dayTopics[0].subjectName,
        topics: dayTopics
      });
    }
  }

  // Recombine preserved past schedule and updated future schedule
  const finalSchedule = [...preservedPastSchedule, ...futureSchedule];

  return {
    updatedSchedule: finalSchedule,
    rescheduledCount: overdueTasks.length,
    rolledOverTasks: rolledOverDetails,
    message: `Automated Rollover: ${overdueTasks.length} pending task(s) reassigned to next free day without schedule clustering.`
  };
};

/**
 * Backwards compatibility alias for rescheduleOverdueTasks
 */
export const rescheduleOverdueTasks = (currentSchedule = [], dailyAvailableHours = 2) => {
  const result = executeTaskRollover(currentSchedule, { dailyAvailableHours, includeToday: false });
  return {
    updatedSchedule: result.updatedSchedule,
    rescheduledCount: result.rescheduledCount,
    message: result.message
  };
};

/**
 * Automated Schedule Ingestion Engine (Requirement 3):
 * Automatically injects and generates personalized study plans into a student's
 * calendar based on the teacher's published syllabus.
 */
export const injectClassroomScheduleIntoStudent = async ({
  studentId,
  classroom,
  syllabus,
  dailyAvailableHours = 2,
  preferredStudyDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
}) => {
  const subjects = syllabus.subjects || classroom.syllabus?.subjects || [];
  if (!subjects || subjects.length === 0) return null;

  const generated = generateStudySchedule({
    subjects,
    startDate: formatDateISO(new Date()),
    dailyAvailableHours,
    preferredStudyDays
  });

  // Upsert or update student's Planner
  let planner = await Planner.findOne({ studentId });
  if (planner) {
    planner.syllabusId = syllabus._id || classroom.syllabusId || null;
    planner.syllabusMeta = {
      title: syllabus.courseTitle || classroom.syllabus?.courseTitle || classroom.classroomName,
      parsedAt: new Date(),
      totalTopics: syllabus.totalTopics || classroom.syllabus?.totalTopics || subjects.length
    };
    planner.startDate = generated.startDate;
    planner.targetExamDate = generated.targetExamDate;
    planner.density = generated.density;
    planner.subjects = generated.subjects;
    planner.schedule = generated.schedule;
    await planner.save();
  } else {
    planner = await Planner.create({
      studentId,
      syllabusId: syllabus._id || classroom.syllabusId || null,
      syllabusMeta: {
        title: syllabus.courseTitle || classroom.syllabus?.courseTitle || classroom.classroomName,
        parsedAt: new Date(),
        totalTopics: syllabus.totalTopics || classroom.syllabus?.totalTopics || subjects.length
      },
      startDate: generated.startDate,
      targetExamDate: generated.targetExamDate,
      density: generated.density,
      subjects: generated.subjects,
      schedule: generated.schedule
    });
  }

  // Populate UserTopicProgress collection for granular topic tracking (Requirement 6)
  for (const day of generated.schedule) {
    for (const t of day.topics) {
      // Find matching or create SyllabusTopic
      let syllabusTopic = await SyllabusTopic.findOne({
        classroom_id: classroom._id,
        title: t.topicName
      });

      if (!syllabusTopic) {
        syllabusTopic = await SyllabusTopic.create({
          source_type: 'TEACHER_CLASSROOM',
          classroom_id: classroom._id,
          student_id: null,
          title: t.topicName,
          chapter: day.subjectName || '',
          subject_name: t.subjectName || day.subjectName,
          estimated_minutes: t.estimatedMinutes || 60,
          difficulty: 'MEDIUM'
        });
      }

      // Check if progress already exists
      const existingProgress = await UserTopicProgress.findOne({
        student_id: studentId,
        topic_id: syllabusTopic._id
      });

      if (!existingProgress) {
        await UserTopicProgress.create({
          student_id: studentId,
          topic_id: syllabusTopic._id,
          status: 'PENDING',
          assigned_date: day.date,
          completed_at: null,
          rescheduled_count: 0
        });
      }
    }
  }

  return planner;
};
