import { chatWithAITutor, generateMCQQuiz } from '../services/geminiService.js';
import { TestResult } from '../models/TestResult.js';
import { User } from '../models/User.js';
import { Planner } from '../models/Planner.js';
import { Syllabus } from '../models/Syllabus.js';
import { Classroom } from '../models/Classroom.js';
import { awardUserXP, updateDynamicStudentStatus } from '../services/gamificationService.js';
import { createNotification } from './notificationController.js';

export const tutorChat = async (req, res, next) => {
  try {
    const { prompt, history = [], context = {} } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ success: false, error: 'Please provide a question or topic prompt.' });
    }

    const reply = await chatWithAITutor(prompt.trim(), history, context);

    res.status(200).json({
      success: true,
      reply
    });
  } catch (error) {
    next(error);
  }
};

export const generateQuiz = async (req, res, next) => {
  try {
    const {
      subjectName = 'Computer Science',
      unitName = '',
      topicName = 'Core Topics',
      difficulty = 'MEDIUM',
      count = 10,
      questionType = 'MCQ'
    } = req.body;

    const questions = await generateMCQQuiz(
      subjectName,
      topicName,
      Number(count) || 10,
      { unitName, difficulty, questionType }
    );

    res.status(200).json({
      success: true,
      subjectName,
      unitName,
      topicName,
      difficulty,
      questionType,
      totalQuestions: questions.length,
      questions
    });
  } catch (error) {
    next(error);
  }
};

export const submitQuiz = async (req, res, next) => {
  try {
    const {
      subjectName = 'General Studies',
      topicName = 'Practice Assessment',
      questions = [],
      selectedAnswers = {},
      timeSpentSeconds = 0
    } = req.body;

    if (!questions || questions.length === 0) {
      return res.status(400).json({ success: false, error: 'Questions payload missing.' });
    }

    let correctCount = 0;
    const evaluatedQuestions = questions.map((q, idx) => {
      const selected = selectedAnswers[idx] !== undefined ? Number(selectedAnswers[idx]) : -1;
      const isCorrect = selected === q.correctOptionIndex;
      if (isCorrect) correctCount++;

      return {
        questionText: q.questionText,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        selectedOptionIndex: selected,
        isCorrect,
        explanation: q.explanation || ''
      };
    });

    const total = questions.length;
    const scorePercentage = Math.round((correctCount / total) * 100);

    let diagnostic = '';
    if (scorePercentage >= 80) {
      diagnostic = 'Outstanding mastery! Concepts are well-solidified. Ready for advanced problem solving.';
    } else if (scorePercentage >= 60) {
      diagnostic = 'Good conceptual understanding. Review missed questions and explanations to bridge gaps.';
    } else {
      diagnostic = 'Foundational review recommended. Focus on core invariants and schedule a review session with the AI Tutor.';
    }

    const testRecord = await TestResult.create({
      studentId: req.user._id,
      subjectName,
      topicName,
      totalQuestions: total,
      correctAnswersCount: correctCount,
      scorePercentage,
      timeSpentSeconds,
      diagnosticSummary: diagnostic,
      questions: evaluatedQuestions
    });

    // Award XP: +10 XP per correct question + bonus if >= 80%
    const xpGained = (correctCount * 10) + (scorePercentage >= 80 ? 50 : 0);
    const actionType = scorePercentage === 100 ? 'QUIZ_PERFECT' : 'QUIZ_COMPLETED';
    const updatedUser = await awardUserXP(req.user._id, xpGained, actionType);

    // Update dynamic status
    await updateDynamicStudentStatus(updatedUser, 60, scorePercentage);

    // Create Notification for the student
    await createNotification({
      recipientId: req.user._id,
      type: 'MOCK_TEST',
      title: `Mock Test Completed: ${scorePercentage}% 🎯`,
      message: `You completed "${topicName}" (${subjectName}) with ${correctCount}/${total} correct (+${xpGained} XP awarded).`,
      link: '/mock-test'
    });

    // Comparison analytics matching design (You vs Topper vs Average)
    const analyticsComparison = {
      userScore: scorePercentage,
      topperScore: 96,
      averageScore: 72,
      timeTakenMins: Math.max(1, Math.round(timeSpentSeconds / 60)),
      totalMarks: total * 10,
      scaledScore: Math.round((scorePercentage / 100) * (total * 10))
    };

    res.status(200).json({
      success: true,
      message: `Quiz submitted successfully! Score: ${scorePercentage}% (+${xpGained} XP)`,
      testId: testRecord._id,
      scorePercentage,
      correctCount,
      totalQuestions: total,
      xpGained,
      diagnostic,
      analyticsComparison,
      evaluatedQuestions
    });
  } catch (error) {
    next(error);
  }
};

export const getQuizHistory = async (req, res, next) => {
  try {
    const history = await TestResult.find({ studentId: req.user._id })
      .sort({ completedAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Real Student Analytics computed dynamically from database TestResult records
 */
export const getStudentAnalytics = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    // Fetch all test attempts for the student
    const testResults = await TestResult.find({ studentId }).sort({ completedAt: 1 });
    const totalTests = testResults ? testResults.length : 0;
    const hasTakenTest = totalTests > 0;
    const isTestGated = !hasTakenTest;

    // Requirement 4: Pending Topics Pipeline Verification
    // Render "Pending Topics" dynamically ONLY IF:
    // 1. The student has uploaded their own custom syllabus, OR
    // 2. The student has joined a classroom where the teacher has uploaded/published a syllabus.
    const studentSyllabus = await Syllabus.findOne({ userId: studentId });
    const hasUploadedSyllabus = !!studentSyllabus;

    let hasClassroomSyllabus = false;
    if (req.user.classroomId) {
      const classroom = await Classroom.findById(req.user.classroomId);
      if (classroom && (classroom.syllabusId || (classroom.syllabus && classroom.syllabus.subjects && classroom.syllabus.subjects.length > 0))) {
        hasClassroomSyllabus = true;
      }
    }
    if (!hasClassroomSyllabus) {
      const joinedClassrooms = await Classroom.find({ studentIds: studentId });
      for (const c of joinedClassrooms) {
        if (c.syllabusId || (c.syllabus && c.syllabus.subjects && c.syllabus.subjects.length > 0)) {
          hasClassroomSyllabus = true;
          break;
        }
      }
    }

    const canViewPendingTopics = hasUploadedSyllabus || hasClassroomSyllabus;

    // Fetch planner progress to compute covered vs pending topics
    const planner = await Planner.findOne({ studentId });
    let plannedTopicsCount = 0;
    let completedPlannedCount = 0;
    const coveredTopics = [];
    const pendingTopics = [];

    if (planner && planner.schedule) {
      planner.schedule.forEach(day => {
        (day.topics || []).forEach(t => {
          plannedTopicsCount++;
          const topicItem = {
            _id: t._id || t.topicId,
            topicName: t.topicName,
            subjectName: t.subjectName || planner.syllabusMeta?.title || 'Core Subject',
            estimatedMinutes: t.estimatedMinutes || 60,
            date: day.date,
            completed: !!t.completed
          };
          if (t.completed) {
            completedPlannedCount++;
            coveredTopics.push(topicItem);
          } else {
            pendingTopics.push(topicItem);
          }
        });
      });
    }

    // Filter pendingTopics based on Requirement 4
    const dynamicPendingTopics = canViewPendingTopics ? pendingTopics : [];

    // Test-Gated Analytics (Requirement 4):
    // Lock analytics view by default. Visible only after student has taken/submitted at least one test.
    if (isTestGated) {
      return res.status(200).json({
        success: true,
        isTestGated: true,
        hasTakenTest: false,
        message: 'Analytics view is locked. You must complete and submit at least one mock test to unlock your performance analytics.',
        hasUploadedSyllabus,
        hasClassroomSyllabus,
        canViewPendingTopics,
        summary: {
          totalTestsAttempted: 0,
          totalTestsCompleted: 0,
          averageScore: 0,
          overallAccuracy: 0,
          accuracy: 0,
          totalQuestionsAnswered: 0,
          totalCorrectAnswers: 0,
          plannedTopicsCount,
          completedPlannedCount,
          pendingTopicsCount: dynamicPendingTopics.length,
          studyPlanProgressPct: 0
        },
        coveredTopics: [],
        pendingTopics: dynamicPendingTopics,
        subjectBreakdown: [],
        subjectPerformance: [],
        strongTopics: [],
        weakTopics: [],
        scoreTimeline: [],
        recentTests: []
      });
    }

    const hasTests = testResults && testResults.length > 0;
    const hasPlanner = plannedTopicsCount > 0;
    const hasData = hasTests || hasPlanner;

    // totalTests already declared above (line ~184) — reuse it
    let totalQuestions = 0;
    let totalCorrect = 0;
    let scoreSum = 0;

    const subjectMap = {};
    const topicMap = {};
    const scoreTimeline = [];

    if (hasTests) {
      testResults.forEach(test => {
        totalQuestions += (test.totalQuestions || 0);
        totalCorrect += (test.correctAnswersCount || 0);
        scoreSum += (test.scorePercentage || 0);

        const subName = test.subjectName || 'General Studies';
        if (!subjectMap[subName]) {
          subjectMap[subName] = {
            subjectName: subName,
            testsCount: 0,
            scoreSum: 0,
            questionsCount: 0,
            correctCount: 0
          };
        }
        subjectMap[subName].testsCount++;
        subjectMap[subName].scoreSum += (test.scorePercentage || 0);
        subjectMap[subName].questionsCount += (test.totalQuestions || 0);
        subjectMap[subName].correctCount += (test.correctAnswersCount || 0);

        const topName = test.topicName || 'General Topic';
        if (!topicMap[topName]) {
          topicMap[topName] = {
            topicName: topName,
            subjectName: subName,
            testsCount: 0,
            scoreSum: 0
          };
        }
        topicMap[topName].testsCount++;
        topicMap[topName].scoreSum += (test.scorePercentage || 0);

        scoreTimeline.push({
          date: test.completedAt ? new Date(test.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent',
          score: test.scorePercentage,
          subject: subName,
          topic: topName
        });
      });
    }

    const averageScore = totalTests > 0 ? Math.round(scoreSum / totalTests) : 0;
    const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    const subjectBreakdown = Object.values(subjectMap).map(s => ({
      subjectName: s.subjectName,
      testsTaken: s.testsCount,
      averageScore: Math.round(s.scoreSum / s.testsCount),
      accuracy: s.questionsCount > 0 ? Math.round((s.correctCount / s.questionsCount) * 100) : 0
    }));

    const topicAverages = Object.values(topicMap).map(t => ({
      topicName: t.topicName,
      subjectName: t.subjectName,
      averageScore: Math.round(t.scoreSum / t.testsCount),
      testsCount: t.testsCount
    }));

    const strongTopics = topicAverages.filter(t => t.averageScore >= 75).sort((a, b) => b.averageScore - a.averageScore);
    const weakTopics = topicAverages.filter(t => t.averageScore < 70).sort((a, b) => a.averageScore - b.averageScore);

    const recentScore = totalTests > 0 ? testResults[testResults.length - 1].scorePercentage : null;
    const studyPlanProgressPct = plannedTopicsCount > 0 ? Math.round((completedPlannedCount / plannedTopicsCount) * 100) : 0;

    const analyticsPayload = {
      hasData,
      isTestGated: false,
      hasTakenTest: true,
      hasUploadedSyllabus,
      hasClassroomSyllabus,
      canViewPendingTopics,
      recentScore,
      summary: {
        totalTestsAttempted: totalTests,
        totalTestsCompleted: totalTests,
        averageScore,
        overallAccuracy,
        accuracy: overallAccuracy,
        totalQuestionsAnswered: totalQuestions,
        totalCorrectAnswers: totalCorrect,
        plannedTopicsCount,
        completedPlannedCount,
        pendingTopicsCount: dynamicPendingTopics.length,
        studyPlanProgressPct
      },
      coveredTopics,
      pendingTopics: dynamicPendingTopics,
      subjectBreakdown,
      subjectPerformance: subjectBreakdown,
      strongTopics,
      weakTopics,
      scoreTimeline,
      recentTests: totalTests > 0 ? testResults.slice(-5).reverse() : []
    };

    res.status(200).json({
      success: true,
      isTestGated: false,
      hasTakenTest: true,
      hasUploadedSyllabus,
      hasClassroomSyllabus,
      canViewPendingTopics,
      recentScore,
      ...analyticsPayload,
      analytics: analyticsPayload
    });
  } catch (error) {
    next(error);
  }
};
