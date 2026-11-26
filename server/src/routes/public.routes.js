import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { param } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as publicController from '../controllers/public.controller.js';
import { getPublicSettings } from '../controllers/settings.controller.js';

const router = Router();

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many verification requests. Please try again shortly.' } },
});

router.get('/settings', asyncHandler(getPublicSettings));
router.get(
  '/verify/:reference',
  verifyLimiter,
  param('reference').trim().matches(/^MTSS-\d{8}-[A-Z0-9]{4}$/i).withMessage('Invalid visit reference format'),
  validate,
  asyncHandler(publicController.verifyVisit)
);

export default router;
