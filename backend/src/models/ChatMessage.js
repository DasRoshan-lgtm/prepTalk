import mongoose from 'mongoose';
import { createModelProxy } from './modelProxy.js';

const chatMessageSchema = new mongoose.Schema({
  classroomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  senderName: {
    type: String,
    required: true,
    trim: true
  },
  senderRole: {
    type: String,
    enum: ['student', 'educator', 'teacher'],
    default: 'student'
  },
  senderAvatar: {
    type: String,
    default: ''
  },
  messageType: {
    type: String,
    enum: ['CHAT', 'ANNOUNCEMENT', 'MATERIAL', 'INSTRUCTION'],
    default: 'CHAT'
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true
  },
  attachment: {
    name: { type: String, default: '' },
    url: { type: String, default: '' },
    fileType: { type: String, default: '' },
    sizeBytes: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

chatMessageSchema.index({ classroomId: 1, createdAt: 1 });

const ChatMessageModel = mongoose.models.ChatMessage || mongoose.model('ChatMessage', chatMessageSchema);
export const ChatMessage = createModelProxy(ChatMessageModel, 'chatmessages');
