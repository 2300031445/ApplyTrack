import jwt from 'jsonwebtoken';

export const sessionSeconds = 7 * 24 * 60 * 60;

export function generateToken(userId, sessionId, secret) {
  return jwt.sign({}, secret, {
    algorithm: 'HS256', subject: String(userId), jwtid: String(sessionId),
    issuer: 'applytrack', expiresIn: sessionSeconds
  });
}
