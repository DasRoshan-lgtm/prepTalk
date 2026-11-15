import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const notificationSchema = new mongoose.Schema({
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  senderName: {
    type: String,
    default: 'PREPTALK System'
  },
  type: {
    type: String,
    enum: [
      'DAILY_REMINDER',
      'TEACHER_MESSAGE',
      'ASSIGNMENT',
      'MOCK_TEST',
      'CLASSROOM_ANNOUNCEMENT',
      'STUDY_MATERIAL',
      'SYSTEM'
    ],
    default: 'SYSTEM',
    index: true
  },
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true
  },
  link: {
    type: String,
    default: ''
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ recipientId: 1, isRead: 1 });

const NotificationModel = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const Notification = createModelProxy(NotificationModel, 'notifications');
