/*
 * Self-contained API workflow test. Creates its own department, staff,
 * receptionist, visitor and visit — run it against a disposable database only.
 *
 * Required: SMOKE_ADMIN_EMAIL, SMOKE_ADMIN_PASSWORD (an administrator login).
 * Optional: SMOKE_BASE_URL (default http://localhost:5000/api).
 */
const BASE = (process.env.SMOKE_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const ORIGIN = new URL(BASE).origin;
const ADMIN_EMAIL = process.env.SMOKE_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.SMOKE_ADMIN_PASSWORD;

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, extra = '') {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`FAIL  ${name} ${extra}`);
  }
}

async function call(path, { method = 'GET', body, token, raw = false } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = res.headers.get('content-type') || '';
  if (raw) {
    return { status: res.status, contentType, buffer: Buffer.from(await res.arrayBuffer()), headers: res.headers };
  }
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json, contentType, headers: res.headers };
}

async function upload(path, { token, field, filename, type, buffer }) {
  const form = new FormData();
  form.append(field, new Blob([buffer], { type }), filename);
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json, contentType: res.headers.get('content-type') || '' };
}

function pngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64'
  );
}

function corruptPngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=',
    'base64'
  );
}

async function main() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Set SMOKE_ADMIN_EMAIL and SMOKE_ADMIN_PASSWORD to an administrator account first.');
    process.exit(2);
  }

  const stamp = Date.now().toString(36);
  const deptName = `Smoke QA ${stamp}`;
  const staffEmail = `smoke.staff.${stamp}@example.com`;
  const receptionEmail = `smoke.reception.${stamp}@example.com`;
  const staffPassword = 'Smoke#Staff2026';
  const receptionPassword = 'Smoke#Reception2026';
  const visitorName = `Smoke Test Visitor ${stamp}`;

  const health = await call('/health');
  check('health endpoint', health.status === 200 && health.json.status === 'ok');

  const adminLogin = await call('/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  check('admin login', adminLogin.status === 200 && Boolean(adminLogin.json?.data?.token), JSON.stringify(adminLogin.json));
  const admin = adminLogin.json?.data?.token;
  if (!admin) throw new Error('Cannot continue without an administrator token.');

  const badLogin = await call('/auth/login', { method: 'POST', body: { email: ADMIN_EMAIL, password: 'definitely-wrong' } });
  check('bad login rejected', badLogin.status === 401);

  const me = await call('/auth/me', { token: admin });
  check('auth/me', me.status === 200 && me.json.data.user.role === 'ADMIN');

  const dept = await call('/departments', { method: 'POST', token: admin, body: { name: deptName, description: 'Temporary QA department' } });
  check('create department', dept.status === 201 && Boolean(dept.json?.data?._id), JSON.stringify(dept.json).slice(0, 300));
  const departmentId = dept.json?.data?._id;

  const staff = await call('/staff', {
    method: 'POST',
    token: admin,
    body: {
      fullName: `Smoke Host ${stamp}`,
      email: staffEmail,
      phone: '+250 788 123 456',
      department: departmentId,
      jobTitle: 'QA Host',
      createAccount: true,
      accountPassword: staffPassword,
    },
  });
  check('create staff with login', staff.status === 201 && Boolean(staff.json?.data?._id), JSON.stringify(staff.json).slice(0, 300));
  const staffId = staff.json?.data?._id;

  const receptionUser = await call('/users', {
    method: 'POST',
    token: admin,
    body: { fullName: `Smoke Reception ${stamp}`, email: receptionEmail, password: receptionPassword, role: 'RECEPTIONIST' },
  });
  check(
    'create receptionist account',
    receptionUser.status === 201 && Boolean(receptionUser.json?.data?.id || receptionUser.json?.data?._id),
    JSON.stringify(receptionUser.json).slice(0, 300)
  );

  const staffLogin = await call('/auth/login', { method: 'POST', body: { email: staffEmail, password: staffPassword } });
  check('staff login', staffLogin.status === 200, JSON.stringify(staffLogin.json));
  const staffToken = staffLogin.json?.data?.token;

  const receptionLogin = await call('/auth/login', { method: 'POST', body: { email: receptionEmail, password: receptionPassword } });
  check('reception login', receptionLogin.status === 200, JSON.stringify(receptionLogin.json));
  const reception = receptionLogin.json?.data?.token;
  check('login response hides password', !JSON.stringify(receptionLogin.json).toLowerCase().includes('password'));

  const staffMe = await call('/staff/me', { token: staffToken });
  check('staff profile', staffMe.status === 200 && staffMe.json.data.department?.name === deptName);

  const forbidden = await call('/users', { token: reception });
  check('reception blocked from user management', forbidden.status === 403);

  const staffForbidden = await call('/visits', { token: staffToken });
  check('staff blocked from all-visits list', staffForbidden.status === 403);

  const options = await call('/staff/options', { token: reception });
  check(
    'staff options include smoke host',
    options.status === 200 && options.json.data.some((s) => s.id === staffId || s._id === staffId)
  );

  const photoUpload = await upload('/uploads/visitor-photo', {
    token: reception,
    field: 'photo',
    filename: 'visitor.png',
    type: 'image/png',
    buffer: pngBuffer(),
  });
  check('upload visitor photo', photoUpload.status === 201 && Boolean(photoUpload.json?.data?.photo), JSON.stringify(photoUpload.json));
  const photoPath = photoUpload.json?.data?.photo;
  if (photoPath) {
    const photoFile = await fetch(`${ORIGIN}${photoPath}`);
    check('serve visitor photo', photoFile.status === 200 && (photoFile.headers.get('content-type') || '').includes('image/png'));
  }

  const phone = `+250 78${String(Date.now()).slice(-7)}`;
  const newVisitor = await call('/visitors', {
    method: 'POST',
    token: reception,
    body: {
      fullName: visitorName,
      phone,
      organization: 'QA Inspections Ltd',
      identificationType: 'NATIONAL_ID',
      identificationReference: '1199000000000009',
      photo: photoPath || '',
      photoConsent: true,
    },
  });
  check('create visitor', newVisitor.status === 201 && Boolean(newVisitor.json?.data?._id), JSON.stringify(newVisitor.json).slice(0, 300));
  const visitorId = newVisitor.json?.data?._id;

  const visitors = await call('/visitors?search=Smoke%20Test', { token: reception });
  check('visitor search works', visitors.status === 200 && visitors.json.data.some((v) => v._id === visitorId));

  const checkIn = await call('/visits/check-in', {
    method: 'POST',
    token: reception,
    body: { visitorId, staffId, purpose: 'Automated QA smoke visit', badgeNumber: '' },
  });
  check('check-in visitor', checkIn.status === 201 && checkIn.json.data.status === 'INSIDE', JSON.stringify(checkIn.json).slice(0, 400));
  const visitId = checkIn.json?.data?._id;
  check('check-in generated reference', /^MTSS-\d{8}-[A-Z0-9]{4}$/.test(checkIn.json?.data?.visitReference || ''));
  check('check-in generated badge', Boolean(checkIn.json?.data?.badgeNumber));
  check('staff notified', checkIn.json?.meta?.staffNotified === true);

  const duplicate = await call('/visits/check-in', {
    method: 'POST',
    token: reception,
    body: { visitorId, staffId, purpose: 'Duplicate attempt' },
  });
  check('duplicate active check-in blocked', duplicate.status === 409, `status=${duplicate.status} ${JSON.stringify(duplicate.json)}`);

  const active = await call('/visits/active?search=Smoke%20Test', { token: reception });
  check('active visitor list', active.status === 200 && active.json.data.some((v) => v._id === visitId));

  const unread = await call('/notifications/unread-count', { token: staffToken });
  check('staff unread notifications', unread.status === 200 && unread.json.data.unreadCount > 0, JSON.stringify(unread.json));

  const inbox = await call('/notifications?unreadOnly=true', { token: staffToken });
  const arrival = inbox.json?.data?.find((n) => String(n.visitId?._id) === visitId);
  check('arrival notification created', Boolean(arrival), JSON.stringify(inbox.json).slice(0, 400));

  const myVisits = await call('/visits/my', { token: staffToken });
  check('staff sees own visits', myVisits.status === 200 && myVisits.json.data.some((v) => v._id === visitId));
  check('staff payload hides ID reference', !JSON.stringify(myVisits.json).includes('identificationReference'));

  const ack = await call(`/visits/${visitId}/acknowledge`, { method: 'POST', token: staffToken });
  check('acknowledge visit', ack.status === 200 && ack.json.data.staffResponse === 'ACKNOWLEDGED', JSON.stringify(ack.json).slice(0, 300));

  const corruptLogo = await upload('/uploads/logo', {
    token: admin,
    field: 'logo',
    filename: 'corrupt.png',
    type: 'image/png',
    buffer: corruptPngBuffer(),
  });
  check('corrupt logo rejected', corruptLogo.status === 400, JSON.stringify(corruptLogo.json));

  const logoUpload = await upload('/uploads/logo', {
    token: admin,
    field: 'logo',
    filename: 'logo.png',
    type: 'image/png',
    buffer: pngBuffer(),
  });
  check('upload branding logo', logoUpload.status === 201 && Boolean(logoUpload.json?.data?.logoUrl), JSON.stringify(logoUpload.json));
  const logoUrl = logoUpload.json?.data?.logoUrl;
  if (logoUrl) {
    const logoFile = await fetch(`${ORIGIN}${logoUrl}`);
    check('serve branding logo', logoFile.status === 200 && (logoFile.headers.get('content-type') || '').includes('image/png'));
  }

  const logoForbidden = await upload('/uploads/logo', {
    token: reception,
    field: 'logo',
    filename: 'logo.png',
    type: 'image/png',
    buffer: pngBuffer(),
  });
  check('reception blocked from logo upload', logoForbidden.status === 403);

  const settings = await call('/settings', { token: admin });
  check('settings read', settings.status === 200 && settings.json.data.schoolName);

  const updateSettings = await call('/settings', { method: 'PATCH', token: admin, body: { logoUrl } });
  check('settings update branding', updateSettings.status === 200 && updateSettings.json.data.logoUrl === logoUrl);

  const publicSettings = await call('/public/settings');
  check('public settings include branding', publicSettings.status === 200 && publicSettings.json.data.logoUrl === logoUrl, JSON.stringify(publicSettings.json).slice(0, 300));

  const badge = await call(`/visits/${visitId}/badge`, { token: reception });
  check('badge payload', badge.status === 200 && badge.json.data.visit.visitReference && badge.json.data.school.schoolName);
  check('badge carries logo', badge.status === 200 && badge.json.data.school.logoUrl === logoUrl);

  const checkout = await call(`/visits/${visitId}/check-out`, { method: 'POST', token: reception });
  check(
    'check-out visitor',
    checkout.status === 200 && checkout.json.data.status === 'CHECKED_OUT' && Number.isFinite(checkout.json.data.duration),
    JSON.stringify(checkout.json).slice(0, 300)
  );

  const checkoutAgain = await call(`/visits/${visitId}/check-out`, { method: 'POST', token: reception });
  check('duplicate check-out blocked', checkoutAgain.status === 409);

  const history = await call('/visits?status=CHECKED_OUT&limit=5', { token: reception });
  check('visit history filter', history.status === 200 && history.json.data.some((v) => v._id === visitId) && Boolean(history.json.meta));

  const audit = await call('/audit-logs?limit=5', { token: admin });
  check('audit logs', audit.status === 200 && audit.json.data.length > 0);
  const auditCheckIn = await call('/audit-logs?action=VISIT_CHECK_IN', { token: admin });
  check('audit records check-in', auditCheckIn.status === 200 && auditCheckIn.json.data.length > 0);

  const dashboard = await call('/dashboard/admin', { token: admin });
  check('admin dashboard stats', dashboard.status === 200 && dashboard.json.data.stats.totalVisitors > 0, JSON.stringify(dashboard.json).slice(0, 300));
  check('dashboard trends 14 days', dashboard.json?.data?.trends?.length === 14);
  check('dashboard hourly 24 buckets', dashboard.json?.data?.hourly?.length === 24);

  const receptionDash = await call('/dashboard/admin', { token: reception });
  check('reception can load dashboard', receptionDash.status === 200);

  const report = await call('/reports/overview?range=weekly', { token: admin });
  check('weekly report overview', report.status === 200 && report.json.data.stats.totalVisits > 0, JSON.stringify(report.json).slice(0, 300));
  check('report series 7 days', report.json?.data?.series?.length === 7);
  check('report top staff', report.json?.data?.topStaff?.length > 0);

  const pdf = await call('/reports/export?range=weekly&format=pdf', { token: admin, raw: true });
  check('PDF export', pdf.status === 200 && pdf.contentType.includes('pdf') && pdf.buffer.length > 2000, `${pdf.status} ${pdf.contentType} ${pdf.buffer.length}`);

  const xlsx = await call('/reports/export?range=monthly&format=xlsx', { token: admin, raw: true });
  check('Excel export', xlsx.status === 200 && xlsx.contentType.includes('spreadsheet') && xlsx.buffer.length > 5000, `${xlsx.status} ${xlsx.contentType} ${xlsx.buffer.length}`);

  const verify = await call(`/public/verify/${checkout.json.data.visitReference}`);
  check('public badge verification', verify.status === 200 && verify.json.data.status === 'CHECKED_OUT');
  check(
    'public verification masks personal data',
    verify.status === 200 &&
      verify.json.data.visitorName !== visitorName &&
      !('phone' in verify.json.data) &&
      !('email' in verify.json.data) &&
      !('identificationReference' in verify.json.data)
  );

  const forgot = await call('/auth/forgot-password', { method: 'POST', body: { email: receptionEmail } });
  check('forgot password responds', forgot.status === 200);
  if (forgot.json?.data?.resetToken) {
    const reset = await call('/auth/reset-password', {
      method: 'POST',
      body: { token: forgot.json.data.resetToken, password: receptionPassword },
    });
    check('reset password', reset.status === 200);
    const relogin = await call('/auth/login', { method: 'POST', body: { email: receptionEmail, password: receptionPassword } });
    check('reception login after reset', relogin.status === 200);
  } else {
    check('reset token not exposed outside development', forgot.status === 200 && !('resetToken' in forgot.json.data));
  }

  const users = await call('/users?limit=5', { token: admin });
  check('users list', users.status === 200 && users.json.data.length > 0);
  check(
    'users list hides hashes',
    !JSON.stringify(users.json).includes('$2a$') &&
      !JSON.stringify(users.json).includes('$2b$') &&
      !JSON.stringify(users.json).includes('resetTokenHash')
  );

  const staffList = await call('/staff?limit=5', { token: admin });
  check('staff list', staffList.status === 200 && staffList.json.data.length > 0);

  const depts = await call('/departments', { token: admin });
  check('departments list', depts.status === 200 && depts.json.data.some((d) => d._id === departmentId));

  console.log('\n──────────────────────────────');
  console.log(`Passed: ${passed}   Failed: ${failed}`);
  if (failures.length) console.log('Failures:', failures.join(' | '));
  console.log('──────────────────────────────');
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error('Test run crashed:', error);
  process.exit(1);
});
