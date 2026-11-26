import { env } from '../config/env.js';

function dateParts(date, tz = env.timezone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = {};
  for (const { type, value } of formatter.formatToParts(date)) {
    parts[type] = value;
  }
  return parts;
}

function tzOffsetMs(date, tz) {
  const p = dateParts(date, tz);
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** UTC instant representing 00:00 of the calendar day containing `date`, in `tz`. */
export function startOfDay(date = new Date(), tz = env.timezone) {
  const p = dateParts(date, tz);
  const utcMidnight = Date.UTC(+p.year, +p.month - 1, +p.day);
  const offset = tzOffsetMs(new Date(utcMidnight), tz);
  return new Date(utcMidnight - offset);
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function dayKey(date, tz = env.timezone) {
  const p = dateParts(date, tz);
  return `${p.year}-${p.month}-${p.day}`;
}

export function parseDateOnly(value) {
  // Midday UTC avoids the calendar date shifting for any real timezone.
  return new Date(`${value}T12:00:00.000Z`);
}

export function isValidDateOnly(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T12:00:00Z`).getTime());
}

/** Build a Mongo date filter from YYYY-MM-DD strings (inclusive `to` day). */
export function dayRangeFromStrings(from, to, tz = env.timezone) {
  const range = {};
  if (from && isValidDateOnly(from)) range.$gte = startOfDay(parseDateOnly(from), tz);
  if (to && isValidDateOnly(to)) range.$lt = addDays(startOfDay(parseDateOnly(to), tz), 1);
  return range;
}

/** Ordered list of the last `count` days (oldest first) for trend charts. */
export function trendDays(count, tz = env.timezone, endDate = new Date()) {
  const endDay = startOfDay(endDate, tz);
  const days = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const start = addDays(endDay, -i);
    days.push({ date: dayKey(start, tz), start, end: addDays(start, 1) });
  }
  return days;
}

export function durationMinutes(checkInAt, checkOutAt) {
  if (!checkInAt || !checkOutAt) return null;
  const diff = new Date(checkOutAt).getTime() - new Date(checkInAt).getTime();
  if (!Number.isFinite(diff) || diff < 0) return 0;
  return Math.max(1, Math.round(diff / 60000));
}
