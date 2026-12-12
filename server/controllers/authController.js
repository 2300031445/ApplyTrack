import bcrypt from 'bcryptjs';
import { matchedData } from 'express-validator';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { cookieOptions, sessionCookie } from '../middleware/authMiddleware.js';
import { generateToken, sessionSeconds } from '../utils/generateToken.js';
import { found, HttpError, send } from '../utils/http.js';

function profile(user) {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

async function startSession(req, res, user) {
  const maxAge = sessionSeconds * 1000;
  const session = await Session.create({ userId: user.id, expiresAt: new Date(Date.now() + maxAge) });
  res.cookie(sessionCookie, generateToken(user.id, session.id, req.app.locals.secret), {
    ...cookieOptions(req.app.locals.production), maxAge
  });
}

export async function register(req, res) {
  const { name, email, password } = matchedData(req);
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  await startSession(req, res, user);
  send(res, profile(user), 'Account created', 201);
}

export async function login(req, res) {
  const { email, password } = matchedData(req);
  const user = await User.findOne({ email }).select('+password');
  if (!user || !await bcrypt.compare(password, user.password)) {
    throw new HttpError(401, 'Email or password is incorrect');
  }
  await startSession(req, res, user);
  send(res, profile(user), 'Signed in');
}

export async function logout(req, res) {
  await Session.deleteOne({ _id: req.user.sessionId, userId: req.user.id });
  res.clearCookie(sessionCookie, cookieOptions(req.app.locals.production));
  send(res, null, 'Signed out');
}

export async function me(req, res) {
  const user = found(await User.findById(req.user.id), 'Account not found');
  send(res, profile(user));
}
