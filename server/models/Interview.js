import mongoose from 'mongoose';
import { interviewTypes } from './constants.js';

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  round: { type: String, required: true, trim: true, maxlength: 120 },
  interviewType: { type: String, enum: interviewTypes, required: true },
  scheduledAt: { type: Date, required: true },
  completedAt: Date,
  meetingLink: { type: String, maxlength: 2048 },
  notes: { type: String, maxlength: 12000 }
}, { timestamps: true, autoCreate: false, autoIndex: false });

schema.index({ userId: 1, scheduledAt: 1 });
schema.index({ userId: 1, applicationId: 1 });
export default mongoose.model('Interview', schema);
