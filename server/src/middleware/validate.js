import { validationResult } from 'express-validator';

export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const details = result.array().map((err) => ({ field: err.path, message: err.msg }));
  return res.status(422).json({
    error: {
      message: 'Please correct the highlighted fields.',
      details,
    },
  });
}
