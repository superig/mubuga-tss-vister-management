import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as staff from '../controllers/staff.controller.js';

const router = Router();

router.use(authenticate);

router.get('/me', requireRoles('STAFF'), asyncHandler(staff.getMyProfile));
router.patch(
  '/me',
  requireRoles('STAFF'),
  body('phone').trim().matches(/^\+?[0-9\s()-]{7,20}$/).withMessage('Enter a valid phone number'),
  validate,
  asyncHandler(staff.updateMyProfile)
);

router.get('/options', requireRoles('ADMIN', 'RECEPTIONIST'), asyncHandler(staff.staffOptions));
router.get('/', requireRoles('ADMIN'), asyncHandler(staff.listStaff));

router.post(
  '/',
  requireRoles('ADMIN'),
  body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required'),
  body('email').isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('phone').trim().matches(/^\+?[0-9\s()-]{7,20}$/).withMessage('Enter a valid phone number'),
  body('department').isMongoId().withMessage('Choose a department'),
  body('jobTitle').trim().isLength({ min: 2, max: 120 }).withMessage('Job title is required'),
  body('createAccount').optional().isBoolean(),
  body('accountPassword').optional().isLength({ min: 8, max: 72 }).withMessage('Account password must be at least 8 characters'),
  validate,
  asyncHandler(staff.createStaff)
);

router.patch(
  '/:id',
  requireRoles('ADMIN'),
  param('id').isMongoId().withMessage('Invalid staff id'),
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
  body('email').optional().isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('phone').optional().trim().matches(/^\+?[0-9\s()-]{7,20}$/).withMessage('Enter a valid phone number'),
  body('department').optional().isMongoId(),
  body('jobTitle').optional().trim().isLength({ min: 2, max: 120 }),
  body('isActive').optional().isBoolean(),
  validate,
  asyncHandler(staff.updateStaff)
);

export default router;
