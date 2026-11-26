import { Router } from 'express';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as auditLogs from '../controllers/auditLogs.controller.js';

const router = Router();

router.use(authenticate, requireRoles('ADMIN'));

router.get('/actions', asyncHandler(auditLogs.auditActions));
router.get('/', asyncHandler(auditLogs.listAuditLogs));

export default router;
