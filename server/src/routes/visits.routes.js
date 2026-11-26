import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as visits from '../controllers/visits.controller.js';

const router = Router();

router.use(authenticate);

// Staff self-service routes
router.get('/my', requireRoles('STAFF'), asyncHandler(visits.listMyVisits));
router.post(
  '/:id/acknowledge',
  requireRoles('STAFF'),
  param('id').isMongoId().withMessage('Invalid visit id'),
  validate,
  asyncHandler(visits.acknowledgeVisit)
);

// Shared detail + badge access (staff restricted to their own visits in controller)
router.get(
  '/:id/badge',
  requireRoles('ADMIN', 'RECEPTIONIST', 'STAFF'),
  param('id').isMongoId().withMessage('Invalid visit id'),
  validate,
  asyncHandler(visits.getVisitBadge)
);

// Reception / admin operations
router.get('/', requireRoles('ADMIN', 'RECEPTIONIST'), asyncHandler(visits.listVisits));
router.get('/active', requireRoles('ADMIN', 'RECEPTIONIST'), asyncHandler(visits.listActiveVisits));

router.post(
  '/check-in',
  requireRoles('ADMIN', 'RECEPTIONIST'),
  body('visitorId').isMongoId().withMessage('Select a visitor'),
  body('staffId').isMongoId().withMessage('Select the staff member being visited'),
  body('department').optional({ values: 'null' }).isMongoId().withMessage('Choose a valid department'),
  body('purpose').trim().isLength({ min: 3, max: 300 }).withMessage('Describe the purpose of the visit'),
  body('badgeNumber').optional({ values: 'falsy' }).trim().isLength({ max: 30 }).withMessage('Badge number is too long'),
  validate,
  asyncHandler(visits.checkIn)
);

router.post(
  '/:id/check-out',
  requireRoles('ADMIN', 'RECEPTIONIST'),
  param('id').isMongoId().withMessage('Invalid visit id'),
  validate,
  asyncHandler(visits.checkOut)
);

router.post(
  '/:id/cancel',
  requireRoles('ADMIN'),
  param('id').isMongoId().withMessage('Invalid visit id'),
  body('reason').optional().trim().isLength({ max: 200 }),
  validate,
  asyncHandler(visits.cancelVisit)
);

router.get(
  '/:id',
  requireRoles('ADMIN', 'RECEPTIONIST', 'STAFF'),
  param('id').isMongoId().withMessage('Invalid visit id'),
  validate,
  asyncHandler(visits.getVisit)
);

export default router;
