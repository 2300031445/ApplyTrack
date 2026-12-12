import { body, query } from 'express-validator';
import { interviewTypes } from '../models/constants.js';
import { fields, optionalText, optionalUrl, requiredText, timestamp, validate } from './common.js';

export const interviewBody = [
  fields('body', ['applicationId', 'round', 'interviewType', 'scheduledAt', 'meetingLink', 'notes']),
  body('applicationId').isMongoId().withMessage('Select an application'),
  requiredText('round', 120),
  body('interviewType').custom(value => interviewTypes.includes(value)).withMessage('Select a valid interview type'),
  body('scheduledAt').custom(timestamp).withMessage('Enter a valid date and time with timezone'),
  optionalUrl('meetingLink'), optionalText('notes', 12000), validate
];

export const interviewQuery = [
  fields('query', ['when', 'applicationId', 'from', 'to']),
  query('when').optional().isString().bail().isIn(['upcoming', 'past']),
  query('applicationId').optional().isString().bail().isMongoId(),
  query('from').optional().custom(timestamp),
  query('to').optional().custom((value, { req }) =>
    timestamp(value) && (!req.query.from || Date.parse(value) >= Date.parse(req.query.from))),
  validate
];
