import Staff from '../models/Staff.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { buildSearchRegex } from '../utils/text.js';
import { recordAudit } from '../services/auditService.js';
import { disconnectUserSockets } from '../socket.js';
import { getStaffProfileForUser } from '../services/staffService.js';

export async function listStaff(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const filter = {};

  const search = buildSearchRegex(req.query.search);
  if (search) filter.$or = [{ fullName: search }, { email: search }, { jobTitle: search }, { phone: search }];
  if (req.query.department) filter.department = req.query.department;
  if (req.query.isActive === 'true' || req.query.isActive === 'false') filter.isActive = req.query.isActive === 'true';

  const [staff, total] = await Promise.all([
    Staff.find(filter)
      .sort({ fullName: 1 })
      .skip(skip)
      .limit(limit)
      .populate('department', 'name')
      .populate('userId', 'fullName email role isActive'),
    Staff.countDocuments(filter),
  ]);

  res.json({ data: staff, meta: paginationMeta({ page, limit, total }) });
}

export async function staffOptions(req, res) {
  const staff = await Staff.find({ isActive: true })
    .sort({ fullName: 1 })
    .select('fullName jobTitle email department')
    .populate('department', 'name');
  res.json({ data: staff });
}

export async function getMyProfile(req, res) {
  const staff = await getStaffProfileForUser(req.user);
  if (!staff) throw ApiError.notFound('No staff profile is linked to your account. Please contact an administrator.');
  res.json({ data: staff });
}

export async function updateMyProfile(req, res) {
  const staff = await getStaffProfileForUser(req.user);
  if (!staff) throw ApiError.notFound('No staff profile is linked to your account.');

  staff.phone = req.body.phone;
  await staff.save();

  await recordAudit({
    req,
    action: 'STAFF_UPDATE',
    description: `${staff.fullName} updated their own contact details`,
    meta: { staffId: staff._id },
  });

  res.json({ data: staff });
}

export async function createStaff(req, res) {
  const { fullName, email, phone, department, jobTitle, createAccount = false, accountPassword } = req.body;

  const dept = await Department.findById(department);
  if (!dept) throw ApiError.notFound('The selected department does not exist.');

  const emailTaken = await Staff.findOne({ email: String(email).toLowerCase().trim() });
  if (emailTaken) throw ApiError.conflict('A staff profile with that email already exists.');

  if (createAccount) {
    const accountExists = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (accountExists) throw ApiError.conflict('A login account with that email already exists.');
    if (!accountPassword || String(accountPassword).length < 8) {
      throw ApiError.badRequest('Provide a password of at least 8 characters for the new login account.');
    }
  }

  const staff = await Staff.create({ fullName, email, phone, department: dept._id, jobTitle });

  if (createAccount) {
    const user = await User.create({
      fullName,
      email,
      password: accountPassword,
      role: 'STAFF',
      staffId: staff._id,
    });
    staff.userId = user._id;
    await staff.save();
  }

  await recordAudit({
    req,
    action: 'STAFF_CREATE',
    description: `Added staff member ${staff.fullName} (${dept.name})${createAccount ? ' with a login account' : ''}`,
    meta: { staffId: staff._id, createAccount },
  });

  const populated = await Staff.findById(staff._id)
    .populate('department', 'name')
    .populate('userId', 'fullName email role isActive');

  res.status(201).json({ data: populated });
}

export async function updateStaff(req, res) {
  const staff = await Staff.findById(req.params.id);
  if (!staff) throw ApiError.notFound('Staff profile not found');

  const { fullName, email, phone, department, jobTitle, isActive } = req.body;

  if (department) {
    const dept = await Department.findById(department);
    if (!dept) throw ApiError.notFound('The selected department does not exist.');
    staff.department = dept._id;
  }

  if (email && email.toLowerCase().trim() !== staff.email) {
    const duplicate = await Staff.findOne({ email: email.toLowerCase().trim(), _id: { $ne: staff._id } });
    if (duplicate) throw ApiError.conflict('A staff profile with that email already exists.');
    staff.email = email;
  }

  if (fullName !== undefined) staff.fullName = fullName;
  if (phone !== undefined) staff.phone = phone;
  if (jobTitle !== undefined) staff.jobTitle = jobTitle;

  const deactivated = isActive === false && staff.isActive;
  if (isActive !== undefined) staff.isActive = isActive;

  await staff.save();

  if (deactivated && staff.userId) {
    await User.updateOne({ _id: staff.userId }, { $set: { isActive: false } });
    disconnectUserSockets(staff.userId);
  }

  await recordAudit({
    req,
    action: 'STAFF_UPDATE',
    description: `Updated staff profile ${staff.fullName}${deactivated ? ' and deactivated their login' : ''}`,
    meta: { staffId: staff._id },
  });

  const populated = await Staff.findById(staff._id)
    .populate('department', 'name')
    .populate('userId', 'fullName email role isActive');

  res.json({ data: populated });
}
