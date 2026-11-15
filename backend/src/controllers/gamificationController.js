import { computeLeaderboard } from '../services/gamificationService.js';
import { User } from '../models/User.js';
import { TestResult } from '../models/TestResult.js';

export const getLeaderboard = async (req, res, next) => {
  try {
    const isGlobal = req.query.global === 'true';
    const classroomId = isGlobal ? null : (req.query.classroomId || req.user.classroomId || null);
    const leaderboard = await computeLeaderboard(classroomId);

    let myRank = null;
    if (req.user && req.user._id) {
      const currentUserId = req.user._id.toString();
      const me = leaderboard.find(entry => entry._id?.toString() === currentUserId);
      if (me) {
        myRank = me.rank;
      }
    }

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      myRank,
      leaderboard
    });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    const recentTests = await TestResult.find({ studentId: req.user._id })
      .sort({ completedAt: -1 })
      .limit(5);

    const avgScore = recentTests.length > 0
      ? Math.round(recentTests.reduce((acc, t) => acc + t.scorePercentage, 0) / recentTests.length)
      : 75;

    res.status(200).json({
      success: true,
      stats: {
        xp: user.gamification?.xp || 0,
        currentStreak: user.gamification?.currentStreak || 0,
        longestStreak: user.gamification?.longestStreak || 0,
        badges: user.gamification?.badges || [],
        dynamicStatus: user.dynamicStatus || 'IMPROVING',
        averageQuizScore: avgScore,
        totalQuizzesTaken: recentTests.length
      }
    });
  } catch (error) {
    next(error);
  }
};
