import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as settings from '../controllers/settings.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(settings.getSettings));

router.patch(
  '/',
  requireRoles('ADMIN'),
  body('schoolName').optional().trim().isLength({ min: 2, max: 160 }),
  body('shortName').optional().trim().isLength({ min: 2, max: 40 }),
  body('motto').optional().trim().isLength({ max: 160 }),
  body('address').optional().trim().isLength({ max: 200 }),
  body('phone').optional().trim().isLength({ max: 40 }),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid email address'),
  body('website').optional().trim().isLength({ max: 120 }),
  body('badgeNote').optional().trim().isLength({ max: 300 }),
  body('allowVisitorPhotos').optional().isBoolean(),
  body('visitRetentionDays').optional().isInt({ min: 30, max: 3650 }),
  validate,
  asyncHandler(settings.updateSettings)
);

export default router;
