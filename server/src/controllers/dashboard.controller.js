import Visit from '../models/Visit.js';
import Visitor from '../models/Visitor.js';
import Staff from '../models/Staff.js';
import { env } from '../config/env.js';
import { addDays, startOfDay, trendDays } from '../utils/dates.js';
import { VISIT_POPULATE_FULL, VISIT_POPULATE_STAFF } from '../utils/populate.js';
import { getStaffProfileForUser } from '../services/staffService.js';

export async function adminDashboard(req, res) {
  const tz = env.timezone;
  const todayStart = startOfDay(new Date(), tz);
  const tomorrow = addDays(todayStart, 1);
  const trend = trendDays(14, tz);
  const last30 = addDays(todayStart, -29);

  const [
    totalVisitors,
    insideNow,
    todayIn,
    todayOut,
    totalStaff,
    activeStaff,
    pendingAcknowledgements,
    avgDurationAgg,
    recent,
    trendRows,
    departmentRows,
    purposeRows,
    hourlyRows,
  ] = await Promise.all([
    Visitor.countDocuments(),
    Visit.countDocuments({ status: 'INSIDE' }),
    Visit.countDocuments({ checkInAt: { $gte: todayStart, $lt: tomorrow } }),
    Visit.countDocuments({ checkOutAt: { $gte: todayStart, $lt: tomorrow }, status: 'CHECKED_OUT' }),
    Staff.countDocuments(),
    Staff.countDocuments({ isActive: true }),
    Visit.countDocuments({ status: 'INSIDE', staffResponse: 'PENDING' }),
    Visit.aggregate([
      { $match: { checkOutAt: { $gte: todayStart, $lt: tomorrow }, status: 'CHECKED_OUT', duration: { $ne: null } } },
      { $group: { _id: null, avg: { $avg: '$duration' } } },
    ]),
    Visit.find().sort({ checkInAt: -1 }).limit(6).populate(VISIT_POPULATE_FULL).lean(),
    Visit.aggregate([
      { $match: { checkInAt: { $gte: trend[0].start, $lt: tomorrow } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$checkInAt', timezone: tz } },
          visits: { $sum: 1 },
        },
      },
    ]),
    Visit.aggregate([
      { $match: { checkInAt: { $gte: last30, $lt: tomorrow } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { _id: 0, name: '$dept.name', count: 1 } },
    ]),
    Visit.aggregate([
      { $match: { checkInAt: { $gte: last30, $lt: tomorrow } } },
      { $group: { _id: '$purpose', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Visit.aggregate([
      { $match: { checkInAt: { $gte: todayStart, $lt: tomorrow } } },
      { $group: { _id: { $hour: { date: '$checkInAt', timezone: tz } }, count: { $sum: 1 } } },
    ]),
  ]);

  const trendMap = new Map(trendRows.map((row) => [row._id, row.visits]));
  const trends = trend.map((day) => ({ date: day.date, visits: trendMap.get(day.date) || 0 }));

  const last7 = trends.slice(-7).reduce((sum, item) => sum + item.visits, 0);
  const previous7 = trends.slice(0, 7).reduce((sum, item) => sum + item.visits, 0);
  const weeklyChange = previous7 === 0 ? (last7 > 0 ? 100 : 0) : Math.round(((last7 - previous7) / previous7) * 100);

  const hourlyMap = new Map(hourlyRows.map((row) => [row._id, row.count]));
  const hourly = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: `${String(hour).padStart(2, '0')}:00`,
    visits: hourlyMap.get(hour) || 0,
  }));

  res.json({
    data: {
      stats: {
        totalVisitors,
        insideNow,
        todayIn,
        todayOut,
        totalStaff,
        activeStaff,
        pendingAcknowledgements,
        avgDurationToday: avgDurationAgg[0]?.avg ? Math.round(avgDurationAgg[0].avg) : 0,
        weekVisits: last7,
        weeklyChange,
      },
      trends,
      departments: departmentRows,
      purposes: purposeRows,
      hourly,
      recent,
    },
  });
}

export async function staffDashboard(req, res) {
  const staff = await getStaffProfileForUser(req.user);
  if (!staff) {
    return res.json({
      data: {
        staff: null,
        stats: { todayVisitors: 0, insideNow: 0, awaitingConfirmation: 0, totalVisits: 0, weekVisits: 0 },
        activeVisits: [],
        todayVisits: [],
        recentVisits: [],
        trend: [],
      },
    });
  }

  const tz = env.timezone;
  const todayStart = startOfDay(new Date(), tz);
  const tomorrow = addDays(todayStart, 1);
  const trend = trendDays(7, tz);
  const base = { staffId: staff._id };

  const [todayVisitors, insideNow, awaitingConfirmation, totalVisits, activeVisits, todayVisits, recentVisits, trendRows] =
    await Promise.all([
      Visit.countDocuments({ ...base, checkInAt: { $gte: todayStart, $lt: tomorrow } }),
      Visit.countDocuments({ ...base, status: 'INSIDE' }),
      Visit.countDocuments({ ...base, status: 'INSIDE', staffResponse: 'PENDING' }),
      Visit.countDocuments(base),
      Visit.find({ ...base, status: 'INSIDE' }).sort({ checkInAt: 1 }).populate(VISIT_POPULATE_STAFF),
      Visit.find({ ...base, checkInAt: { $gte: todayStart, $lt: tomorrow } }).sort({ checkInAt: -1 }).limit(10).populate(VISIT_POPULATE_STAFF),
      Visit.find({ ...base, status: 'CHECKED_OUT' }).sort({ checkOutAt: -1 }).limit(5).populate(VISIT_POPULATE_STAFF),
      Visit.aggregate([
        { $match: { ...base, checkInAt: { $gte: trend[0].start, $lt: tomorrow } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$checkInAt', timezone: tz } },
            visits: { $sum: 1 },
          },
        },
      ]),
    ]);

  const trendMap = new Map(trendRows.map((row) => [row._id, row.visits]));
  const series = trend.map((day) => ({ date: day.date, visits: trendMap.get(day.date) || 0 }));

  res.json({
    data: {
      staff,
      stats: {
        todayVisitors,
        insideNow,
        awaitingConfirmation,
        totalVisits,
        weekVisits: series.reduce((sum, item) => sum + item.visits, 0),
      },
      activeVisits,
      todayVisits,
      recentVisits,
      trend: series,
    },
  });
}
