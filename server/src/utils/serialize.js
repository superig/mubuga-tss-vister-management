/**
 * Shapes a user document (optionally with `staffId` populated, and that staff's
 * `department` populated) for safe API output. Never exposes password hashes,
 * reset tokens or internal fields.
 */
export function serializeUser(user) {
  if (!user) return null;
  const staffDoc = user.staffId && typeof user.staffId === 'object' && user.staffId.fullName ? user.staffId : null;
  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    staffId: staffDoc
      ? {
          id: String(staffDoc._id),
          fullName: staffDoc.fullName,
          jobTitle: staffDoc.jobTitle,
          department: staffDoc.department?.name || null,
        }
      : user.staffId
        ? { id: String(user.staffId) }
        : null,
    createdAt: user.createdAt,
  };
}
