import User from '../models/User.js';
import Staff from '../models/Staff.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { buildSearchRegex } from '../utils/text.js';
import { serializeUser } from '../utils/serialize.js';
import { recordAudit } from '../services/auditService.js';
import { disconnectUserSockets } from '../socket.js';

const STAFF_POPULATE = {
  path: 'staffId',
  select: 'fullName jobTitle department',
  populate: { path: 'department', select: 'name' },
};

export async function listUsers(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const filter = {};

  const search = buildSearchRegex(req.query.search);
  if (search) filter.$or = [{ fullName: search }, { email: search }];
  if (req.query.role && ['ADMIN', 'RECEPTIONIST', 'STAFF'].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.isActive === 'true' || req.query.isActive === 'false') filter.isActive = req.query.isActive === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate(STAFF_POPULATE),
    User.countDocuments(filter),
  ]);

  res.json({
    data: users.map(serializeUser),
    meta: paginationMeta({ page, limit, total }),
  });
}

export async function createUser(req, res) {
  const { fullName, email, password, role, staffId } = req.body;

  let linkedStaff = null;
  if (role === 'STAFF') {
    if (!staffId) throw ApiError.badRequest('A staff login must be linked to a staff profile.');
    linkedStaff = await Staff.findById(staffId);
    if (!linkedStaff) throw ApiError.notFound('The selected staff profile does not exist.');
    const alreadyLinked = await User.findOne({ staffId });
    if (alreadyLinked) throw ApiError.conflict('That staff profile already has a login account.');
  }

  const existingEmail = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existingEmail) throw ApiError.conflict('An account with that email already exists.');

  const user = await User.create({
    fullName,
    email,
    password,
    role,
    staffId: role === 'STAFF' ? linkedStaff._id : null,
  });

  if (linkedStaff) {
    linkedStaff.userId = user._id;
    await linkedStaff.save();
  }

  await recordAudit({
    req,
    action: 'USER_CREATE',
    description: `Created ${role} account for ${user.fullName} (${user.email})`,
    meta: { userId: user._id, role },
  });

  const populated = await User.findById(user._id).populate(STAFF_POPULATE);
  res.status(201).json({ data: serializeUser(populated) });
}

export async function updateUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User account not found');

  const { fullName, email, role, isActive, staffId, password } = req.body;
  const changes = [];

  if (user._id.equals(req.user._id)) {
    if (isActive === false) throw ApiError.badRequest('You cannot deactivate your own account.');
    if (role && role !== 'ADMIN') throw ApiError.badRequest('You cannot change your own administrator role.');
  }

  if (fullName !== undefined && fullName !== user.fullName) {
    user.fullName = fullName;
    changes.push('name');
  }

  if (email !== undefined && email.toLowerCase().trim() !== user.email) {
    const duplicate = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: user._id } });
    if (duplicate) throw ApiError.conflict('An account with that email already exists.');
    user.email = email;
    changes.push('email');
  }

  const nextRole = role || user.role;

  let nextStaffId = user.staffId;
  if (role !== undefined || staffId !== undefined) {
    if (nextRole === 'STAFF') {
      const resolvedStaffId = staffId !== undefined ? staffId : user.staffId;
      if (!resolvedStaffId) throw ApiError.badRequest('A staff login must be linked to a staff profile.');
      const staff = await Staff.findById(resolvedStaffId);
      if (!staff) throw ApiError.notFound('The selected staff profile does not exist.');
      const linkedElsewhere = await User.findOne({ staffId: resolvedStaffId, _id: { $ne: user._id } });
      if (linkedElsewhere) throw ApiError.conflict('That staff profile is already linked to another account.');
      nextStaffId = staff._id;
    } else {
      nextStaffId = null;
    }
  }

  if (nextRole !== user.role) {
    user.role = nextRole;
    changes.push('role');
  }

  if (String(nextStaffId || '') !== String(user.staffId || '')) {
    if (user.staffId) {
      await Staff.updateOne({ _id: user.staffId, userId: user._id }, { $set: { userId: null } });
    }
    user.staffId = nextStaffId;
    if (nextStaffId) {
      await Staff.updateOne({ _id: nextStaffId }, { $set: { userId: user._id } });
    }
    changes.push('staff link');
  }

  if (isActive !== undefined && isActive !== user.isActive) {
    user.isActive = isActive;
    changes.push(isActive ? 'activation' : 'deactivation');
  }

  if (password) {
    user.password = password;
    changes.push('password reset');
  }

  await user.save();

  if (isActive === false) disconnectUserSockets(req.params.id);

  await recordAudit({
    req,
    action: 'USER_UPDATE',
    description: `Updated account ${user.fullName} (${user.email})${changes.length ? ` — ${changes.join(', ')}` : ''}`,
    meta: { userId: user._id, changes },
  });

  const populated = await User.findById(user._id).populate(STAFF_POPULATE);
  res.json({ data: serializeUser(populated) });
}
