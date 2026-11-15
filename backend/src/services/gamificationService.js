import { User } from '../models/User.js';
import { formatDateISO } from './schedulingEngine.js';

/**
 * Handles XP award, streak progression, and badge unlocks when an academic action occurs.
 */
export const awardUserXP = async (userId, xpDelta = 50, actionType = 'TASK_COMPLETION') => {
  const user = await User.findById(userId);
  if (!user) return null;

  if (!user.gamification) {
    user.gamification = {
      xp: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      badges: []
    };
  }

  // 1. Award XP
  user.gamification.xp = Math.max(0, (user.gamification.xp || 0) + xpDelta);

  // 2. Process Daily Streak
  const today = formatDateISO(new Date());
  const lastActive = user.gamification.lastActiveDate
    ? formatDateISO(user.gamification.lastActiveDate)
    : null;

  if (!lastActive) {
    user.gamification.currentStreak = 1;
  } else if (lastActive === today) {
    // Already active today, maintain streak
  } else {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = formatDateISO(yesterday);

    if (lastActive === yesterdayStr) {
      user.gamification.currentStreak += 1;
    } else {
      // Streak broken, reset to 1
      user.gamification.currentStreak = 1;
    }
  }

  user.gamification.lastActiveDate = new Date();
  user.gamification.longestStreak = Math.max(
    user.gamification.longestStreak || 0,
    user.gamification.currentStreak
  );

  // 3. Evaluate Badge Unlocks
  const currentBadges = new Set((user.gamification.badges || []).map(b => b.badgeId));

  const checkBadge = (badgeId, title, desc, icon, condition) => {
    if (!currentBadges.has(badgeId) && condition) {
      user.gamification.badges.push({
        badgeId,
        title,
        description: desc,
        icon,
        unlockedAt: new Date()
      });
    }
  };

  checkBadge('FIRST_STEP', 'First Step', 'Completed your first study topic', '🎯', user.gamification.xp >= 50);
  checkBadge('STREAK_3', 'Consistency Trio', 'Achieved a 3-day study streak', '🔥', user.gamification.currentStreak >= 3);
  checkBadge('STREAK_7', 'Weekly Master', 'Maintained a solid 7-day study streak', '⚡', user.gamification.currentStreak >= 7);
  checkBadge('CENTURION', 'Scholar Centurion', 'Earned 500+ XP points', '🛡️', user.gamification.xp >= 500);

  if (actionType === 'QUIZ_PERFECT') {
    checkBadge('QUIZ_MASTER', 'Quiz Prodigy', 'Achieved a 100% score on a mock quiz', '🏆', true);
  }

  await user.save();
  return user;
};

/**
 * Calculates dynamic student status based on progress, quizzes, and activity.
 */
export const updateDynamicStudentStatus = async (user, completionRate = 50, avgQuizScore = 70) => {
  if (!user) return 'IMPROVING';

  const lastActive = user.gamification?.lastActiveDate;
  const daysInactive = lastActive
    ? Math.floor((new Date() - new Date(lastActive)) / (1000 * 60 * 60 * 24))
    : 99;

  let status = 'IMPROVING';

  if (completionRate >= 70 && avgQuizScore >= 75 && daysInactive <= 1) {
    status = 'EXCELLENT';
  } else if (completionRate < 35 || avgQuizScore < 50 || daysInactive >= 3) {
    status = 'NEEDS_ATTENTION';
  } else {
    status = 'IMPROVING';
  }

  if (user.dynamicStatus !== status) {
    user.dynamicStatus = status;
    await user.save();
  }

  return status;
};

/**
 * Computes Composite Student Rankings for the Class Leaderboard:
 * Score = (Completion Rate * 40%) + (XP Metric * 30%) + (Streak Metric * 30%)
 */
export const computeLeaderboard = async (classroomId = null) => {
  const query = { role: 'student' };
  if (classroomId) {
    query.classroomId = classroomId;
  }

  const students = await User.find(query).select('name email profile gamification dynamicStatus createdAt').lean();

  if (!students || students.length === 0) {
    return [];
  }

  // Find max XP and max Streak for normalization
  const maxXp = Math.max(...students.map(s => s.gamification?.xp || 0), 100);
  const maxStreak = Math.max(...students.map(s => s.gamification?.currentStreak || 0), 5);

  const ranked = students.map(student => {
    const xp = student.gamification?.xp || 0;
    const streak = student.gamification?.currentStreak || 0;

    // Standardized scores
    const xpNormalized = Math.min(100, (xp / maxXp) * 100);
    const streakNormalized = Math.min(100, (streak / maxStreak) * 100);

    // Assume average completion rate estimation
    const progressRate = student.dynamicStatus === 'EXCELLENT' ? 85 :
      student.dynamicStatus === 'IMPROVING' ? 60 : 30;

    const compositeScore = Math.round(
      (progressRate * 0.40) +
      (xpNormalized * 0.30) +
      (streakNormalized * 0.30)
    );

    return {
      _id: student._id,
      name: student.name,
      email: student.email,
      avatarUrl: student.profile?.avatarUrl || '',
      xpPoints: xp,
      xp,
      streakCount: streak,
      streak,
      dynamicStatus: student.dynamicStatus || 'IMPROVING',
      compositeScore,
      badges: student.gamification?.badges || []
    };
  });

  // Sort descending by compositeScore, then by xpPoints
  ranked.sort((a, b) => b.compositeScore - a.compositeScore || b.xpPoints - a.xpPoints);

  return ranked.map((s, index) => ({
    ...s,
    rank: index + 1
  }));
};
