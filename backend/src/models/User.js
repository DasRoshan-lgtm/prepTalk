import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const badgeSchema = new mongoose.Schema({
  badgeId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  icon: { type: String },
  unlockedAt: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  passwordHash: {
    type: String,
    required: [true, 'Password hash is required']
  },
  role: {
    type: String,
    enum: ['student', 'educator', 'STUDENT', 'TEACHER'],
    default: 'student',
    lowercase: true,
    index: true
  },
  classroomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    default: null
  },
  profile: {
    avatarUrl: { type: String, default: '' },
    studentClass: { type: String, default: 'MCA' },
    targetExam: { type: String, default: 'Final Examination 2026' },
    dailyAvailableHours: { type: Number, default: 2 },
    preferredStudyDays: {
      type: [String],
      default: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
    }
  },
  gamification: {
    xp: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: null },
    badges: [badgeSchema]
  },
  dynamicStatus: {
    type: String,
    enum: ['EXCELLENT', 'IMPROVING', 'NEEDS_ATTENTION'],
    default: 'IMPROVING'
  }
}, {
  timestamps: true
});

userSchema.virtual('xpPoints').get(function () {
  return this.gamification?.xp || 0;
});
userSchema.virtual('streakCount').get(function () {
  return this.gamification?.currentStreak || 0;
});

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const User = createModelProxy(UserModel, 'users');
