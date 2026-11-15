import express from 'express';
import {
  generateSchedule,
  getTodayTasks,
  toggleTaskCompletion,
  rescheduleTasks,
  getFullPlanner
} from '../controllers/plannerController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', authenticate, generateSchedule);
router.get('/today', authenticate, getTodayTasks);
router.patch('/toggle-task', authenticate, toggleTaskCompletion);
router.patch('/toggle-topic', authenticate, toggleTaskCompletion); // Alias for PRD
router.patch('/task/:taskId/complete', authenticate, toggleTaskCompletion); // Alias for Dashboard
router.post('/reschedule', authenticate, rescheduleTasks);
router.post('/rollover', authenticate, rescheduleTasks); // Dynamic Task Rollover Engine
router.get('/', authenticate, getFullPlanner);
router.get('/plan', authenticate, getFullPlanner); // Alias for frontend

export default router;
