import { body, validationResult } from 'express-validator';
import { HttpError } from '../utils/http.js';

export function fields(location, allowed) {
  return (req, res, next) => {
    const value = req[location];
    if ((location === 'body' && (!value || typeof value !== 'object' || Array.isArray(value))) ||
      Object.keys(value || {}).some(key => !allowed.includes(key))) {
      throw new HttpError(400, 'Unexpected request fields');
    }
    next();
  };
}

export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    throw new HttpError(400, 'Check the submitted fields', result.array({ onlyFirstError: true })
      .map(error => ({ field: error.path, message: error.msg })));
  }
  next();
}

export function requiredText(field, max) {
  return body(field).isString().bail().trim().isLength({ min: 1, max })
    .withMessage(`Enter 1–${max} characters`);
}

export function optionalText(field, max) {
  return body(field).optional().isString().bail().trim().isLength({ max })
    .withMessage(`Use at most ${max} characters`);
}

export function optionalEnum(field, options) {
  return body(field).optional().customSanitizer(value => value === '' ? null : value)
    .custom(value => value === null || options.includes(value)).withMessage('Select a valid option');
}

export function optionalUrl(field) {
  return optionalText(field, 2048).bail().custom(value => {
    if (value === '') return true;
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && /^https?:\/\//i.test(value) &&
        !!url.hostname && !url.username && !url.password;
    } catch { return false; }
  }).withMessage('Enter a valid HTTP or HTTPS URL');
}

export function dateOnly(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function timestamp(value) {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    dateOnly(value.slice(0, 10)) && Number.isFinite(Date.parse(value));
}
