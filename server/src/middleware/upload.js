import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';

const photosDir = path.join(env.uploadDir, 'photos');
const brandingDir = path.join(env.uploadDir, 'branding');
fs.mkdirSync(photosDir, { recursive: true });
fs.mkdirSync(brandingDir, { recursive: true });

const ALLOWED = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

// PDFKit can only embed PNG/JPEG, so logos are restricted to those two formats.
const LOGO_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, photosDir),
  filename: (req, file, cb) => {
    const ext = ALLOWED.get(file.mimetype) || '.jpg';
    cb(null, `visitor-${Date.now()}-${randomBytes(4).toString('hex')}${ext}`);
  },
});

export const uploadVisitorPhoto = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'photo'));
    }
    return cb(null, true);
  },
}).single('photo');

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, brandingDir),
  filename: (req, file, cb) => {
    const ext = LOGO_TYPES.get(file.mimetype) || '.png';
    cb(null, `logo-${Date.now()}-${randomBytes(3).toString('hex')}${ext}`);
  },
});

export const uploadBrandLogo = multer({
  storage: logoStorage,
  limits: { fileSize: 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!LOGO_TYPES.has(file.mimetype)) {
      return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'logo'));
    }
    return cb(null, true);
  },
}).single('logo');
