import { Router } from 'express';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { uploadBrandLogo, uploadVisitorPhoto } from '../middleware/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as uploads from '../controllers/uploads.controller.js';

const router = Router();

router.post(
  '/visitor-photo',
  authenticate,
  requireRoles('ADMIN', 'RECEPTIONIST'),
  uploadVisitorPhoto,
  asyncHandler(uploads.uploadPhoto)
);

router.post(
  '/logo',
  authenticate,
  requireRoles('ADMIN'),
  uploadBrandLogo,
  asyncHandler(uploads.uploadLogo)
);

export default router;
