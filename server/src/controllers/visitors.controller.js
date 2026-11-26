import fs from 'node:fs/promises';
import path from 'node:path';
import Visitor from '../models/Visitor.js';
import Visit from '../models/Visit.js';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { buildSearchRegex } from '../utils/text.js';
import { recordAudit } from '../services/auditService.js';

const PHOTO_PATTERN = /^\/uploads\/photos\/[A-Za-z0-9._-]+$/;

function normalizePhoto(value) {
  if (!value) return '';
  if (!PHOTO_PATTERN.test(value)) throw ApiError.badRequest('The photo reference is invalid. Please upload the image again.');
  return value;
}

async function removePhotoFile(photoPath) {
  if (!photoPath || !PHOTO_PATTERN.test(photoPath)) return;
  try {
    await fs.unlink(path.join(env.uploadDir, 'photos', path.basename(photoPath)));
  } catch {
    // File already gone — nothing to do.
  }
}

export async function listVisitors(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const filter = {};

  const search = buildSearchRegex(req.query.search);
  if (search) {
    filter.$or = [{ fullName: search }, { phone: search }, { email: search }, { organization: search }];
  }

  const [visitors, total] = await Promise.all([
    Visitor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Visitor.countDocuments(filter),
  ]);

  const counts = await Visit.aggregate([
    { $match: { visitorId: { $in: visitors.map((v) => v._id) } } },
    { $group: { _id: '$visitorId', count: { $sum: 1 }, lastVisit: { $max: '$checkInAt' } } },
  ]);
  const countMap = new Map(counts.map((row) => [String(row._id), row]));

  res.json({
    data: visitors.map((visitor) => ({
      ...visitor,
      visitCount: countMap.get(String(visitor._id))?.count || 0,
      lastVisit: countMap.get(String(visitor._id))?.lastVisit || null,
    })),
    meta: paginationMeta({ page, limit, total }),
  });
}

export async function getVisitor(req, res) {
  const visitor = await Visitor.findById(req.params.id).select('+identificationReference').lean();
  if (!visitor) throw ApiError.notFound('Visitor not found');

  const [visits, totalVisits, insideNow] = await Promise.all([
    Visit.find({ visitorId: visitor._id })
      .sort({ checkInAt: -1 })
      .limit(10)
      .populate([
        { path: 'staffId', select: 'fullName jobTitle' },
        { path: 'department', select: 'name' },
      ])
      .lean(),
    Visit.countDocuments({ visitorId: visitor._id }),
    Visit.countDocuments({ visitorId: visitor._id, status: 'INSIDE' }),
  ]);

  res.json({ data: { ...visitor, recentVisits: visits, stats: { totalVisits, insideNow } } });
}

export async function createVisitor(req, res) {
  const photo = normalizePhoto(req.body.photo);
  if (photo && !req.body.photoConsent) {
    throw ApiError.badRequest('The visitor must consent before a photograph is stored.');
  }

  const visitor = await Visitor.create({
    fullName: req.body.fullName,
    phone: req.body.phone,
    email: req.body.email || '',
    organization: req.body.organization || '',
    identificationType: req.body.identificationType || null,
    identificationReference: req.body.identificationReference || '',
    photo,
    photoConsent: Boolean(req.body.photoConsent),
  });

  await recordAudit({
    req,
    action: 'VISITOR_CREATE',
    description: `Registered visitor ${visitor.fullName}${visitor.organization ? ` (${visitor.organization})` : ''}`,
    meta: { visitorId: visitor._id },
  });

  const created = await Visitor.findById(visitor._id).select('+identificationReference');
  res.status(201).json({ data: created });
}

export async function updateVisitor(req, res) {
  const visitor = await Visitor.findById(req.params.id).select('+identificationReference');
  if (!visitor) throw ApiError.notFound('Visitor not found');

  const previousPhoto = visitor.photo;

  if (req.body.fullName !== undefined) visitor.fullName = req.body.fullName;
  if (req.body.phone !== undefined) visitor.phone = req.body.phone;
  if (req.body.email !== undefined) visitor.email = req.body.email;
  if (req.body.organization !== undefined) visitor.organization = req.body.organization;
  if (req.body.identificationType !== undefined) visitor.identificationType = req.body.identificationType || null;
  if (req.body.identificationReference !== undefined) visitor.identificationReference = req.body.identificationReference;

  if (req.body.photo !== undefined && req.body.photo !== previousPhoto) {
    const photo = normalizePhoto(req.body.photo);
    if (photo && !(req.body.photoConsent ?? visitor.photoConsent)) {
      throw ApiError.badRequest('The visitor must consent before a photograph is stored.');
    }
    visitor.photo = photo;
    visitor.photoConsent = Boolean(req.body.photoConsent ?? visitor.photoConsent);
  } else if (req.body.photoConsent !== undefined) {
    visitor.photoConsent = Boolean(req.body.photoConsent);
  }

  await visitor.save();
  if (previousPhoto && visitor.photo !== previousPhoto) await removePhotoFile(previousPhoto);

  await recordAudit({
    req,
    action: 'VISITOR_UPDATE',
    description: `Updated visitor record for ${visitor.fullName}`,
    meta: { visitorId: visitor._id },
  });

  res.json({ data: visitor });
}
