import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const topicItemSchema = new mongoose.Schema({
  topicId: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  topicName: { type: String, required: true },
  subtopics: [{ type: String }],
  estimatedMinutes: { type: Number, default: 60 },
  difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'MEDIUM' }
}, { _id: false });

const unitItemSchema = new mongoose.Schema({
  unitId: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  unitName: { type: String, required: true },
  chapter: { type: String, default: '' },
  topics: [topicItemSchema]
}, { _id: false });

const subjectItemSchema = new mongoose.Schema({
  subjectId: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  subjectName: { type: String, required: true },
  units: [unitItemSchema],
  topics: [topicItemSchema]
}, { _id: false });

const syllabusSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  originalFilename: { type: String, default: 'Uploaded_Syllabus.pdf' },
  fileMimeType: { type: String, default: 'application/pdf' },
  fileSizeBytes: { type: Number, default: 0 },
  courseTitle: { type: String, default: 'Academic Course Syllabus' },
  subjects: [subjectItemSchema],
  totalTopics: { type: Number, default: 0 },
  parsedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const SyllabusModel = mongoose.models.Syllabus || mongoose.model('Syllabus', syllabusSchema);
export const Syllabus = createModelProxy(SyllabusModel, 'syllabuses');
