import mongoose from 'mongoose';
import AuditLog from '../models/AuditLog.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { buildSearchRegex } from '../utils/text.js';
import { dayRangeFromStrings } from '../utils/dates.js';

export async function listAuditLogs(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};

  if (req.query.action) filter.action = req.query.action;
  if (req.query.userId && mongoose.isValidObjectId(req.query.userId)) filter.userId = req.query.userId;

  const search = buildSearchRegex(req.query.search);
  if (search) filter.$or = [{ actorName: search }, { description: search }, { action: search }];

  const range = dayRangeFromStrings(req.query.from, req.query.to);
  if (Object.keys(range).length) filter.createdAt = range;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ]);

  res.json({ data: logs, meta: paginationMeta({ page, limit, total }) });
}

export async function auditActions(req, res) {
  const actions = await AuditLog.distinct('action');
  res.json({ data: actions.sort() });
}
