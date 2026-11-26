import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as departments from '../controllers/departments.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', requireRoles('ADMIN', 'RECEPTIONIST'), asyncHandler(departments.listDepartments));

router.post(
  '/',
  requireRoles('ADMIN'),
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Department name is required'),
  body('description').optional().trim().isLength({ max: 300 }),
  body('isActive').optional().isBoolean(),
  validate,
  asyncHandler(departments.createDepartment)
);

router.patch(
  '/:id',
  requireRoles('ADMIN'),
  param('id').isMongoId().withMessage('Invalid department id'),
  body('name').optional().trim().isLength({ min: 2, max: 120 }),
  body('description').optional().trim().isLength({ max: 300 }),
  body('isActive').optional().isBoolean(),
  validate,
  asyncHandler(departments.updateDepartment)
);

router.delete(
  '/:id',
  requireRoles('ADMIN'),
  param('id').isMongoId().withMessage('Invalid department id'),
  validate,
  asyncHandler(departments.deleteDepartment)
);

export default router;
