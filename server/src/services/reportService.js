import Visit from '../models/Visit.js';
import Staff from '../models/Staff.js';
import Setting from '../models/Setting.js';
import { env } from '../config/env.js';
import { addDays, dayKey, isValidDateOnly, parseDateOnly, startOfDay } from '../utils/dates.js';
import { VISIT_POPULATE_FULL } from '../utils/populate.js';

const fullDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: env.timezone,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: env.timezone,
  day: '2-digit',
  month: 'short',
});

export function resolvePeriod(rangeInput, dateInput) {
  const range = ['daily', 'weekly', 'monthly'].includes(rangeInput) ? rangeInput : 'daily';
  const base = isValidDateOnly(dateInput) ? parseDateOnly(dateInput) : new Date();
  const end = addDays(startOfDay(base), 1);
  let start;
  let days;

  if (range === 'weekly') {
    start = addDays(startOfDay(base), -6);
    days = 7;
  } else if (range === 'monthly') {
    start = addDays(startOfDay(base), -29);
    days = 30;
  } else {
    start = startOfDay(base);
    days = 1;
  }

  const label = days === 1
    ? fullDate.format(start)
    : `${shortDate.format(start)} – ${fullDate.format(addDays(end, -1))}`;

  return { range, start, end, days, label, dateKey: dayKey(base) };
}

export async function buildReport({ range, date }) {
  const period = resolvePeriod(range, date);
  const rangeMatch = { checkInAt: { $gte: period.start, $lt: period.end } };

  const [
    totalVisits,
    uniqueVisitorIds,
    completedCount,
    cancelledCount,
    durationAgg,
    insideNowCount,
    pendingCount,
    settings,
    dailyRows,
    departmentRows,
    purposeRows,
    topStaffRows,
    visits,
    currentlyInside,
  ] = await Promise.all([
    Visit.countDocuments(rangeMatch),
    Visit.distinct('visitorId', rangeMatch),
    Visit.countDocuments({ ...rangeMatch, status: 'CHECKED_OUT' }),
    Visit.countDocuments({ ...rangeMatch, status: 'CANCELLED' }),
    Visit.aggregate([
      { $match: { ...rangeMatch, status: 'CHECKED_OUT', duration: { $ne: null } } },
      { $group: { _id: null, avg: { $avg: '$duration' } } },
    ]),
    Visit.countDocuments({ status: 'INSIDE' }),
    Visit.countDocuments({ status: 'INSIDE', staffResponse: 'PENDING' }),
    Setting.getSettings(),
    Visit.aggregate([
      { $match: rangeMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$checkInAt', timezone: env.timezone } },
          visits: { $sum: 1 },
          checkedOut: { $sum: { $cond: [{ $eq: ['$status', 'CHECKED_OUT'] }, 1, 0] } },
        },
      },
    ]),
    Visit.aggregate([
      { $match: rangeMatch },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { _id: 0, name: '$dept.name', count: 1 } },
    ]),
    Visit.aggregate([
      { $match: rangeMatch },
      { $group: { _id: '$purpose', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Visit.aggregate([
      { $match: rangeMatch },
      { $group: { _id: '$staffId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Visit.find(rangeMatch)
      .sort({ checkInAt: -1 })
      .limit(2000)
      .populate(VISIT_POPULATE_FULL)
      .lean(),
    Visit.find({ status: 'INSIDE' })
      .sort({ checkInAt: 1 })
      .limit(100)
      .populate(VISIT_POPULATE_FULL)
      .lean(),
  ]);

  const topStaffDocs = await Staff.find({ _id: { $in: topStaffRows.map((row) => row._id) } })
    .populate('department', 'name')
    .lean();
  const staffMap = new Map(topStaffDocs.map((staff) => [String(staff._id), staff]));
  const topStaff = topStaffRows.map((row, index) => {
    const staff = staffMap.get(String(row._id));
    return {
      rank: index + 1,
      staffId: String(row._id),
      fullName: staff?.fullName || 'Unknown staff member',
      jobTitle: staff?.jobTitle || '',
      department: staff?.department?.name || '—',
      visits: row.count,
    };
  });

  const seriesMap = new Map(dailyRows.map((row) => [row._id, row]));
  const series = [];
  for (let i = 0; i < period.days; i += 1) {
    const day = addDays(period.start, i);
    const key = dayKey(day);
    const row = seriesMap.get(key);
    series.push({ date: key, visits: row?.visits || 0, checkedOut: row?.checkedOut || 0 });
  }

  const peakDay = series.reduce((best, item) => (item.visits > best.visits ? item : best), { date: '', visits: 0 });

  return {
    school: {
      schoolName: settings.schoolName,
      shortName: settings.shortName,
      logoUrl: settings.logoUrl,
      motto: settings.motto,
      address: settings.address,
      phone: settings.phone,
      email: settings.email,
    },
    period: { range: period.range, start: period.start, end: period.end, label: period.label, dateKey: period.dateKey },
    stats: {
      totalVisits,
      uniqueVisitors: uniqueVisitorIds.length,
      completedCount,
      cancelledCount,
      avgDuration: durationAgg[0]?.avg ? Math.round(durationAgg[0].avg) : 0,
      insideNow: insideNowCount,
      pendingAcknowledgements: pendingCount,
      peakDay: peakDay.visits ? peakDay : null,
    },
    series,
    departments: departmentRows,
    purposes: purposeRows,
    topStaff,
    visits,
    currentlyInside,
  };
}
