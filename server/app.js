import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

export function createApp({ clientOrigin = 'http://localhost:5173' } = {}) {
  const app = express();
  const origin = new URL(clientOrigin).origin;

  app.use(helmet());
  app.use(cors({ origin, credentials: true }));
  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'applytrack-server' });
  });

  return app;
}
