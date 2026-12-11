export class HttpError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export function send(res, data, message = 'Request successful', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function found(record, message = 'Resource not found') {
  if (!record) throw new HttpError(404, message);
  return record;
}
