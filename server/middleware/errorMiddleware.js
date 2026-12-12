export function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = error.message;
  let errors = error.errors || [];
  if (error.code === 11000) {
    status = 409;
    message = 'Email is already registered';
  } else if (['ValidationError', 'CastError'].includes(error.name)) {
    status = 400;
    message = 'Invalid request details';
  } else if (error.type === 'entity.parse.failed') {
    message = 'Invalid JSON request';
  }
  if (status >= 500) {
    console.error('Request failed:', error.name);
    message = 'Internal server error';
    errors = [];
  }
  res.status(status).json({ success: false, message, errors });
}
