import AuditLog from '../models/AuditLog.js';

/**
 * Writes an audit entry. Auditing must never break the main action, so failures
 * are logged to the console instead of thrown.
 */
export async function recordAudit({ req, user, action, description, meta = null }) {
  try {
    const actor = user || req?.user;
    await AuditLog.create({
      userId: actor?._id || null,
      actorName: actor?.fullName || 'System',
      actorRole: actor?.role || '',
      action,
      description,
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() || '',
      meta,
    });
  } catch (error) {
    console.error('[audit] failed to write entry:', error.message);
  }
}
