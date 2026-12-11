import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  password: { type: String, required: true, select: false }
}, { timestamps: true, autoCreate: false, autoIndex: false });

export default mongoose.model('User', schema);
