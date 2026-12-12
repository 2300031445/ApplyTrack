import { body } from 'express-validator';
import { fields, requiredText, validate } from './common.js';

const email = () => body('email').isString().bail().trim().toLowerCase().isEmail().withMessage('Enter a valid email');
const password = min => body('password').isString().bail()
  .custom(value => value.length >= min && Buffer.byteLength(value) <= 72)
  .withMessage(`Use at least ${min} characters and at most 72 bytes`);

export const registration = [
  fields('body', ['name', 'email', 'password', 'passwordConfirmation']),
  requiredText('name', 100), email(), password(8),
  body('passwordConfirmation').optional().isString().bail().custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords must match'),
  validate
];
export const credentials = [fields('body', ['email', 'password']), email(), password(1), validate];
