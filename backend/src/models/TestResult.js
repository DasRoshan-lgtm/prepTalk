import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const questionRecordSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctOptionIndex: { type: Number, required: true },
  selectedOptionIndex: { type: Number, required: true },
  isCorrect: { type: Boolean, required: true },
  explanation: { type: String, default: '' }
}, { _id: false });

const testResultSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  subjectName: {
    type: String,
    required: true,
    index: true
  },
  topicName: {
    type: String,
    default: 'Comprehensive Assessment'
  },
  totalQuestions: {
    type: Number,
    required: true,
    default: 12
  },
  correctAnswersCount: {
    type: Number,
    required: true,
    default: 0
  },
  scorePercentage: {
    type: Number,
    required: true,
    default: 0
  },
  timeSpentSeconds: {
    type: Number,
    default: 0
  },
  diagnosticSummary: {
    type: String,
    default: ''
  },
  questions: [questionRecordSchema],
  completedAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

const TestResultModel = mongoose.models.TestResult || mongoose.model('TestResult', testResultSchema);
export const TestResult = createModelProxy(TestResultModel, 'testresults');
