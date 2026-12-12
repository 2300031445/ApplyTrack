import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
import Session from './models/Session.js';
import Application from './models/Application.js';
import Interview from './models/Interview.js';
import { resumeApplicationDeletions } from './utils/deleteApplication.js';

try {
  const app = createApp({
    secret: process.env.JWT_SECRET, clientOrigin: process.env.CLIENT_URL || 'http://localhost:5173',
    production: process.env.NODE_ENV === 'production'
  });
  await connectDatabase(process.env.MONGO_URI);
  await Promise.all([User.init(), Session.init(), Application.init(), Interview.init()]);
  await resumeApplicationDeletions();
  const port = Number(process.env.PORT || 5000);
  await new Promise((resolve, reject) => {
    app.listen(port, '127.0.0.1', error => error ? reject(error) : resolve());
  });
  console.log(`ApplyTrack API listening on http://localhost:${port}/api`);
} catch (error) {
  console.error('ApplyTrack could not start. Check your environment and MongoDB connection.', error.name);
  process.exit(1);
}
