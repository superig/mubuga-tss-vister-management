import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as visitors from '../controllers/visitors.controller.js';
import { IDENTIFICATION_TYPES } from '../models/Visitor.js';

const router = Router();

router.use(authenticate, requireRoles('ADMIN', 'RECEPTIONIST'));

const locationCheck = (value) => /^\/uploads\/photos\/[A-Za-z0-9._-]+$/.test(value);

router.get('/', asyncHandler(visitors.listVisitors));

router.post(
  '/',
  body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required'),
  body('phone').trim().matches(/^\+?[0-9\s()-]{7,20}$/).withMessage('Enter a valid phone number'),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid email address'),
  body('organization').optional().trim().isLength({ max: 160 }),
  body('identificationType').optional({ values: 'null' }).isIn(IDENTIFICATION_TYPES).withMessage('Choose a valid ID type'),
  body('identificationReference').optional().trim().isLength({ max: 60 }),
  body('photo').optional({ values: 'falsy' }).custom(locationCheck).withMessage('Invalid photo reference'),
  body('photoConsent').optional().isBoolean(),
  validate,
  asyncHandler(visitors.createVisitor)
);

router.get('/:id', param('id').isMongoId().withMessage('Invalid visitor id'), validate, asyncHandler(visitors.getVisitor));

router.patch(
  '/:id',
  param('id').isMongoId().withMessage('Invalid visitor id'),
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
  body('phone').optional().trim().matches(/^\+?[0-9\s()-]{7,20}$/).withMessage('Enter a valid phone number'),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid email address'),
  body('organization').optional().trim().isLength({ max: 160 }),
  body('identificationType').optional({ values: 'null' }).isIn(IDENTIFICATION_TYPES),
  body('identificationReference').optional().trim().isLength({ max: 60 }),
  body('photo').optional({ values: 'falsy' }).custom(locationCheck).withMessage('Invalid photo reference'),
  body('photoConsent').optional().isBoolean(),
  validate,
  asyncHandler(visitors.updateVisitor)
);

export default router;
