export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  RECEPTIONIST: 'Receptionist',
  STAFF: 'Staff member',
};

export const ROLE_BADGES = {
  ADMIN: 'bg-navy-50 text-navy-700 ring-1 ring-inset ring-navy-600/20 dark:bg-navy-900/60 dark:text-navy-200 dark:ring-navy-500/30',
  RECEPTIONIST:
    'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-500/30',
  STAFF:
    'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-500/30',
};

export const VISIT_STATUS = {
  INSIDE: {
    label: 'Inside',
    tone: 'emerald',
    className:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  CHECKED_OUT: {
    label: 'Checked out',
    tone: 'slate',
    className:
      'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40',
    dot: 'bg-slate-400',
  },
  CANCELLED: {
    label: 'Cancelled',
    tone: 'rose',
    className:
      'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-500/30',
    dot: 'bg-rose-500',
  },
};

export const STAFF_RESPONSE = {
  PENDING: {
    label: 'Awaiting host',
    className:
      'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30',
  },
  ACKNOWLEDGED: {
    label: 'Host ready',
    className:
      'bg-navy-50 text-navy-700 ring-1 ring-inset ring-navy-600/20 dark:bg-navy-900/60 dark:text-navy-200 dark:ring-navy-500/30',
  },
};

export const ID_TYPES = [
  { value: 'NATIONAL_ID', label: 'National ID' },
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'DRIVER_LICENSE', label: "Driver's licence" },
  { value: 'EMPLOYEE_BADGE', label: 'Employee badge' },
  { value: 'OTHER', label: 'Other document' },
];

export const ID_TYPE_LABELS = Object.fromEntries(ID_TYPES.map((item) => [item.value, item.label]));

export const PURPOSE_OPTIONS = [
  'Official meeting',
  'Parent consultation',
  'Student registration inquiry',
  'Delivery of supplies',
  'Maintenance / repair',
  'Inspection / audit',
  'Academic partnership',
  'Job interview',
  'Internship discussion',
  'Workshop training',
  'Event setup',
  'General enquiry',
];

export const AUDIT_ACTION_META = {
  AUTH_LOGIN: {
    label: 'Login',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30',
  },
  AUTH_LOGIN_FAILED: {
    label: 'Login failed',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30',
  },
  AUTH_LOGIN_BLOCKED: {
    label: 'Login blocked',
    className: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-500/30',
  },
  AUTH_LOGOUT: {
    label: 'Logout',
    className: 'bg-slate-100 text-slate-600 ring-slate-400/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40',
  },
  PASSWORD_CHANGE: {
    label: 'Password change',
    className: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-500/30',
  },
  PASSWORD_RESET_REQUEST: {
    label: 'Reset requested',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30',
  },
  PASSWORD_RESET: {
    label: 'Password reset',
    className: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-500/30',
  },
  USER_CREATE: {
    label: 'User created',
    className: 'bg-navy-50 text-navy-700 ring-navy-600/20 dark:bg-navy-900/60 dark:text-navy-200 dark:ring-navy-500/30',
  },
  USER_UPDATE: {
    label: 'User updated',
    className: 'bg-navy-50 text-navy-700 ring-navy-600/20 dark:bg-navy-900/60 dark:text-navy-200 dark:ring-navy-500/30',
  },
  STAFF_CREATE: {
    label: 'Staff added',
    className: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-500/30',
  },
  STAFF_UPDATE: {
    label: 'Staff updated',
    className: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-500/30',
  },
  DEPARTMENT_CREATE: {
    label: 'Dept. created',
    className: 'bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-950/50 dark:text-teal-300 dark:ring-teal-500/30',
  },
  DEPARTMENT_UPDATE: {
    label: 'Dept. updated',
    className: 'bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-950/50 dark:text-teal-300 dark:ring-teal-500/30',
  },
  DEPARTMENT_DELETE: {
    label: 'Dept. deleted',
    className: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-500/30',
  },
  VISITOR_CREATE: {
    label: 'Visitor registered',
    className: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-500/30',
  },
  VISITOR_UPDATE: {
    label: 'Visitor updated',
    className: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-500/30',
  },
  VISIT_CHECK_IN: {
    label: 'Check-in',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30',
  },
  VISIT_CHECK_OUT: {
    label: 'Check-out',
    className: 'bg-slate-100 text-slate-600 ring-slate-400/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/40',
  },
  VISIT_CANCEL: {
    label: 'Visit cancelled',
    className: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-500/30',
  },
  VISIT_RESPONSE: {
    label: 'Host confirmed',
    className: 'bg-navy-50 text-navy-700 ring-navy-600/20 dark:bg-navy-900/60 dark:text-navy-200 dark:ring-navy-500/30',
  },
  SETTINGS_UPDATE: {
    label: 'Settings',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30',
  },
  REPORT_EXPORT: {
    label: 'Report export',
    className: 'bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-950/50 dark:text-teal-300 dark:ring-teal-500/30',
  },
};

export function translateOption(t, group, value) {
  if (!value) return '';
  const key = `${group}.${value}`;
  const result = t(key);
  return result === key ? value : result;
}

export const homeForRole = (role) => {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'RECEPTIONIST') return '/reception/dashboard';
  return '/staff/dashboard';
};
