import { env } from '../config/env.js';

export function notFound(req, res, next) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong on our side';
  let details = err.details;

  if (err.name === 'ValidationError') {
    status = 422;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'That identifier is not valid';
  } else if (err.code === 11000) {
    status = 409;
    const fields = Object.keys(err.keyPattern || err.keyValue || {}).join(', ');
    message = `A record with that ${fields || 'value'} already exists`;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'The request body is not valid JSON';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'The file is too large (maximum 2 MB)' : err.message;
  } else if (err.name === 'CorpusError') {
    status = 400;
    message = 'Malformed request body';
  } else if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid session token';
  } else if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Your session has expired';
  } else if (err.message === 'Origin not allowed') {
    status = 403;
    message = 'This origin is not allowed to access the API';
  }

  if (status >= 500) {
    console.error('[server error]', err);
    if (env.isProduction) message = 'Something went wrong on our side';
  }

  const body = { error: { message } };
  if (details) body.error.details = details;
  res.status(status).json(body);
}
