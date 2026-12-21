# CampusSpace — Phase 3: Final Backend Architecture

> **Runtime:** Firebase Cloud Functions v2 (Node 20, TypeScript `strict: true`) · Firebase Admin SDK v13 · Cloud Firestore · Firebase Authentication (Custom Claims) · Firebase Storage.
> **Region:** `asia-south1` (configurable via `CAMPUS_REGION`, defaults to `asia-south1` or `us-central1`).
> **Note:** No Express server is used — all RPC endpoints are Firebase Cloud Functions v2 `onCall` callables (with automatic Auth ID token verification), paired with one public HTTPS `healthCheck` endpoint and Firestore/Scheduled background triggers.

---

## 1. Modular Backend Directory Structure

```text
CampusSpace/backend/src/
├── index.ts                          # Cloud Functions v2 export barrel (grouped by module)
├── config/
│   ├── constants.ts                  # Timezone, grace period, escalation intervals, limits
│   ├── firebase.ts                   # Lazy singleton Admin SDK initialization (app, db, auth, storage)
│   └── authMessages.ts               # Exact 12 auth messages & error code map (shared contract)
├── middleware/
│   ├── auth.ts                       # requireAuth, requireRole, requireActiveUser, requireSelfOrRole
│   └── rateLimit.ts                  # Lightweight Firestore-backed sliding-window rate limiter
├── shared/
│   ├── errors/
│   │   └── AppError.ts               # Typed AppError + HttpsError / structured envelope mapper
│   ├── types/
│   │   └── models.ts                 # Canonical TypeScript models aligned with frontend/src/types/index.ts
│   ├── utils/
│   │   ├── response.ts               # ok() / fail() envelope helpers
│   │   ├── logger.ts                 # Structured Firebase Functions logger wrapper
│   │   ├── time.ts                   # ISO date, HH:mm overlap math, IST timezone helpers
│   │   └── sanitize.ts               # String normalization, CSV escaping, safe diffs
│   └── validators/
│       └── schemas.ts                # Shared Zod schemas (email, password, date, time, pagination, IDs)
├── modules/
│   ├── auth/                         # auth.validators.ts, auth.service.ts, auth.controller.ts
│   ├── users/                        # users.validators.ts, users.service.ts, users.controller.ts
│   ├── departments/                  # departments.validators.ts, departments.service.ts, departments.controller.ts
│   ├── venues/                       # venues.validators.ts, venues.service.ts, venues.controller.ts
│   ├── equipment/                    # equipment.validators.ts, equipment.service.ts, equipment.controller.ts
│   ├── bookings/                     # bookings.validators.ts, bookings.service.ts, bookings.controller.ts
│   ├── infrastructure/               # infrastructure.validators.ts, infrastructure.service.ts, infrastructure.controller.ts
│   ├── notifications/                # notifications.service.ts, notifications.controller.ts
│   ├── announcements/                # announcements.validators.ts, announcements.service.ts, announcements.controller.ts
│   ├── support/                      # contactInquiries controller/service (public Contact form)
│   ├── analytics/                    # analytics.service.ts, analytics.controller.ts
│   ├── auditLogs/                    # auditLogs.service.ts, auditLogs.controller.ts
│   └── systemSettings/               # systemSettings.validators.ts, systemSettings.service.ts, systemSettings.controller.ts
└── triggers/
    ├── bookingTriggers.ts            # Scheduled completion/expiry + public stats refresh
    ├── announcementTriggers.ts       # Scheduled publishing & fan-out notifications
    ├── infrastructureTriggers.ts     # Critical escalation reminders
    └── analyticsTriggers.ts          # Periodic analytics aggregation & cleanup
```

---

## 2. Architectural Layers & Responsibilities

| Layer | Responsibility | Never Does |
|---|---|---|
| **Controller (`*.controller.ts`)** | Wraps business calls in `handleCallable()`, runs `requireAuth`/`requireRole`, parses input with Zod, invokes service, returns `{ success: true, data, message? }` | Direct complex Firestore math, raw error leaks |
| **Service (`*.service.ts`)** | Implements business rules, Firestore transactions, concurrency locks, audit log writes, notification dispatch | Reads untrusted client `role`, swallows errors silently |
| **Validators (`*.validators.ts` / `schemas.ts`)** | Zod schema validation before any Firestore/Auth write | Database queries |
| **Middleware (`middleware/`)** | Verifies Firebase Auth token, Custom Claims (`role`), Firestore `active` flag, rate limits | Trusts client-supplied role/UID |
| **Triggers (`triggers/`)** | Runs scheduled housekeeping (booking completion, announcement scheduling, analytics aggregation, escalation) | Mutates data without audit/idempotency keys |

---

## 3. Standard Response & Error Contract

Every callable function returns:

```ts
// Success
{ success: true, data: T, message?: string }

// Error (wrapped via HttpsError details OR returned explicitly on non-fatal domain errors)
{ success: false, message: string, code: string }
```

- All validation errors use code `INVALID_INPUT` (or specific `AUTH_*` codes for authentication).
- Internal errors log full context via `firebase-functions/logger` on the server and return a safe generic message (`INTERNAL_ERROR`) to clients — **never stack traces or raw Firebase internals**.

---

## 4. Concurrency & Security Guarantees

1. **Booking Double-Booking Prevention:**
   Every booking mutation (`createBooking`, `rescheduleBooking`, `decideBooking`, `overrideBooking`) runs inside `db.runTransaction()`, reading and updating a deterministic per-venue-date lock document `bookingLocks/{venueId}_{date}`. Because Firestore enforces optimistic concurrency control on every document read in a transaction, concurrent requests for the same venue and date automatically serialize and retry — **making double bookings mathematically impossible**.
2. **Role & Privilege Isolation:**
   - Custom Claims (`{ role: 'student' | 'faculty' | 'admin' | 'superadmin' }`) are assigned **exclusively** server-side.
   - Public self-registration rejects `'admin'` and `'superadmin'` roles (`PERMISSION_DENIED`).
   - Account deactivation sets `active: false` in Firestore, disables the Firebase Auth user, and calls `auth.revokeRefreshTokens(uid)`.
   - `admin` cannot access `superadmin` endpoints (`settings` writes, `permissions` writes, `departments`/`buildings` writes, `createAdminAccount`, `overrideBooking`, `auditLogs`, `backups`).
3. **Immutable Audit Logs:**
   Written exclusively by the backend Admin SDK (`auditLogs.service.ts`); Firestore rules deny all client `create`, `update`, and `delete`.
4. **Ephemeral Auth Messages vs Permanent Notifications:**
   Auth toast messages (the 12 exact strings in `config/authMessages.ts`) are returned directly to the client and **never** written to Firestore `notifications`. Permanent business events (bookings, maintenance, announcements, verification/status changes) are written to `notifications` with idempotency keys.
