export const VISITOR_FULL_SELECT =
  'fullName phone email organization photo identificationType identificationReference photoConsent createdAt';

export const VISIT_POPULATE_FULL = [
  { path: 'visitorId', select: VISITOR_FULL_SELECT },
  { path: 'staffId', select: 'fullName email jobTitle isActive' },
  { path: 'department', select: 'name' },
  { path: 'registeredBy', select: 'fullName role' },
];

// Staff only ever see the visitor details they need for their own visits.
export const VISIT_POPULATE_STAFF = [
  { path: 'visitorId', select: 'fullName organization photo phone' },
  { path: 'staffId', select: 'fullName jobTitle' },
  { path: 'department', select: 'name' },
];
