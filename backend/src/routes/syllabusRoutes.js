import express from 'express';
import {
  uploadSyllabus,
  getSyllabusById,
  updateSyllabusStructure,
  getMySyllabuses
} from '../controllers/syllabusController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadSyllabusMiddleware } from '../middleware/upload.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', authenticate, getMySyllabuses);
router.post('/upload', authenticate, aiLimiter, uploadSyllabusMiddleware, uploadSyllabus);
router.get('/:id', authenticate, getSyllabusById);
router.put('/:id', authenticate, updateSyllabusStructure);

export default router;

