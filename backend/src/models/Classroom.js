import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const materialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  fileType: { type: String, default: 'PDF' },
  downloadUrl: { type: String, default: '#' },
  fileName: { type: String, default: '' },
  fileSize: { type: Number, default: 0 },
  uploadedAt: { type: Date, default: Date.now }
});

const homeworkSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: { type: String, default: '' },
  documentCount: { type: Number, default: 0 },
  instructions: { type: String, default: '' },
  questions: { type: [String], default: [] },
  attachmentUrl: { type: String, default: '' },
  attachmentName: { type: String, default: '' },
  uploadedBy: { type: String, default: 'Educator' },
  assignedAt: { type: Date, default: Date.now }
});

const textbookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  badgeColor: { type: String, default: 'amber' },
  code: { type: String, default: 'A' }
});

const classroomSchema = new mongoose.Schema({
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  classroomName: {
    type: String,
    required: [true, 'Classroom name is required'],
    trim: true
  },
  joinCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  subject: {
    type: String,
    default: 'Computer Science & Engineering'
  },
  targetClass: {
    type: String,
    default: 'MCA'
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  scheduleTime: {
    type: String,
    default: '09:00 - 10:30'
  },
  description: {
    type: String,
    default: 'Interactive learning, daily study tracking, automated mock testing, and doubt clearance.'
  },
  studentIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  materials: [materialSchema],
  homework: [homeworkSchema],
  syllabusTextbooks: [textbookSchema],
  syllabusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Syllabus',
    default: null
  },
  syllabus: {
    courseTitle: { type: String, default: '' },
    subjects: { type: Array, default: [] },
    totalTopics: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null }
  }
}, {
  timestamps: true
});

const ClassroomModel = mongoose.models.Classroom || mongoose.model('Classroom', classroomSchema);
export const Classroom = createModelProxy(ClassroomModel, 'classrooms');
