import Staff from '../models/Staff.js';

/** Finds the staff profile attached to a signed-in user (via user.staffId or Staff.userId). */
export async function getStaffProfileForUser(user) {
  const staffId = user?.staffId?._id || user?.staffId || null;
  const conditions = [{ userId: user._id }];
  if (staffId) conditions.push({ _id: staffId });
  return Staff.findOne({ $or: conditions }).populate('department', 'name');
}
