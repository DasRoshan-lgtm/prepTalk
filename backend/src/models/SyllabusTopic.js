import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const syllabusTopicSchema = new mongoose.Schema({
  source_type: {
    type: String,
    enum: ['STUDENT_UPLOAD', 'TEACHER_CLASSROOM'],
    required: true,
    index: true
  },
  classroom_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    default: null,
    index: true
  },
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Topic title is required'],
    trim: true
  },
  chapter: {
    type: String,
    default: '',
    trim: true
  },
  subject_name: {
    type: String,
    default: '',
    trim: true
  },
  subtopics: [{
    type: String,
    trim: true
  }],
  estimated_minutes: {
    type: Number,
    default: 60
  },
  difficulty: {
    type: String,
    enum: ['EASY', 'MEDIUM', 'HARD'],
    default: 'MEDIUM'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

syllabusTopicSchema.index({ classroom_id: 1, source_type: 1 });
syllabusTopicSchema.index({ student_id: 1, source_type: 1 });

const SyllabusTopicModel = mongoose.models.SyllabusTopic || mongoose.model('SyllabusTopic', syllabusTopicSchema);
export const SyllabusTopic = createModelProxy(SyllabusTopicModel, 'syllabustopics');

