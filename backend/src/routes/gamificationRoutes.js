import express from 'express';
import { getLeaderboard, getUserStats } from '../controllers/gamificationController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/leaderboard', authenticate, getLeaderboard);
router.get('/stats', authenticate, getUserStats);

export default router;
