import { HttpError } from '../utils/http.js';

export function notFoundMiddleware(req, res, next) {
  next(new HttpError(404, 'API route not found'));
}
