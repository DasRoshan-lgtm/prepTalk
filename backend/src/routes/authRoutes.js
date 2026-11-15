import express from 'express';
import { register, login, getMe, joinClassroom, updateMe } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, updateMe);
router.post('/join-classroom', authenticate, joinClassroom);

export default router;

