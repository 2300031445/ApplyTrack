function safeValidationErrors(error) {
  if (!error.errors || typeof error.errors !== 'object') return [];
  return Object.entries(error.errors).map(([field, detail]) => {
    const kind = detail?.kind;
    const message = kind === 'required' ? `${field} is required`
      : kind === 'enum' ? `${field} must be a permitted value`
        : kind === 'maxlength' ? `${field} exceeds the maximum allowed length`
          : kind === 'cast' ? `${field} has an invalid value`
            : `Invalid ${field}`;
    return { field, message };
  });
}

function safeDuplicateErrors(error) {
  return Object.keys(error.keyPattern || error.keyValue || {}).map(field => ({ field, message: `${field} already exists` }));
}

export function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  let message = 'Internal server error';
  let errors = [];

  if (error.code === 11000) {
    status = 409;
    const duplicateFields = Object.keys(error.keyPattern || error.keyValue || {});
    if (duplicateFields.includes('email')) {
      message = 'Email is already registered';
      errors = [{ field: 'email', message }];
    } else {
      message = 'Resource already exists';
      errors = safeDuplicateErrors(error);
    }
  } else if (error.name === 'ValidationError') {
    status = 400;
    message = 'Invalid request details';
    errors = safeValidationErrors(error);
  } else if (error.name === 'CastError') {
    status = 400;
    message = 'Invalid request details';
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON request';
  } else if (status < 500) {
    message = typeof error.message === 'string' && error.message.length < 200 ? error.message : 'Request could not be completed';
    errors = Array.isArray(error.errors)
      ? error.errors.filter(item => item && typeof item.field === 'string' && typeof item.message === 'string')
        .map(item => ({ field: item.field, message: item.message.slice(0, 200) }))
      : [];
  } else {
    console.error('Request failed:', error.name || 'Error');
  }

  res.status(status).json({ success: false, message, errors });
}
