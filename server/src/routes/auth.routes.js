import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as auth from '../controllers/auth.controller.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.' } },
});

const forgotLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many reset requests. Please try again later.' } },
});

router.post(
  '/login',
  loginLimiter,
  body('email').isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('password').isString().notEmpty().withMessage('Password is required'),
  validate,
  asyncHandler(auth.login)
);

router.post('/logout', authenticate, asyncHandler(auth.logout));
router.get('/me', authenticate, asyncHandler(auth.me));

router.post(
  '/change-password',
  authenticate,
  body('currentPassword').isString().notEmpty().withMessage('Enter your current password'),
  body('newPassword')
    .isLength({ min: 8, max: 72 })
    .withMessage('The new password must be at least 8 characters')
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage('The new password must be different from the current password'),
  validate,
  asyncHandler(auth.changePassword)
);

router.post(
  '/forgot-password',
  forgotLimiter,
  body('email').isEmail().withMessage('Enter a valid email address').toLowerCase(),
  validate,
  asyncHandler(auth.forgotPassword)
);

router.post(
  '/reset-password',
  forgotLimiter,
  body('token').isString().notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters'),
  validate,
  asyncHandler(auth.resetPassword)
);

export default router;
