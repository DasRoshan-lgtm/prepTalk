import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const privateMessageSchema = new mongoose.Schema({
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  teacherName: {
    type: String,
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    default: 'Academic Update'
  },
  message: {
    type: String,
    required: [true, 'Message text is required'],
    trim: true
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

privateMessageSchema.index({ studentId: 1, createdAt: -1 });
privateMessageSchema.index({ teacherId: 1, createdAt: -1 });

const PrivateMessageModel = mongoose.models.PrivateMessage || mongoose.model('PrivateMessage', privateMessageSchema);
export const PrivateMessage = createModelProxy(PrivateMessageModel, 'privatemessages');
