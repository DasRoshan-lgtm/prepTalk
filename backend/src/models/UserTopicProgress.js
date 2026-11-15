import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const userTopicProgressSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student ID is required'],
    index: true
  },
  topic_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SyllabusTopic',
    required: [true, 'Topic ID is required'],
    index: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED'],
    default: 'PENDING',
    index: true
  },
  assigned_date: {
    type: String, // Stored as ISO string YYYY-MM-DD for fast date comparison and indexing
    required: [true, 'Assigned date is required'],
    index: true
  },
  completed_at: {
    type: Date,
    default: null
  },
  rescheduled_count: {
    type: Number,
    default: 0
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

userTopicProgressSchema.index({ student_id: 1, assigned_date: 1 });
userTopicProgressSchema.index({ student_id: 1, topic_id: 1 }, { unique: false });

const UserTopicProgressModel = mongoose.models.UserTopicProgress || mongoose.model('UserTopicProgress', userTopicProgressSchema);
export const UserTopicProgress = createModelProxy(UserTopicProgressModel, 'usertopicprogress');

