import { Router } from 'express';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as dashboard from '../controllers/dashboard.controller.js';

const router = Router();

router.use(authenticate);

router.get('/admin', requireRoles('ADMIN', 'RECEPTIONIST'), asyncHandler(dashboard.adminDashboard));
router.get('/staff', requireRoles('STAFF'), asyncHandler(dashboard.staffDashboard));

export default router;
