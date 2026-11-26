import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const isProduction = (process.env.NODE_ENV || 'development') === 'production';
const jwtSecret = process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me';

if (isProduction && (jwtSecret.includes('dev-only') || jwtSecret.includes('change-me') || jwtSecret.length < 32)) {
  throw new Error('JWT_SECRET must be a strong, unique secret in production. Refusing to start.');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mubuga_tss_vms',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  timezone: process.env.TIMEZONE || 'Africa/Kigali',
  uploadDir: path.resolve(serverRoot, process.env.UPLOAD_DIR || 'uploads'),
  exposeResetToken: (process.env.EXPOSE_RESET_TOKEN ?? String(!isProduction)) === 'true',
  resetTokenTtlMinutes: Number(process.env.RESET_TOKEN_TTL_MINUTES || 60),
};
