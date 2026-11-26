import crypto from 'node:crypto';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { serializeUser } from '../utils/serialize.js';
import { recordAudit } from '../services/auditService.js';
import ApiError from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { randomToken } from '../utils/text.js';

const STAFF_POPULATE = {
  path: 'staffId',
  select: 'fullName jobTitle department',
  populate: { path: 'department', select: 'name' },
};

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function login(req, res) {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email }).select('+password').populate(STAFF_POPULATE);

  const passwordMatches = user ? await user.comparePassword(req.body.password) : false;
  if (!user || !passwordMatches) {
    await recordAudit({
      req,
      action: 'AUTH_LOGIN_FAILED',
      description: `Failed sign-in attempt for "${email}"`,
      meta: { email },
    });
    throw ApiError.unauthorized('Invalid email or password.');
  }

  if (!user.isActive) {
    await recordAudit({
      req,
      action: 'AUTH_LOGIN_BLOCKED',
      description: `Sign-in blocked for deactivated account "${email}"`,
      meta: { email },
    });
    throw ApiError.forbidden('This account has been deactivated. Please contact an administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  await recordAudit({
    req,
    user,
    action: 'AUTH_LOGIN',
    description: `${user.fullName} signed in (${user.role})`,
    meta: { role: user.role },
  });

  res.json({ data: { token: signToken(user), user: serializeUser(user) } });
}

export async function logout(req, res) {
  await recordAudit({
    req,
    action: 'AUTH_LOGOUT',
    description: `${req.user.fullName} signed out`,
  });
  res.json({ data: { message: 'Signed out' } });
}

export async function me(req, res) {
  res.json({ data: { user: serializeUser(req.user) } });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw ApiError.notFound('Account not found');

  const matches = await user.comparePassword(currentPassword);
  if (!matches) throw ApiError.badRequest('Your current password is incorrect.');
  if (currentPassword === newPassword) throw ApiError.badRequest('The new password must be different from the current one.');

  user.password = newPassword;
  await user.save();

  await recordAudit({
    req,
    action: 'PASSWORD_CHANGE',
    description: `${user.fullName} changed their password`,
  });

  res.json({ data: { message: 'Your password has been updated.' } });
}

export async function forgotPassword(req, res) {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email, isActive: true });

  const payload = {
    message: 'If an account exists for that email address, password reset instructions have been prepared.',
  };

  if (user) {
    const rawToken = randomToken(32);
    user.resetTokenHash = hashToken(rawToken);
    user.resetTokenExpiresAt = new Date(Date.now() + env.resetTokenTtlMinutes * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await recordAudit({
      req,
      user,
      action: 'PASSWORD_RESET_REQUEST',
      description: `${user.fullName} requested a password reset`,
      meta: { email },
    });

    if (env.exposeResetToken) {
      // Development convenience only. In production wire this to an email service.
      payload.resetToken = rawToken;
      payload.resetUrl = `${env.clientUrl.split(',')[0]}/reset-password?token=${rawToken}`;
      payload.expiresInMinutes = env.resetTokenTtlMinutes;
    }
  }

  res.json({ data: payload });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  const user = await User.findOne({
    resetTokenHash: hashToken(token),
    resetTokenExpiresAt: { $gt: new Date() },
  }).select('+password');

  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired. Please request a new one.');

  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  await recordAudit({
    req,
    user,
    action: 'PASSWORD_RESET',
    description: `${user.fullName} completed a password reset`,
  });

  res.json({ data: { message: 'Your password has been reset. You can now sign in.' } });
}
