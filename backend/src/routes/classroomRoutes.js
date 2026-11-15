import express from 'express';
import {
  createClassroom,
  getClassroomMetrics,
  getMyClassrooms,
  addMaterial,
  addHomework,
  getClassroomMessages,
  sendClassroomMessage,
  uploadClassroomMaterial,
  uploadClassroomHomework,
  sendTeacherDirectMessage,
  getMyDirectMessages,
  togglePinClassroom,
  deployClassroomSyllabus,
  joinClassroomByCode
} from '../controllers/classroomController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadMaterialMiddleware } from '../middleware/upload.js';

const router = express.Router();

router.post('/create', authenticate, requireRole(['educator', 'teacher']), createClassroom);
router.post('/classroom', authenticate, requireRole(['educator', 'teacher']), createClassroom); // PRD alias
router.patch('/:id/pin', authenticate, requireRole(['educator', 'teacher']), togglePinClassroom);
router.get('/metrics', authenticate, requireRole(['educator', 'teacher']), getClassroomMetrics);
router.get('/class-metrics', authenticate, requireRole(['educator', 'teacher']), getClassroomMetrics); // PRD alias
router.get('/my-classrooms', authenticate, getMyClassrooms);
router.post('/join', authenticate, joinClassroomByCode);
router.post('/join-classroom', authenticate, joinClassroomByCode);
router.post('/:id/syllabus', authenticate, requireRole(['educator', 'teacher']), uploadMaterialMiddleware, deployClassroomSyllabus);
router.post('/syllabus', authenticate, requireRole(['educator', 'teacher']), uploadMaterialMiddleware, deployClassroomSyllabus);
router.post('/add-material', authenticate, requireRole(['educator', 'teacher']), addMaterial);
router.post('/add-homework', authenticate, requireRole(['educator', 'teacher']), addHomework);

// Classroom Group Chat routes (Requirement 4)
router.get('/:id/messages', authenticate, getClassroomMessages);
router.post('/:id/messages', authenticate, sendClassroomMessage);

// Teacher File Upload for learning materials (Requirement 5)
router.post(
  '/:id/upload-material',
  authenticate,
  requireRole(['educator', 'teacher']),
  uploadMaterialMiddleware,
  uploadClassroomMaterial
);

// Teacher File Upload for homework assignments/questions
router.post(
  '/:id/upload-homework',
  authenticate,
  requireRole(['educator', 'teacher']),
  uploadMaterialMiddleware,
  uploadClassroomHomework
);

// Teacher direct private messaging to specific student (Requirement 8)
router.post(
  '/send-student-message',
  authenticate,
  requireRole(['educator', 'teacher']),
  sendTeacherDirectMessage
);

router.get('/direct-messages', authenticate, getMyDirectMessages);

export default router;
