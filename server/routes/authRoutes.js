import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login, logout, me } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { credentials, registration } from '../validators/authValidator.js';
import { HttpError } from '../utils/http.js';

export function authRoutes(limit) {
  const router = Router();
  const throttle = rateLimit({
    windowMs: 15 * 60 * 1000, limit, standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (req, res, next) => next(new HttpError(429, 'Too many sign-in attempts. Try again later.'))
  });
  router.post('/register', throttle, registration, register);
  router.post('/login', throttle, credentials, login);
  router.post('/logout', authenticate, logout);
  router.get('/me', authenticate, me);
  return router;
}
