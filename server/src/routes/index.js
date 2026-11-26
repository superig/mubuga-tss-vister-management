import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './users.routes.js';
import staffRoutes from './staff.routes.js';
import departmentRoutes from './departments.routes.js';
import visitorRoutes from './visitors.routes.js';
import visitRoutes from './visits.routes.js';
import notificationRoutes from './notifications.routes.js';
import auditLogRoutes from './auditLogs.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import reportRoutes from './reports.routes.js';
import settingRoutes from './settings.routes.js';
import uploadRoutes from './uploads.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.use('/public', publicRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/staff', staffRoutes);
router.use('/departments', departmentRoutes);
router.use('/visitors', visitorRoutes);
router.use('/visits', visitRoutes);
router.use('/notifications', notificationRoutes);
router.use('/audit-logs', auditLogRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingRoutes);
router.use('/uploads', uploadRoutes);

export default router;
