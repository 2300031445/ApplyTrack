import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const app = createApp({ clientOrigin: process.env.CLIENT_URL || 'http://localhost:5173' });
const port = Number(process.env.PORT || 5000);

try {
  await connectDatabase(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/applytrack');
  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`ApplyTrack API listening on http://127.0.0.1:${port}`);
  });

  const shutdown = async () => {
    server.close();
    process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error('ApplyTrack could not start.', error.message);
  process.exit(1);
}
