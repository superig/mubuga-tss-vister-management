import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as users from '../controllers/users.controller.js';

const router = Router();

router.use(authenticate, requireRoles('ADMIN'));

router.get('/', asyncHandler(users.listUsers));

router.post(
  '/',
  body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required'),
  body('email').isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['ADMIN', 'RECEPTIONIST', 'STAFF']).withMessage('Choose a valid role'),
  body('staffId').optional({ values: 'null' }).isMongoId().withMessage('Choose a valid staff profile'),
  validate,
  asyncHandler(users.createUser)
);

router.patch(
  '/:id',
  param('id').isMongoId().withMessage('Invalid user id'),
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
  body('email').optional().isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('password').optional().isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['ADMIN', 'RECEPTIONIST', 'STAFF']),
  body('staffId').optional({ values: 'null' }).isMongoId(),
  body('isActive').optional().isBoolean(),
  validate,
  asyncHandler(users.updateUser)
);

export default router;
