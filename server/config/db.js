import mongoose from 'mongoose';

export function connectDatabase(uri) {
  if (!uri) throw new Error('MONGO_URI is required');
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}
