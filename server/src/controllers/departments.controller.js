import Department from '../models/Department.js';
import Staff from '../models/Staff.js';
import Visit from '../models/Visit.js';
import ApiError from '../utils/ApiError.js';
import { recordAudit } from '../services/auditService.js';

export async function listDepartments(req, res) {
  const filter = {};
  const showInactive = req.query.includeInactive === 'true' && req.user.role === 'ADMIN';
  if (!showInactive) filter.isActive = true;

  const departments = await Department.find(filter).sort({ name: 1 }).lean();
  const counts = await Staff.aggregate([
    { $match: { department: { $in: departments.map((d) => d._id) }, isActive: true } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((row) => [String(row._id), row.count]));

  res.json({
    data: departments.map((dept) => ({ ...dept, staffCount: countMap.get(String(dept._id)) || 0 })),
  });
}

export async function createDepartment(req, res) {
  const existing = await Department.findOne({ name: req.body.name.trim() });
  if (existing) throw ApiError.conflict('A department with that name already exists.');

  const department = await Department.create({
    name: req.body.name,
    description: req.body.description || '',
    isActive: req.body.isActive !== false,
  });

  await recordAudit({
    req,
    action: 'DEPARTMENT_CREATE',
    description: `Created department "${department.name}"`,
    meta: { departmentId: department._id },
  });

  res.status(201).json({ data: { ...department.toObject(), staffCount: 0 } });
}

export async function updateDepartment(req, res) {
  const department = await Department.findById(req.params.id);
  if (!department) throw ApiError.notFound('Department not found');

  if (req.body.name && req.body.name.trim() !== department.name) {
    const duplicate = await Department.findOne({ name: req.body.name.trim(), _id: { $ne: department._id } });
    if (duplicate) throw ApiError.conflict('A department with that name already exists.');
    department.name = req.body.name;
  }

  if (req.body.description !== undefined) department.description = req.body.description;
  if (req.body.isActive !== undefined) department.isActive = req.body.isActive;

  await department.save();

  await recordAudit({
    req,
    action: 'DEPARTMENT_UPDATE',
    description: `Updated department "${department.name}"${department.isActive ? '' : ' (deactivated)'}`,
    meta: { departmentId: department._id },
  });

  const staffCount = await Staff.countDocuments({ department: department._id, isActive: true });
  res.json({ data: { ...department.toObject(), staffCount } });
}

export async function deleteDepartment(req, res) {
  const department = await Department.findById(req.params.id);
  if (!department) throw ApiError.notFound('Department not found');

  const staffCount = await Staff.countDocuments({ department: department._id });
  if (staffCount > 0) {
    throw ApiError.conflict('This department still has staff members. Reassign them before deleting it.');
  }

  const visitCount = await Visit.countDocuments({ department: department._id });
  if (visitCount > 0) {
    throw ApiError.conflict('This department is referenced by visit records. Deactivate it instead of deleting.');
  }

  await department.deleteOne();

  await recordAudit({
    req,
    action: 'DEPARTMENT_DELETE',
    description: `Deleted department "${department.name}"`,
  });

  res.json({ data: { message: 'Department deleted' } });
}
