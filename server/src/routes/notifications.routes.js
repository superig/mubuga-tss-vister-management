import { Router } from 'express';
import { param } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as notifications from '../controllers/notifications.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(notifications.listNotifications));
router.get('/unread-count', asyncHandler(notifications.unreadCount));
router.patch('/read-all', asyncHandler(notifications.markAllRead));
router.patch(
  '/:id/read',
  param('id').isMongoId().withMessage('Invalid notification id'),
  validate,
  asyncHandler(notifications.markRead)
);

export default router;
