import mongoose from 'mongoose';
import { employmentTypes, sources, statuses } from './constants.js';

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 160 },
  role: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, maxlength: 12000 },
  location: { type: String, maxlength: 160 },
  employmentType: { type: String, enum: employmentTypes },
  source: { type: String, enum: sources },
  jobUrl: { type: String, maxlength: 2048 },
  applicationDate: { type: Date, required: true },
  status: { type: String, enum: statuses, required: true },
  notes: { type: String, maxlength: 12000 },
  firstOfferAt: Date,
  deleting: { type: Boolean, default: false, select: false }
}, { timestamps: true, autoCreate: false, autoIndex: false });

schema.index({ userId: 1, applicationDate: -1, _id: -1 });
export default mongoose.model('Application', schema);
