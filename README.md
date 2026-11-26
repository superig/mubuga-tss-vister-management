# MUBUGA TSS Visitor Management System

A production-oriented visitor management system for **MUBUGA TSS**, a TVET school in Mubuga, Gakenke, Rwanda. It records visitors, runs front-desk check-in/check-out, notifies host staff in real time, prints QR visitor badges, and produces daily/weekly/monthly reports with PDF and Excel exports — all backed by MongoDB, Express and a React dashboard for three roles.

---

## Highlights

**Administrator**
- Campus dashboard: visitors inside now, today's arrivals/departures, active staff, weekly trend, average visit length, awaiting-host count, 14-day trends, departments, purposes and hourly check-ins.
- User accounts, staff profiles, departments, system settings and a full audit trail.
- Branding controls: upload/replace the school logo (PNG/JPEG, ≤1 MB) used on the sign-in page, sidebar, badge, verification page and PDF exports; set the default language and theme for new users.
- Visitor directory and complete visit records with filters, search and pagination.
- Daily, weekly and monthly reports with PDF and Excel exports.

**Every role**
- Four languages: English, Kinyarwanda, Kiswahili and French — switchable at any time from the header; the choice is remembered per browser.
- Light, dark and system themes with a pre-paint script so there is no flash of the wrong theme; charts and tables adapt automatically.
- Responsive layout for phones (390 px+), tablets and desktops: collapsible sidebar drawer, wrapping toolbars, horizontally scrollable tables and stacked forms/cards.

**Receptionist**
- Register visitors (with optional consented photo and identification reference).
- Search an existing visitor, choose host + department + purpose, check in and issue a badge.
- Block a second check-in while a visitor is already inside.
- Active-visitors board, check-out with automatic duration, duplicate check-out prevention.
- Visitor history and printable badges.

**Staff member**
- Personal dashboard limited to visits addressed to them.
- Real-time arrival notifications (Socket.IO) plus an unread inbox.
- “I am ready” host acknowledgement.
- Personal visit history, profile and password change.

**Security & privacy**
- JWT auth, bcrypt password hashing (cost 12), role-based authorisation on every route.
- Helmet, CORS allow-list, rate limiting on login/reset/public verification, Mongo operator sanitisation, validated input.
- Password hashes, reset-token hashes and identification references never appear in API responses; visitor details are scoped per role; public QR verification masks names and never returns contact details.
- Configurable photo consent and retention guidance in Settings.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 5, Tailwind CSS 3, React Router 6, Axios, Lucide, Recharts, qrcode.react, socket.io-client |
| Backend | Node.js, Express 4 (ESM), Mongoose 8, JWT, bcryptjs, express-validator, Helmet, express-rate-limit, Socket.IO, Multer |
| Database | **MongoDB only** (local server or MongoDB Atlas) |
| Exports | PDFKit (A4 landscape PDF), ExcelJS (multi-sheet XLSX) |
| QR | `qrcode.react` on the badge, rendered client-side |
| UI preferences | Custom i18n dictionaries (en/rw/sw/fr) + class-based dark mode (localStorage, server defaults) |

---

## Quick start

### Prerequisites
- Node.js **18.18+** (tested on Node 24)
- A MongoDB database: local `mongod` service or an Atlas connection string
- npm 9+

### 1. Install dependencies

From the repository root:

```bash
npm install
```

The root `postinstall` script installs both `server/` and `client/` dependencies.

### 2. Configure the API

```bash
cd server
cp .env.example .env      # Windows: copy .env.example .env
```

Edit `server/.env`:

```ini
MONGO_URI=mongodb://127.0.0.1:27017/mubuga_tss_vms
# or: mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mubuga_tss_vms
JWT_SECRET=<paste a long random string>
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The client works without configuration in development thanks to the Vite proxy (`/api`, `/uploads`, `/socket.io` → `http://localhost:5000`). See `client/.env.example` if you need to point it at a remote API.

### 3. Create the first administrator

The database starts empty — there are no demo accounts or sample records. Create the initial administrator:

```bash
npm run create-admin -- --name "Principal" --email admin@school.rw --password "a-long-password"
# or run `npm run create-admin` and answer the prompts
```

Passwords must be at least 12 characters. Re-running the command with the same email updates that administrator non-destructively. Sign in, then create departments, staff profiles, receptionist accounts and staff accounts from the admin dashboard.

### 4. Run the app

From the repository root:

```bash
npm run dev
```

This starts both processes:

| Service | URL |
| --- | --- |
| React client (Vite) | http://localhost:5173 |
| REST API | http://localhost:5000/api |
| API health check | http://localhost:5000/api/health |

You can also run them separately with `npm run dev:server` and `npm run dev:client`.

---

## Environment variables

### `server/.env`

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | Enables stricter production checks |
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/mubuga_tss_vms` | MongoDB local or Atlas URI |
| `JWT_SECRET` | — | Signing secret; rejected if weak in production |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | CORS allow-list (comma-separated for multiple origins) |
| `TIMEZONE` | `Africa/Kigali` | Day boundaries for dashboards/reports |
| `UPLOAD_DIR` | `./uploads` | Visitor photo storage |
| `EXPOSE_RESET_TOKEN` | `true` in development, `false` in production | Development only: returns the reset link in the API response |
| `RESET_TOKEN_TTL_MINUTES` | `60` | Reset token lifetime |

### `client/.env` (optional)

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `/api` via proxy | Absolute API URL when the client is hosted separately |

---

## npm scripts

Run from the repository root:

| Script | What it does |
| --- | --- |
| `npm install` | Installs root tooling and both workspaces |
| `npm run dev` | Runs API (nodemon) and client (Vite) together |
| `npm run dev:server` | API only |
| `npm run dev:client` | Client only |
| `npm run build` | Production build of the React client into `client/dist` |
| `npm start` | Starts the API with plain `node`; in production it also serves `client/dist` |
| `npm run create-admin` | Creates/updates the first administrator non-destructively |
| `npm run smoke-test` | Runs the self-contained API workflow suite against a running API (see [Testing](#testing)) |

---

## Project structure

```
visitor-management-system/
├─ package.json               # root convenience scripts (dev, build, create-admin…)
├─ scripts/dev.mjs            # starts API + client together, no extra deps
├─ README.md
├─ client/
│  ├─ src/
│  │  ├─ components/          # ui primitives, layout, visits, visitors, notification bell
│  │  ├─ context/             # Auth, Socket, Toast, Notifications, Settings
│  │  ├─ i18n/                # LanguageProvider + en/rw/sw/fr dictionaries
│  │  ├─ theme/               # ThemeProvider (light/dark/system)
│  │  ├─ hooks/               # usePagedList, useDebounce, useRealtimeEvent
│  │  ├─ layouts/             # DashboardLayout, AuthLayout
│  │  ├─ pages/               # admin, reception, staff, shared, account, public auth
│  │  ├─ services/api.js      # Axios instance, token handling, 401 events
│  │  ├─ utils/               # cn, formatting, constants
│  │  ├─ App.jsx              # routes + role guards
│  │  └─ main.jsx
│  └─ vite.config.js          # dev proxy for /api, /uploads, /socket.io
└─ server/
   ├─ src/
   │  ├─ config/              # env parsing, MongoDB connection
   │  ├─ models/              # User, Staff, Visitor, Visit, Notification, AuditLog, Department, Setting
   │  ├─ controllers/         # auth, users, staff, departments, visitors, visits, notifications,
   │  │                       # dashboard, reports, settings, uploads, public, audit logs
   │  ├─ routes/              # Express routers + validation + role guards
   │  ├─ middleware/          # auth/roles, validation, error handling, photo upload
   │  ├─ services/            # audit, notifications, reports, exports, staff profiles
   │  ├─ utils/               # dates, pagination, serialisation, visit/badge codes, populate selects
   │  ├─ cli/                 # create-admin.js (first-run administrator)
   │  ├─ socket.js            # JWT Socket.IO handshake, user/role rooms
   │  ├─ app.js               # Helmet, CORS, rate limits, routes, error handler
   │  └─ server.js
   └─ scripts/api-smoke-test.mjs
```

---

## How the main flows work

**Check-in.** Reception searches or registers a visitor, selects host staff (grouped by department), confirms department and purpose, optionally overrides the badge number and submits. The API creates a visit with a reference like `MTSS-20261126-2472`, issues a badge like `B-1126-010`, stamps `checkInAt`, blocks a second `INSIDE` visit for the same visitor (partial unique index), writes an audit entry and notifies the host through Socket.IO if the staff member has a login.

**Host acknowledgement.** The staff dashboard shows visitors waiting on campus. “I am ready” sets `staffResponse: ACKNOWLEDGED` with a timestamp, and reception/admin dashboards refresh live via the `visits:changed` event.

**Check-out.** Reception opens the active-visitors board, confirms departure, and the API stamps `checkOutAt`, computes `duration` in minutes, rejects duplicate check-outs, audits the action and refreshes dashboards. Cancelling a visit is admin-only.

**Badge & QR.** The printable badge shows school identity, visitor name/organisation, host, department, date, check-in time, badge number and the visit reference. The QR encodes only `…/verify/<reference>`. The public verification page confirms the pass is genuine, shows inside/checked-out status and a masked visitor name (e.g. “Eric N.”) — no phone, email or ID data.

**Branding & preferences.** Settings (admin) stores `logoUrl`, `defaultLanguage` and `defaultTheme`. Logos go through `POST /uploads/logo` (admin-only, 1 MB, randomised filename under `uploads/branding`), are served from `/uploads`, and appear in the sidebar, sign-in screen, badge, verification page and PDF header. `GET /public/settings` exposes the logo and defaults so the sign-in/verification pages can render before login. A browser that has already chosen a language/theme keeps that choice; the server default only applies to new visitors.

**Reports.** `/api/reports/overview?range=daily|weekly|monthly&date=YYYY-MM-DD` returns period stats, a per-day series, department/purpose breakdowns, top hosts and visit records. `/api/reports/export?format=pdf|xlsx` streams a generated file and records a `REPORT_EXPORT` audit entry. Both formats are produced server-side.

**Notifications.** Arrival notifications are stored per user and pushed over Socket.IO rooms (`user:<id>`, `role:<ROLE>`). The bell and notification page support unread counts, mark-one-read and mark-all-read.

---

## API overview

All endpoints are under `/api`. Authenticated routes expect `Authorization: Bearer <token>`.

| Group | Representative endpoints | Access |
| --- | --- | --- |
| Health | `GET /health` | Public |
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password` | Public / authenticated |
| Public | `GET /public/settings`, `GET /public/verify/:reference` | Public |
| Dashboards | `GET /dashboard/admin`, `GET /dashboard/staff` | Admin+Receptionist / Staff |
| Visits | `GET /visits`, `GET /visits/active`, `GET /visits/my`, `GET /visits/:id`, `POST /visits/check-in`, `POST /visits/:id/check-out`, `POST /visits/:id/acknowledge`, `POST /visits/:id/cancel`, `GET /visits/:id/badge` | Role-based |
| Visitors | `GET/POST /visitors`, `GET/PATCH /visitors/:id` | Admin (read also Receptionist) |
| Staff | `GET/POST /staff`, `PATCH /staff/:id`, `GET /staff/options`, `GET/PATCH /staff/me` | Admin / front desk / Staff self |
| Departments | `GET /departments`, `POST/PATCH/DELETE /departments/:id` | Front desk read / Admin write |
| Users | `GET/POST /users`, `PATCH /users/:id` | Admin |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` | Any authenticated user |
| Reports | `GET /reports/overview`, `GET /reports/export` | Admin |
| Audit | `GET /audit-logs`, `GET /audit-logs/actions` | Admin |
| Settings | `GET/PATCH /settings` | Read: all staff · Write: Admin |
| Uploads | `POST /uploads/visitor-photo`, `POST /uploads/logo` | Front desk · Admin (branding) |

Responses use `{ data }` for single resources and `{ data, meta: { page, limit, total, pages, hasNext, hasPrev } }` for lists. Validation failures return `422` with `error.details`; authentication failures return `401`; forbidden actions return `403`.

---

## Security & privacy

- **Passwords** hashed with bcrypt cost 12; `password` and reset-token fields use `select: false` and are never serialised. `GET /auth/me` and user listings return only safe fields.
- **Authorisation** is enforced in the backend on every route (`authenticate` + `requireRoles`) *and* mirrored by route guards in React. Staff can only read their own visits; the visit-detail controller checks ownership.
- **Input validation** with express-validator, Mongoose schema constraints, `express-mongo-sanitize`, and output shaping per role. Public verify references must match `MTSS-YYYYMMDD-XXXX`.
- **Transport hardening**: Helmet, explicit CORS allow-list, JSON body limits, login limiter (10 failures / 15 min), forgot/reset limiter (5 / hour), public verification limiter (60 / 15 min).
- **Data minimisation**: only an identification *reference* (no document scans) is stored, optionally, and it is hidden from staff payloads. Reports and badge verification never expose contact details. Photos require explicit consent, and `allowVisitorPhotos` can be disabled in Settings.
- **Retention**: `visitRetentionDays` (30–3650) in Settings documents the school's retention policy; reports/exports are audited. Schedule a periodic purge/archive job according to that policy before production use.
- **Audit trail**: logins, failed logins, resets, visitor registration, check-in/out, host acknowledgement, user/staff/department/settings changes and report exports are recorded with actor, IP and metadata.

---

## Data model

| Collection | Purpose / key indexes |
| --- | --- |
| `users` | Login accounts, role, `staffId` link, `isActive`; unique email |
| `staff` | Staff profiles, department, job title, active flag; indexed by department/name |
| `visitors` | Name, phone, optional email/organisation, optional ID type+reference, photo+consent |
| `visits` | Visitor+staff+department refs, purpose, badge, reference, timestamps, duration, status, staff response; reference unique; **partial unique index** prevents two `INSIDE` visits per visitor |
| `notifications` | Per-user arrival alerts, read state |
| `auditLogs` | Actor, action, description, IP, metadata, timestamp |
| `departments` | Name, description, colour, active flag, staff count |
| `settings` | Singleton: school identity, optional logo URL, default language/theme, contact, badge note, photo policy, retention |

---

## Testing

### Automated API suite

The suite creates its own department, staff profile, receptionist account, visitor and visit, so it only needs an administrator login. Run it against a **disposable database**, never the live one:

```bash
SMOKE_ADMIN_EMAIL=admin@school.rw SMOKE_ADMIN_PASSWORD="your-password" npm run smoke-test
```

PowerShell:

```powershell
$env:SMOKE_ADMIN_EMAIL="admin@school.rw"; $env:SMOKE_ADMIN_PASSWORD="your-password"; npm run smoke-test
```

`SMOKE_BASE_URL` optionally overrides `http://localhost:5000/api`. The suite (Node 18+ `fetch`, no extra dependencies) checks login/RBAC for all three roles, visitor registration, check-in (reference format, badge, notification), duplicate check-in prevention, acknowledgement, badge payload, check-out and duration, history filters, audit entries, report structure, PDF/XLSX exports, settings and logo upload, public verification, and that no password hashes or identification references leak to staff.

### UI flows verified in the running app

- Login redirects per role; sign-out clears the session; invalid/inactive accounts rejected; a clean install shows empty states until data is created.
- Admin dashboard live stats/charts, reports daily/weekly/monthly switching, PDF and XLSX downloads (correct MIME types and sizes), audit log entries appearing after exports, users/staff/departments/settings pages and modals.
- Reception check-in with host + department + purpose, generated reference/badge, host-notified flag, printable badge with SVG QR, active list, check-out confirmation and removal from the active board, history containing the completed visit.
- Staff dashboard scoping, arrival notification, opening a notification into the visit detail, and “I am ready” acknowledgement updating the awaiting count.
- Public QR verification for a genuine pass (masked name) and an invalid reference error state.
- Role guards redirecting a staff user away from `/admin/dashboard`.
- Language menu across English, Kinyarwanda, Kiswahili and French on public and signed-in pages, persisting after reload; theme menu switching light/dark/system with no flash.
- Admin branding: logo upload, static serving, preview and settings persistence; the uploaded logo appears in the sidebar, sign-in header, badge and PDF export. Non-admin logo upload is rejected with 403.
- Responsive audit at 390 px (phone), 820 px (tablet) and 1440 px (desktop): no horizontal page overflow, mobile sidebar drawer opens/closes, tables scroll inside their cards, forms stack.

---

## Running online

Build the client once, then run the API in production mode:

```bash
npm run build
npm run create-admin -- --name "Principal" --email admin@school.rw --password "a-long-password"
npm start
```

In production, Express serves `client/dist` and the SPA fallback on the same origin as `/api`, `/uploads` and Socket.IO — so a single service (VPS, Docker, Render, Railway, etc.) works without CORS or proxy rewrites. Put it behind HTTPS (platform TLS or Nginx/Caddy). If you host the built client separately instead, set `VITE_API_URL` to the API URL at build time and add the site origin to `CLIENT_URL`.

## Production checklist

1. Set `NODE_ENV=production`, a strong `JWT_SECRET`, your Atlas/local `MONGO_URI`, and the real `CLIENT_URL`.
2. Confirm `EXPOSE_RESET_TOKEN` is `false` (the production default). **No email provider is bundled**: connect your SMTP/API mailer in `auth.controller.js` before relying on self-service resets.
3. Create the first administrator with `npm run create-admin`; there are no demo accounts or sample records to remove.
4. Keep `server/uploads` on a persistent volume and back it up with the database; restrict MongoDB network access, enable Atlas IP allow-listing/auth.
5. Decide and document a retention period in Settings, then schedule archival/purge of old visits, audit logs and uploaded photos.
6. Optionally tighten the Content-Security-Policy in `server/src/app.js` to your deployment.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `MongooseServerSelectionError` | MongoDB is not running or `MONGO_URI` is wrong. Start `mongod` or check the Atlas string/IP allow-list. |
| Client shows network errors | Ensure the API is on `:5000`; the Vite proxy handles `/api`. If using an absolute `VITE_API_URL`, CORS `CLIENT_URL` must match the browser origin. |
| `EADDRINUSE` on 5000/5173 | Stop the other process or change `PORT` / Vite `server.port`. |
| No account can sign in | Create the first administrator with `npm run create-admin` (or run it against the same `MONGO_URI` the API uses). |
| Login works but dashboards are empty | Expected on a fresh install: create departments, staff, users and visitors in the UI. |
| Forgot-password shows no link | In development the reset link appears in the UI when `EXPOSE_RESET_TOKEN=true`; in production configure a mailer. |
| Visitor photo upload fails | Use JPEG/PNG/WebP up to 2 MB; ensure `allowVisitorPhotos` is enabled and `server/uploads` is writable. |
| Uploaded logos disappear after redeploy | `server/uploads` is on ephemeral storage; mount a persistent volume. |

---

© 2026 MUBUGA TSS · Visitor Management System
