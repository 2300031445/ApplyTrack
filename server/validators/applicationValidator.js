import { body, param, query } from 'express-validator';
import { employmentTypes, sources, statuses } from '../models/constants.js';
import { dateOnly, fields, optionalEnum, optionalText, optionalUrl, requiredText, validate } from './common.js';

export const resourceId = [param('id').isMongoId().withMessage('Invalid resource ID'), validate];

export const applicationBody = [
  fields('body', ['company', 'role', 'applicationDate', 'status', 'location', 'employmentType', 'source', 'jobUrl', 'description', 'notes']),
  requiredText('company', 160), requiredText('role', 160),
  body('applicationDate').custom(dateOnly).withMessage('Enter a valid date (YYYY-MM-DD)'),
  body('status').custom(value => statuses.includes(value)).withMessage('Select a valid status'),
  optionalText('location', 160), optionalEnum('employmentType', employmentTypes), optionalEnum('source', sources),
  optionalUrl('jobUrl'), optionalText('description', 12000), optionalText('notes', 12000), validate
];

export const statusBody = [
  fields('body', ['status']), body('status').custom(value => statuses.includes(value)), validate
];

export const applicationQuery = [
  fields('query', ['search', 'status', 'employmentType', 'source', 'sortBy', 'order', 'page', 'limit']),
  query('search').optional().isString().bail().trim().isLength({ max: 120 }),
  query('status').optional().isString().bail().isIn(statuses),
  query('employmentType').optional().isString().bail().isIn(employmentTypes),
  query('source').optional().isString().bail().isIn(sources),
  query('sortBy').optional().isString().bail().isIn(['company', 'applicationDate']),
  query('order').optional().isString().bail().isIn(['asc', 'desc']),
  query('page').optional().isString().bail().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isString().bail().isInt({ min: 1, max: 100 }).toInt(),
  validate
];
