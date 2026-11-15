import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const plannedTopicSchema = new mongoose.Schema({
  topicId: { type: String, required: true },
  topicName: { type: String, required: true },
  subjectName: { type: String, required: true },
  estimatedMinutes: { type: Number, default: 60 },
  estimatedHours: { type: Number, default: 1 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
});

const dailyScheduleSchema = new mongoose.Schema({
  date: { type: String, required: true, index: true },
  dayOfWeek: { type: String },
  subjectName: { type: String },
  topics: [plannedTopicSchema]
});

const subjectSummarySchema = new mongoose.Schema({
  subjectId: { type: String },
  subjectName: { type: String, required: true },
  totalTopicsCount: { type: Number, default: 0 },
  completedTopicsCount: { type: Number, default: 0 }
}, { _id: false });

const plannerSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  syllabusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Syllabus'
  },
  syllabusMeta: {
    title: String,
    parsedAt: Date,
    totalTopics: Number
  },
  startDate: { type: String },
  targetExamDate: { type: String },
  density: { type: String, enum: ['NORMAL', 'HIGH_DENSITY'], default: 'NORMAL' },
  subjects: [subjectSummarySchema],
  schedule: [dailyScheduleSchema]
}, {
  timestamps: true
});

const PlannerModel = mongoose.models.Planner || mongoose.model('Planner', plannerSchema);
export const Planner = createModelProxy(PlannerModel, 'planners');
