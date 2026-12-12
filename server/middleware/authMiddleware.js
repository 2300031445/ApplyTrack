import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Session from '../models/Session.js';
import { HttpError } from '../utils/http.js';

export const sessionCookie = 'applytrack_session';

export function cookieOptions(production) {
  return { httpOnly: true, secure: production, sameSite: 'lax', path: '/api' };
}

export async function authenticate(req, res, next) {
  const invalid = new HttpError(401, 'Please sign in to continue');
  let payload;
  try {
    payload = jwt.verify(req.cookies[sessionCookie], req.app.locals.secret, {
      algorithms: ['HS256'], issuer: 'applytrack'
    });
  } catch {
    throw invalid;
  }
  if (![payload.sub, payload.jti].every(mongoose.isObjectIdOrHexString)) throw invalid;
  const session = await Session.exists({
    _id: payload.jti, userId: payload.sub, expiresAt: { $gt: new Date() }
  });
  if (!session) throw invalid;
  req.user = { id: payload.sub, sessionId: payload.jti };
  next();
}

export function csrfProtection(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('Origin');
  // A cross-origin web page cannot send this header without an approved CORS preflight.
  if ((origin && origin !== req.app.locals.clientOrigin) || req.get('X-ApplyTrack-Request') !== '1') {
    throw new HttpError(403, 'Request origin could not be verified');
  }
  next();
}
