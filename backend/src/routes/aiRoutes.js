import express from 'express';
import { tutorChat, generateQuiz, submitQuiz, getQuizHistory, getStudentAnalytics } from '../controllers/aiController.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/tutor-chat', authenticate, aiLimiter, tutorChat);
router.post('/generate-quiz', authenticate, aiLimiter, generateQuiz);
router.post('/generate', authenticate, aiLimiter, generateQuiz); // PRD alias
router.post('/submit-quiz', authenticate, submitQuiz);
router.post('/submit', authenticate, submitQuiz); // Alias for PRD
router.get('/quiz-history', authenticate, getQuizHistory);
router.get('/analytics', authenticate, getStudentAnalytics);
router.get('/student-analytics', authenticate, getStudentAnalytics);

export default router;

