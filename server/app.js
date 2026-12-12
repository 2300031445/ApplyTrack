import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { authRoutes } from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { authenticate, csrfProtection } from './middleware/authMiddleware.js';
import { notFoundMiddleware } from './middleware/notFoundMiddleware.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';

export function createApp({ secret, clientOrigin, production = false, authLimit = 20 }) {
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must have at least 32 characters');
  const origin = new URL(clientOrigin).origin;
  const app = express();
  Object.assign(app.locals, { secret, clientOrigin: origin, production });
  app.use(helmet());
  app.use(cors({ origin, credentials: true }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', csrfProtection, express.json({ limit: '64kb' }), cookieParser());
  app.use('/api/auth', authRoutes(authLimit));
  app.use('/api/applications', authenticate, applicationRoutes);
  app.use('/api/interviews', authenticate, interviewRoutes);
  app.use('/api/dashboard', authenticate, dashboardRoutes);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}
