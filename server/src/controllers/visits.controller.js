import mongoose from 'mongoose';
import Visit from '../models/Visit.js';
import Visitor from '../models/Visitor.js';
import Staff from '../models/Staff.js';
import Department from '../models/Department.js';
import User from '../models/User.js';
import Setting from '../models/Setting.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { buildSearchRegex } from '../utils/text.js';
import { dayRangeFromStrings, durationMinutes, startOfDay } from '../utils/dates.js';
import { generateBadgeNumber, generateVisitReference } from '../utils/visitCodes.js';
import { VISIT_POPULATE_FULL, VISIT_POPULATE_STAFF } from '../utils/populate.js';
import { recordAudit } from '../services/auditService.js';
import { createArrivalNotification } from '../services/notificationService.js';
import { broadcastVisitChange } from '../socket.js';
import { getStaffProfileForUser } from '../services/staffService.js';

async function buildVisitFilter(query = {}, base = {}) {
  const filter = { ...base };

  if (['INSIDE', 'CHECKED_OUT', 'CANCELLED'].includes(query.status)) filter.status = query.status;
  if (query.staffResponse && ['PENDING', 'ACKNOWLEDGED'].includes(query.staffResponse)) {
    filter.staffResponse = query.staffResponse;
  }
  if (query.department && mongoose.isValidObjectId(query.department)) filter.department = query.department;
  if (query.staffId && mongoose.isValidObjectId(query.staffId) && !base.staffId) filter.staffId = query.staffId;

  const range = dayRangeFromStrings(query.from, query.to);
  if (Object.keys(range).length) filter.checkInAt = range;

  const search = buildSearchRegex(query.search);
  if (search) {
    const [visitorIds, staffIds] = await Promise.all([
      Visitor.find({
        $or: [{ fullName: search }, { phone: search }, { email: search }, { organization: search }],
      }).distinct('_id'),
      Staff.find({ $or: [{ fullName: search }, { jobTitle: search }] }).distinct('_id'),
    ]);
    filter.$or = [
      { visitReference: search },
      { badgeNumber: search },
      { purpose: search },
      { visitorId: { $in: visitorIds } },
      { staffId: { $in: staffIds } },
    ];
  }

  return filter;
}

async function resolveStaffForUser(user) {
  const staff = await getStaffProfileForUser(user);
  if (!staff) throw ApiError.notFound('No staff profile is linked to your account. Please contact an administrator.');
  return staff;
}

export async function checkIn(req, res) {
  const { visitorId, staffId, department: departmentId, purpose } = req.body;

  const visitor = await Visitor.findById(visitorId);
  if (!visitor) throw ApiError.notFound('Visitor not found. Register the visitor before checking them in.');

  const staff = await Staff.findById(staffId).populate('department', 'name');
  if (!staff) throw ApiError.notFound('The selected staff member does not exist.');
  if (!staff.isActive) throw ApiError.badRequest('The selected staff member is not currently active.');

  let department = null;
  if (departmentId) {
    department = await Department.findById(departmentId);
    if (!department) throw ApiError.notFound('The selected department does not exist.');
  }
  if (!department) {
    const deptRef = staff.department?._id || staff.department;
    if (deptRef) department = await Department.findById(deptRef);
  }
  if (!department) throw ApiError.badRequest('Please choose the department being visited.');
  if (!department.isActive) throw ApiError.badRequest('The selected department is inactive.');

  const existing = await Visit.findOne({ visitorId: visitor._id, status: 'INSIDE' });
  if (existing) {
    throw ApiError.conflict(
      `This visitor is already checked in as ${existing.visitReference}. Please check them out before starting a new visit.`
    );
  }

  let badgeNumber = String(req.body.badgeNumber || '').trim();
  if (!badgeNumber) {
    const todayCount = await Visit.countDocuments({ checkInAt: { $gte: startOfDay(new Date()) } });
    badgeNumber = generateBadgeNumber(new Date(), todayCount + 1);
  }

  let visit = null;
  for (let attempt = 0; attempt < 5 && !visit; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      visit = await Visit.create({
        visitReference: generateVisitReference(),
        visitorId: visitor._id,
        staffId: staff._id,
        department: department._id,
        purpose,
        badgeNumber: badgeNumber.toUpperCase(),
        status: 'INSIDE',
        registeredBy: req.user._id,
        checkInAt: new Date(),
      });
    } catch (error) {
      if (error.code === 11000) {
        if (error.keyPattern?.visitorId) {
          throw ApiError.conflict('This visitor is already checked in. Please check them out first.');
        }
        continue;
      }
      throw error;
    }
  }
  if (!visit) throw new Error('Could not generate a unique visit reference. Please try again.');

  let staffNotified = false;
  try {
    if (staff.userId) {
      const staffUser = await User.findById(staff.userId);
      if (staffUser?.isActive) {
        const notification = await createArrivalNotification({ visit, visitor, staff: { userId: staffUser._id } });
        staffNotified = Boolean(notification);
      }
    }
  } catch (error) {
    console.error('[notifications] arrival notification failed:', error.message);
  }

  await recordAudit({
    req,
    action: 'VISIT_CHECK_IN',
    description: `${visitor.fullName} checked in to see ${staff.fullName} — ${visit.visitReference}`,
    meta: { visitId: visit._id, badgeNumber },
  });

  broadcastVisitChange('check-in', visit, staff.userId);

  const populated = await Visit.findById(visit._id).populate(VISIT_POPULATE_FULL);
  res.status(201).json({ data: populated, meta: { staffNotified } });
}

export async function checkOut(req, res) {
  const visit = await Visit.findById(req.params.id).populate([
    { path: 'visitorId', select: 'fullName organization' },
    { path: 'staffId', select: 'fullName userId' },
  ]);
  if (!visit) throw ApiError.notFound('Visit not found');

  if (visit.status === 'CHECKED_OUT') throw ApiError.conflict('This visit has already been checked out.');
  if (visit.status === 'CANCELLED') throw ApiError.conflict('Cancelled visits cannot be checked out.');

  const checkOutAt = new Date();
  visit.checkOutAt = checkOutAt;
  visit.duration = durationMinutes(visit.checkInAt, checkOutAt);
  visit.status = 'CHECKED_OUT';
  await visit.save();

  await recordAudit({
    req,
    action: 'VISIT_CHECK_OUT',
    description: `${visit.visitorId?.fullName || 'Visitor'} checked out after visiting ${visit.staffId?.fullName || 'staff'} — ${visit.visitReference}`,
    meta: { visitId: visit._id, duration: visit.duration },
  });

  broadcastVisitChange('check-out', visit, visit.staffId?.userId);

  const populated = await Visit.findById(visit._id).populate(VISIT_POPULATE_FULL);
  res.json({ data: populated });
}

export async function cancelVisit(req, res) {
  const visit = await Visit.findById(req.params.id);
  if (!visit) throw ApiError.notFound('Visit not found');
  if (visit.status !== 'INSIDE') throw ApiError.conflict('Only visits that are still inside can be cancelled.');

  visit.status = 'CANCELLED';
  visit.cancelReason = String(req.body.reason || '').slice(0, 200);
  visit.checkOutAt = null;
  visit.duration = null;
  await visit.save();

  await recordAudit({
    req,
    action: 'VISIT_CANCEL',
    description: `Cancelled visit ${visit.visitReference}${visit.cancelReason ? ` — ${visit.cancelReason}` : ''}`,
    meta: { visitId: visit._id },
  });

  broadcastVisitChange('cancelled', visit, null);

  const populated = await Visit.findById(visit._id).populate(VISIT_POPULATE_FULL);
  res.json({ data: populated });
}

export async function acknowledgeVisit(req, res) {
  const staff = await resolveStaffForUser(req.user);
  const visit = await Visit.findById(req.params.id);
  if (!visit) throw ApiError.notFound('Visit not found');
  if (String(visit.staffId) !== String(staff._id)) {
    throw ApiError.forbidden('You can only respond to visits addressed to you.');
  }
  if (visit.status !== 'INSIDE') throw ApiError.conflict('This visit is no longer active.');

  if (visit.staffResponse !== 'ACKNOWLEDGED') {
    visit.staffResponse = 'ACKNOWLEDGED';
    visit.staffRespondedAt = new Date();
    await visit.save();

    await recordAudit({
      req,
      action: 'VISIT_RESPONSE',
      description: `${staff.fullName} confirmed readiness for ${visit.visitReference}`,
      meta: { visitId: visit._id },
    });

    broadcastVisitChange('acknowledged', visit, req.user._id);
  }

  const populated = await Visit.findById(visit._id).populate(VISIT_POPULATE_STAFF);
  res.json({ data: populated });
}

export async function listVisits(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const filter = await buildVisitFilter(req.query);

  const [visits, total] = await Promise.all([
    Visit.find(filter).sort({ checkInAt: -1 }).skip(skip).limit(limit).populate(VISIT_POPULATE_FULL),
    Visit.countDocuments(filter),
  ]);

  res.json({ data: visits, meta: paginationMeta({ page, limit, total }) });
}

export async function listActiveVisits(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 25 });
  const filter = await buildVisitFilter(req.query, { status: 'INSIDE' });
  filter.status = 'INSIDE';

  const [visits, total] = await Promise.all([
    Visit.find(filter).sort({ checkInAt: 1 }).skip(skip).limit(limit).populate(VISIT_POPULATE_FULL),
    Visit.countDocuments(filter),
  ]);

  res.json({ data: visits, meta: paginationMeta({ page, limit, total }) });
}

export async function listMyVisits(req, res) {
  const staff = await resolveStaffForUser(req.user);
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const filter = await buildVisitFilter(req.query, { staffId: staff._id });

  const [visits, total] = await Promise.all([
    Visit.find(filter).sort({ checkInAt: -1 }).skip(skip).limit(limit).populate(VISIT_POPULATE_STAFF),
    Visit.countDocuments(filter),
  ]);

  res.json({ data: visits, meta: paginationMeta({ page, limit, total }) });
}

export async function getVisit(req, res) {
  const populate = req.user.role === 'STAFF' ? VISIT_POPULATE_STAFF : VISIT_POPULATE_FULL;
  const visit = await Visit.findById(req.params.id).populate(populate);
  if (!visit) throw ApiError.notFound('Visit not found');

  if (req.user.role === 'STAFF') {
    const staff = await resolveStaffForUser(req.user);
    if (String(visit.staffId?._id) !== String(staff._id)) {
      throw ApiError.forbidden('You can only view visits addressed to you.');
    }
  }

  res.json({ data: visit });
}

export async function getVisitBadge(req, res) {
  const visit = await Visit.findById(req.params.id).populate(VISIT_POPULATE_STAFF);
  if (!visit) throw ApiError.notFound('Visit not found');

  if (req.user.role === 'STAFF') {
    const staff = await resolveStaffForUser(req.user);
    if (String(visit.staffId?._id) !== String(staff._id)) {
      throw ApiError.forbidden('You can only print badges for your own visits.');
    }
  }

  const settings = await Setting.getSettings();
  res.json({
    data: {
      visit,
      school: {
        schoolName: settings.schoolName,
        shortName: settings.shortName,
        logoUrl: settings.logoUrl,
        motto: settings.motto,
        address: settings.address,
        phone: settings.phone,
        website: settings.website,
        badgeNote: settings.badgeNote,
      },
      verifyUrl: `/verify/${visit.visitReference}`,
    },
  });
}
