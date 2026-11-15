import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const classroomChatSchema = new mongoose.Schema({
  classroom_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: [true, 'Classroom ID is required'],
    index: true
  },
  sender_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender ID is required'],
    index: true
  },
  sender_role: {
    type: String,
    enum: ['teacher', 'student', 'educator'],
    default: 'student',
    required: true
  },
  sender_name: {
    type: String,
    default: '',
    trim: true
  },
  sender_avatar: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    required: [true, 'Message text is required'],
    trim: true
  },
  message_text: {
    type: String,
    trim: true
  },
  message_type: {
    type: String,
    enum: ['CHAT', 'ANNOUNCEMENT', 'MATERIAL', 'INSTRUCTION'],
    default: 'CHAT'
  },
  attachment: {
    name: { type: String, default: '' },
    url: { type: String, default: '' },
    fileType: { type: String, default: '' },
    sizeBytes: { type: Number, default: 0 }
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Auto-sync message_text with message
classroomChatSchema.pre('save', function (next) {
  if (this.message && !this.message_text) {
    this.message_text = this.message;
  } else if (this.message_text && !this.message) {
    this.message = this.message_text;
  }
  next();
});

classroomChatSchema.index({ classroom_id: 1, created_at: 1 });

const ClassroomChatModel = mongoose.models.ClassroomChat || mongoose.model('ClassroomChat', classroomChatSchema);
export const ClassroomChat = createModelProxy(ClassroomChatModel, 'classroomchats');

