const DATE_OPTIONS = { day: '2-digit', month: 'short', year: 'numeric' };
const DATE_TIME_OPTIONS = { ...DATE_OPTIONS, hour: '2-digit', minute: '2-digit', hour12: false };
const TIME_OPTIONS = { hour: '2-digit', minute: '2-digit', hour12: false };
const LONG_DATE_OPTIONS = { weekday: 'long', ...DATE_OPTIONS };

function buildFormatters(locale) {
  return {
    date: new Intl.DateTimeFormat(locale, DATE_OPTIONS),
    dateTime: new Intl.DateTimeFormat(locale, DATE_TIME_OPTIONS),
    time: new Intl.DateTimeFormat(locale, TIME_OPTIONS),
    longDate: new Intl.DateTimeFormat(locale, LONG_DATE_OPTIONS),
  };
}

let activeLocale = 'en-GB';
let formatters = buildFormatters(activeLocale);
let translator = null;

export function configureFormatting({ locale = 'en-GB', t } = {}) {
  if (locale !== activeLocale) {
    activeLocale = locale;
    formatters = buildFormatters(locale);
  }
  if (typeof t === 'function') translator = t;
}

function tr(key, vars, fallback) {
  if (!translator) return fallback;
  const value = translator(key, vars);
  return value === key ? fallback : value;
}

const toDate = (value) => (value ? new Date(value) : null);

export function formatDate(value) {
  const date = toDate(value);
  return date && !Number.isNaN(date.getTime()) ? formatters.date.format(date) : '—';
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date && !Number.isNaN(date.getTime()) ? formatters.dateTime.format(date) : '—';
}

export function formatTime(value) {
  const date = toDate(value);
  return date && !Number.isNaN(date.getTime()) ? formatters.time.format(date) : '—';
}

export function formatLongDate(value = new Date()) {
  const date = toDate(value);
  return date && !Number.isNaN(date.getTime()) ? formatters.longDate.format(date) : '';
}

export function formatDuration(minutes) {
  if (minutes === null || minutes === undefined) return '—';
  const total = Number(minutes);
  if (!Number.isFinite(total) || total < 0) return '—';
  if (total < 60) return tr('common.minutesShort', { count: Math.round(total) }, `${Math.round(total)} min`);
  const hours = Math.floor(total / 60);
  const mins = Math.round(total % 60);
  const hoursPart = tr('common.hoursShort', { count: hours }, `${hours}h`);
  if (!mins) return hoursPart;
  return `${hoursPart} ${tr('common.minutesShort', { count: mins }, `${mins} min`)}`;
}

export function elapsedSince(value) {
  const date = toDate(value);
  if (!date) return '—';
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  return formatDuration(minutes);
}

export function timeAgo(value) {
  const date = toDate(value);
  if (!date) return '';
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return tr('format.justNow', null, 'just now');
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return tr(
      minutes === 1 ? 'format.minuteAgo' : 'format.minutesAgo',
      { count: minutes },
      `${minutes} min ago`
    );
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return tr(hours === 1 ? 'format.hourAgo' : 'format.hoursAgo', { count: hours }, `${hours} hr${hours === 1 ? '' : 's'} ago`);
  }
  const days = Math.round(hours / 24);
  if (days < 7) {
    return tr(days === 1 ? 'format.dayAgo' : 'format.daysAgo', { count: days }, `${days} day${days === 1 ? '' : 's'} ago`);
  }
  return formatDate(date);
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

export function inputDate(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysInput(days, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return inputDate(date);
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return tr('common.greetingMorning', null, 'Good morning');
  if (hour < 17) return tr('common.greetingAfternoon', null, 'Good afternoon');
  return tr('common.greetingEvening', null, 'Good evening');
}

export function firstName(fullName = '') {
  return String(fullName).trim().split(/\s+/)[0] || '';
}
