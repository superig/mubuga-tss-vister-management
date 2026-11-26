import { Router } from 'express';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as reports from '../controllers/reports.controller.js';

const router = Router();

router.use(authenticate, requireRoles('ADMIN'));

router.get('/overview', asyncHandler(reports.getReportOverview));
router.get('/export', asyncHandler(reports.exportReport));

export default router;
