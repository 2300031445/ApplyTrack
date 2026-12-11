import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { notFoundMiddleware } from './middleware/notFoundMiddleware.js';
import { validateClientOrigin, validateJwtSecret } from './config/env.js';

export function createApp({ secret, clientOrigin = 'http://localhost:5173', production = false } = {}) {
  const validatedSecret = validateJwtSecret(secret);
  const app = express();
  const origin = validateClientOrigin(clientOrigin);
  Object.assign(app.locals, { secret: validatedSecret, clientOrigin: origin, production });

  app.use(helmet());
  app.use(cors({ origin, credentials: true }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', express.json({ limit: '64kb' }), cookieParser());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'applytrack-server' });
  });

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}
