# CampusSpace — Phase 2: Complete Frontend Feature-to-Backend Integration Mapping

> **Status:** Complete mapping derived directly from actual source inspection. **Zero frontend files have been modified.**
> **Backend Runtime:** Firebase Authentication · Cloud Firestore · Firebase Storage · Firebase Cloud Functions v2 (TypeScript / Node 20) · Firebase Admin SDK.
> **Standard API Response Envelope:**
> - Success: `{ success: true, data: <T>, message?: string }`
> - Error: `{ success: false, message: string, code: string }` (never exposes raw Firebase errors or stack traces)

---

## 1. Exact Authentication Messages, Loading States & Error Mapping

All authentication feedback messages are **temporary UI toast notifications** (never stored in Firestore `notifications`).

### 1.1 Exact User-Facing Messages (Verbatim)

| Trigger / User Action | Exact Website Message | Toast Type | Storage |
|---|---|---|---|
| Successful login | `✅ Login successful! Welcome back.` | `success` | Ephemeral toast only |
| Wrong password | `❌ Incorrect password. Please try again.` | `error` | Ephemeral toast only |
| User not found | `❌ No account found with this email.` | `error` | Ephemeral toast only |
| Empty email | `⚠️ Please enter your email address.` | `warning` | Ephemeral toast only |
| Empty password | `⚠️ Please enter your password.` | `warning` | Ephemeral toast only |
| Invalid email | `⚠️ Please enter a valid email address.` | `warning` | Ephemeral toast only |
| Registration successful | `✅ Account created successfully!` | `success` | Ephemeral toast only |
| Email already registered | `❌ This email is already registered.` | `error` | Ephemeral toast only |
| Password too short (< 8 chars) | `⚠️ Password must contain at least 8 characters.` | `warning` | Ephemeral toast only |
| Password mismatch | `❌ Passwords do not match.` | `error` | Ephemeral toast only |
| Logout successful | `✅ You have logged out successfully.` | `success` | Ephemeral toast only |
| Session expired | `⚠️ Your session has expired. Please log in again.` | `warning` | Ephemeral toast only |

### 1.2 Loading Messages

| Operation | Exact Loading Message |
|---|---|
| Sign in | `Signing in...` |
| Registration | `Creating your account...` |
| Logout | `Logging out...` |

### 1.3 Firebase Auth Error Code → Centralized Message Mapping

| Firebase Error Code / Condition | Mapped Exact Message / Fallback | Error Code |
|---|---|---|
| Empty email (pre-flight) | `⚠️ Please enter your email address.` | `AUTH_EMPTY_EMAIL` |
| Invalid email regex (pre-flight) or `auth/invalid-email` | `⚠️ Please enter a valid email address.` | `AUTH_INVALID_EMAIL` |
| Empty password (pre-flight) | `⚠️ Please enter your password.` | `AUTH_EMPTY_PASSWORD` |
| `password.length < 8` (pre-flight) or `auth/weak-password` | `⚠️ Password must contain at least 8 characters.` | `AUTH_WEAK_PASSWORD` |
| `password !== confirmPassword` (pre-flight) | `❌ Passwords do not match.` | `AUTH_PASSWORD_MISMATCH` |
| `auth/wrong-password` or `auth/invalid-credential` (existing user) | `❌ Incorrect password. Please try again.` | `AUTH_WRONG_PASSWORD` |
| `auth/user-not-found` | `❌ No account found with this email.` | `AUTH_USER_NOT_FOUND` |
| `auth/email-already-in-use` | `❌ This email is already registered.` | `AUTH_EMAIL_IN_USE` |
| `auth/id-token-expired` / `auth/user-token-expired` / expired session check | `⚠️ Your session has expired. Please log in again.` | `AUTH_SESSION_EXPIRED` |
| `auth/user-disabled` | `❌ Your account has been deactivated. Please contact the administrator.` | `AUTH_USER_DISABLED` |
| `auth/too-many-requests` | `⚠️ Too many attempts. Please wait a moment and try again.` | `AUTH_RATE_LIMITED` |
| `auth/network-request-failed` | `❌ Network error. Please check your connection and try again.` | `AUTH_NETWORK_ERROR` |
| Any unexpected auth error | `❌ Authentication failed. Please try again.` | `AUTH_UNKNOWN_ERROR` |

> **Pre-flight Rules:**
> 1. Empty email, invalid email format, empty password, password `< 8` chars, and password mismatch are validated **before** calling Firebase Auth.
> 2. Submit buttons disable during in-flight requests to prevent duplicate submissions.
> 3. `auth/invalid-credential` on newer Firebase Auth projects (email enumeration protection) can map to `❌ Incorrect password. Please try again.` when email enumeration protection is enabled, or be disambiguated via project config; never expose raw Firebase error strings.
> 4. Session expiration is monitored via `onIdTokenChanged` + token claim check / callable `validateSession` returning `AUTH_SESSION_EXPIRED`.

---

## 2. Public Pages (`pages/public/`)

| # | Frontend Component | User Action | Required Backend Function | Firestore Collection / Storage | Required Fields | Role Permissions | Expected Response | Notifications | Validation & Error Handling |
|---|---|---|---|---|---|---|---|---|---|
| P1 | `HomePage.tsx` | View live platform metrics (venues, departments, bookings counts) | `analytics.getPublicSummary` (HTTPS callable/GET) or read cached `systemStats/public` doc | `systemStats/public` (aggregated by triggers) | `totalVenues`, `totalDepartments`, `totalBookings`, `availableVenues`, `updatedAt` | Public (unauthenticated) | `{ success: true, data: PublicSummary }` | None | Graceful fallback zeros/skeleton; never exposes PII or private bookings |
| P2 | `HomePage.tsx` | View top 3 featured venues | Firestore query `venues` (`limit(3)`, ordered by name/featured) or `venues.listPublic` | `venues` | `id`, `code`, `name`, `category`, `building`, `floor`, `capacity`, `status`, `imageUrl` | Public | `Venue[]` (3 items) | None | Hide internal maintenance secrets; handle empty state |
| P3 | `VenuesPage.tsx` | Search, filter by category/status/minCapacity | `venues.listPublic` (or Firestore read with rules) | `venues` | Query params: `search`, `category`, `status`, `minCapacity` | Public | `Venue[]` | None | Validate `minCapacity >= 0`; safe client/server text filtering |
| P4 | `VenuesPage.tsx` | Check slot conflict for `checkDate`, `checkStart`, `checkEnd` | `bookings.checkAvailability` (callable) | `bookings` (read `Approved` slots only) | `venueId?`, `date`, `startTime`, `endTime` | Public (returns conflict boolean + masked slot label only, no requester PII) | `{ success: true, data: { conflicts: SlotConflict[] } }` | None | Validate `date` ISO format, `startTime < endTime`; `INVALID_INPUT` |
| P5 | `VenueDetailsPage.tsx` | View venue details, facilities, equipment, rules & calendar | `venues.getById` + `bookings.getVenuePublicSchedule` | `venues`, `bookings` | `venueId` | Public | `{ venue, events: PublicCalendarEvent[] }` | None | `NOT_FOUND` if venue missing; exclude `Cancelled`/`Rejected`; strip requester email/notes |
| P6 | `ContactPage.tsx` | Submit Contact Administration inquiry form | `support.submitContactInquiry` (callable) | `contactInquiries` | `name`, `email`, `subject`, `message`, `createdAt`, `status: 'New'` | Public | `{ success: true, data: { id } }` | Toast confirmation; Firestore `notifications` to `admin`/`superadmin` | Validate non-empty fields, email regex, message length <= 2000; rate limit per IP/email |
| P7 | `AboutPage.tsx`, `FeaturesPage.tsx` | View static informational content | None (static) | — | — | Public | Static JSX | None | None |

---

## 3. Authentication & Error Pages (`pages/auth/` & `AuthContext.tsx`)

| # | Frontend Component | User Action | Required Backend Function | Firestore Collection / Storage | Required Fields | Role Permissions | Expected Response | Notifications | Validation & Error Handling |
|---|---|---|---|---|---|---|---|---|---|
| A1 | `LoginPage.tsx` | Login with Student / Faculty / Admin / Super Admin credentials (`rememberMe`) | Firebase Auth `signInWithEmailAndPassword` + `auth.resolveLoginIdentifier` (if identifier provided without email) + `auth.validateSession` | `users` | `email` (or `identifier` + `role`), `password`, `rememberMe` | Public → Authenticated | `{ success: true, data: { user: UserAccount, customClaims } }` | Toast: `✅ Login successful! Welcome back.`; Loading: `Signing in...` | Exact messages for empty email, invalid email, empty password, wrong password, user not found, deactivated user, role mismatch, network error. Uses `browserLocalPersistence` if `rememberMe`, else `browserSessionPersistence`. Updates `lastLoginAt`. |
| A2 | *(Missing UI — Phase 14)* Registration | Register new user account (`student` or `faculty` only — self-assignment to `admin`/`superadmin` blocked server-side) | `auth.registerUser` (callable) or Firebase Auth `createUserWithEmailAndPassword` + `auth.completeRegistration` trigger/callable | `users`, `auditLogs` | `fullName`, `email`, `password`, `confirmPassword`, `role` (`student`\|`faculty`), `identifier`, `department`, `phone?` | Public (self-register restricted to `student`/`faculty`) | `{ success: true, data: { user } }` | Toast: `✅ Account created successfully!`; Loading: `Creating your account...`; Trigger email verification link; Firestore `notifications` to `admin` (new pending user) | Validate empty email, invalid email, empty password, password `< 8` chars, mismatch, email already registered. Reject any attempt to pass `role: 'admin' \| 'superadmin'` (`PERMISSION_DENIED`). Set Custom Claims server-side. |
| A3 | `ForgotPasswordPage.tsx` | Request password reset link (`identifier` + `email`) | Firebase Auth `sendPasswordResetEmail` (optionally verify `identifier` matches email via `auth.requestPasswordReset`) | `users` (read check server-side) | `email`, `identifier?` | Public | `{ success: true, message }` | Toast success (ephemeral) | Validate empty email & valid email format; never expose whether arbitrary accounts exist beyond specified `user-not-found` UX policy; handle `too-many-requests` & network errors |
| A4 | *(New — Backend ready)* Email Verification | Verify user email address & refresh token claims | Firebase Auth `sendEmailVerification` + `auth.syncEmailVerification` (callable) | `users` | `uid`, `emailVerified` | Authenticated user | `{ success: true, data: { emailVerified } }` | Ephemeral toast | Require authenticated token; refresh ID token |
| A5 | *(New — Backend ready)* Password Reset Confirmation | Confirm password reset with `oobCode` + new password | Firebase Auth `confirmPasswordReset` | — | `oobCode`, `newPassword`, `confirmPassword` | Public (valid `oobCode`) | `{ success: true }` | Ephemeral toast | Validate password `>= 8` chars and match; handle expired/invalid code |
| A6 | `DashboardLayout.tsx`, `UnauthorizedPage.tsx` | Logout / Switch Account | Firebase Auth `signOut` + `auth.logLogout` (optional) | — | — | Authenticated | `{ success: true }` | Toast: `✅ You have logged out successfully.`; Loading: `Logging out...` | Clear auth state & cached listeners cleanly; prevent duplicate clicks |
| A7 | `AuthContext.tsx` / `ProtectedRoute.tsx` | Session validation & expiration handling | `onIdTokenChanged` + `auth.validateSession` (callable) | `users` | ID token, `uid` | Authenticated | `{ success: true, data: { user, active, role } }` or `AUTH_SESSION_EXPIRED` | Toast: `⚠️ Your session has expired. Please log in again.` | Check token expiry, `user.active === true`, custom claim role matches Firestore profile; auto-signout & redirect to `/login` on expiry or deactivation |
| A8 | `UnauthorizedPage.tsx` | View role-mismatch error & return to own dashboard | None (client guard backed by server Custom Claims & Rules) | — | — | Any | — | None | Server rules & callables enforce RBAC independently of frontend route guards |
| A9 | `NotFoundPage.tsx` | Fallback 404 route | None | — | — | Any | — | None | — |

---

## 4. `AuthContext` & `CampusDataContext` Method Mapping

### 4.1 `AuthContext.tsx`

| Method | Current Implementation | Target Backend Integration |
|---|---|---|
| `login(creds)` | Mock match against `INITIAL_USERS`, min 4-char password, stores JSON in session/localStorage | `authService.login()` → Firebase Auth + `auth.validateSession` + Custom Claims + update `lastLoginAt` |
| `register(input)` *(new)* | Not present | `auth.registerUser()` + Firebase Auth + send verification email + default `student`/`faculty` custom claim |
| `logout()` | Removes storage key & resets state | `signOut(auth)` + clear listeners + toast `✅ You have logged out successfully.` |
| `sendPasswordReset(email)` *(new)* | Not present (simulated in `ForgotPasswordPage`) | Firebase Auth `sendPasswordResetEmail` |
| `updateProfile(updates)` | Updates storage JSON only | `users.updateProfile` callable (updates `fullName`, `phone`, `designation`, optional `photoUrl`) |

### 4.2 `CampusDataContext.tsx` (All 26 Methods)

| # | Context Method | Target Backend Function / Listener | Collection(s) | Key Validation / Concurrency |
|---|---|---|---|---|
| C1 | `hasTimeConflict(venueId, date, start, end, excludeId?)` | `bookings.checkAvailability` + local helper fed by real-time `bookings` listener | `bookings` | Authoritative check runs **inside Firestore transaction** on write |
| C2 | `submitBookingRequest(input)` | `bookings.createBooking` (callable, **transactional**) | `bookings`, `venues`, `systemSettings`, `notifications`, `auditLogs` | Venue exists & not `Maintenance`, capacity check, `startTime < endTime`, advance days & weekend settings, overlap conflict check in transaction, server derives `requesterId`/`requesterRole`/`status` |
| C3 | `cancelBooking(bookingId, ...)` | `bookings.cancelBooking` (callable, **transactional**) | `bookings`, `notifications`, `auditLogs` | Ownership check (`student`/`faculty` own only) or `admin`/`superadmin`; cannot cancel `Completed`/`Rejected` |
| C4 | `rescheduleBooking(bookingId, date, start, end, ...)` | `bookings.rescheduleBooking` (callable, **transactional**) | `bookings`, `venues`, `notifications`, `auditLogs` | Ownership/role check; only `Pending`/`Under Review` (or `admin`/`superadmin`); `startTime < endTime`; overlap & maintenance check inside transaction |
| C5 | `facultyReviewBooking(bookingId, recommend, note, ...)` | `bookings.facultyReview` (callable, **transactional**) | `bookings`, `notifications`, `auditLogs` | Caller role `faculty` (or `admin`/`superadmin`); booking must be `Pending` & `requesterRole === 'student'`; optional dept scope; updates to `Under Review` or `Rejected` |
| C6 | `adminDecideBooking(bookingId, approve, ..., reason?)` | `bookings.decideBooking` (callable, **transactional**) | `bookings`, `venues`, `notifications`, `auditLogs` | Caller role `admin`/`superadmin`; rejection requires non-empty `reason`; approval checks maintenance & overlap **atomically** via slot locks/transaction |
| C7 | `superAdminOverrideBooking(bookingId, newStatus, reason, ...)` | `bookings.overrideBooking` (callable, **transactional**) | `bookings`, `notifications`, `auditLogs` | Caller role **`superadmin` only**; mandatory non-empty `reason`; overlap check if overriding to `Approved`; immutable audit log |
| C8 | `addVenue(venue, ...)` | `venues.createVenue` (callable) | `venues`, `departments`, `buildings`, `auditLogs` | `admin`/`superadmin`; validate capacity > 0, unique `code`, valid `category` |
| C9 | `updateVenue(venueId, updates, ...)` | `venues.updateVenue` (callable) | `venues`, `notifications`, `auditLogs` | `admin`/`superadmin`; if status changes to/from `Maintenance`, notify affected future booking owners + audit log |
| C10 | `addEquipment(item)` | `equipment.createEquipment` (callable) | `equipment`, `venues`, `auditLogs` | `admin`/`superadmin`; validate `venueId` exists, `quantity >= 1` |
| C11 | `updateEquipmentCondition(id, condition)` | `equipment.updateCondition` (callable) | `equipment`, `auditLogs`, `notifications` | `admin`/`superadmin` (or `faculty` can report damage via report endpoint); logs `lastChecked` & history entry |
| C12 | `reportMaintenance(ticket)` | `infrastructure.createReport` (callable) | `infrastructureReports`, `venues`, `notifications`, `auditLogs` | Any authenticated user (`student`/`faculty`/`admin`/`superadmin`); validates `venueId`, category, priority, attachment storage path |
| C13 | `updateMaintenanceStatus(id, status, assignedTo?, notes?)` | `infrastructure.updateReportStatus` (callable) | `infrastructureReports`, `venues`, `notifications`, `auditLogs` | `admin`/`superadmin`; validates status transition (`Reported → Under Review → Assigned → In Progress → Resolved → Closed`); appends to `history[]` |
| C14 | `verifyUserAccount(userId, verified, ...)` | `users.setVerificationStatus` (callable) | `users`, `notifications`, `auditLogs` | `admin` (student/faculty only) or `superadmin` (all); notify affected user |
| C15 | `toggleUserActive(userId, ...)` | `users.setAccountStatus` (callable) | `users`, `notifications`, `auditLogs` + Firebase Auth `updateUser({ disabled })` | `superadmin` (cannot deactivate self or last superadmin); `admin` (student/faculty only if permitted) |
| C16 | `createAdminAccount(data, ...)` | `users.createAdminAccount` (callable) | `users`, `auditLogs` + Firebase Auth user + Custom Claim `{ role: 'admin' }` | **`superadmin` only**; validates email uniqueness & employee ID |
| C17 | `addDepartment(dept, ...)` | `departments.createDepartment` (callable) | `departments`, `auditLogs` | **`superadmin` only**; unique uppercase `code` |
| C18 | `toggleDepartmentActive(id, ...)` | `departments.updateDepartment` (callable) | `departments`, `auditLogs` | **`superadmin` only** |
| C19 | `addBuilding(building, ...)` | `departments.createBuilding` (callable) | `buildings`, `auditLogs` | **`superadmin` only**; unique `code`, `floors >= 1` |
| C20 | `addAnnouncement(ann)` | `announcements.createAnnouncement` (callable) | `announcements`, `notifications`, `auditLogs` | `admin`/`superadmin`; supports target roles, target departments, optional `scheduledAt` |
| C21 | `toggleAnnouncement(id)` | `announcements.updateAnnouncement` (callable) | `announcements`, `auditLogs` | `admin`/`superadmin` |
| C22 | `createSimulatedBackup(...)` | `systemSettings.createBackupExport` (callable) | `backupSnapshots`, Storage `backups/` | **`superadmin` only**; exports real Firestore snapshot JSON to private Storage bucket |
| C23 | `togglePermission(role, key)` | `systemSettings.updateRolePermissions` (callable) | `rolePermissions`, `auditLogs` | **`superadmin` only**; cannot remove critical rights from `superadmin` |
| C24 | `updateSettings(updates, ...)` | `systemSettings.updateSettings` (callable) | `systemSettings/global`, `auditLogs` | **`superadmin` only**; debounce/save button only (not per-keystroke!) |
| C25 | `markNotificationRead(id)` | `notifications.markRead` (callable or direct Firestore update with owner rule) | `notifications` | Owner user only (`userId === auth.uid`) |
| C26 | `resetDemoData()` | **Remove in production** (or disable unless emulator seed script is explicitly invoked by `superadmin` in dev mode) | — | Never allow client reset of production Firestore data |

---

## 5. Role Dashboard Feature-to-Backend Matrix

### 5.1 Student Portal (`/student/*` — `StudentDashboard.tsx`)

| # | Component | User Action | Backend Function | Collection | Required Fields | Role | Expected Response | Notifications | Validation / Error |
|---|---|---|---|---|---|---|---|---|---|
| S1 | `StudentOverviewPage` | View stats (available venues, my bookings, pending, approved), featured venues, recent activity, upcoming events | Real-time Firestore queries (`venues`, user's `bookings`, approved `bookings`) | `venues`, `bookings` | `requesterId == uid`; `status == 'Approved'` | `student` | Live snapshots | None | Scope `myBookings` strictly to `requesterId == auth.uid` (fix demo leak) |
| S2 | `StudentOverviewPage` | Search bar & category dropdown → navigate to `/student/venues?q=&category=` | Client route param → `VenueExplorerView` query | `venues` | `q`, `category` | `student` | Filtered venues | None | URL-encode query |
| S3 | `StudentMyBookingsPage` | Filter bookings by status, inspect Details modal | Firestore query (`bookings` where `requesterId == uid` + optional `status`) | `bookings` | `requesterId`, `status?` | `student` | `Booking[]` | None | Ownership enforced by Firestore rules |
| S4 | `StudentMyBookingsPage` | Reschedule booking (`Pending` / `Under Review`) | `bookings.rescheduleBooking` | `bookings`, `notifications`, `auditLogs` | `bookingId`, `date`, `startTime`, `endTime` | `student` (owner only) | `{ success: true, data: booking }` | Permanent notif to `faculty`/`admin`; audit log | `startTime < endTime`, conflict & maintenance check in transaction, disallowed if already `Approved`/`Completed`/`Rejected`/`Cancelled` |
| S5 | `StudentMyBookingsPage` | Cancel booking (`ConfirmDialog`) | `bookings.cancelBooking` | `bookings`, `notifications`, `auditLogs` | `bookingId` | `student` (owner only) | `{ success: true }` | Permanent notif to `faculty`/`admin` (if under review/approved); audit log | Cannot cancel `Completed`/`Rejected`/`Cancelled` |
| S6 | `StudentUpcomingEventsPage` | View & filter approved campus events by `eventType` | Firestore query (`bookings` where `status == 'Approved'`) | `bookings` | `status`, `eventType?` | `student` | `Booking[]` | None | Read-only; omit private requester contacts |

### 5.2 Faculty Portal (`/faculty/*` — `FacultyDashboard.tsx`)

| # | Component | User Action | Backend Function | Collection | Required Fields | Role | Expected Response | Notifications | Validation / Error |
|---|---|---|---|---|---|---|---|---|---|
| F1 | `FacultyOverviewPage` | View stats (dept bookings, pending student requests, available venues, approved dept events) | Real-time Firestore queries (`venues`, `bookings` by dept & `Pending`) | `venues`, `bookings` | `department == user.department`, `requesterRole == 'student'` | `faculty` | Live snapshots | None | Scope strictly to faculty's department (or assigned coordinator) |
| F2 | `FacultyMyBookingsPage` | View own bookings & cancel | Firestore query (`requesterId == uid`) + `bookings.cancelBooking` | `bookings`, `notifications`, `auditLogs` | `bookingId` | `faculty` (owner only) | `Booking[]` / `{ success: true }` | Permanent notif to `admin`; audit log | Fix demo filter (`requesterId == uid` instead of all faculty) |
| F3 | `FacultyStudentRequestsPage` | Review student requests → **Approve & Forward** (`Pending → Under Review`) or **Reject** with remarks | `bookings.facultyReview` | `bookings`, `notifications`, `auditLogs` | `bookingId`, `recommend: boolean`, `note` | `faculty` | `{ success: true, data: booking }` | Permanent notif to student requester + `admin` (if forwarded); audit log | Must be `Pending` & student booking; department authorization check; reject if `note` empty on rejection (recommended) |
| F4 | `FacultyDepartmentBookingsPage` | View all reservations in faculty's department | Firestore query (`bookings` where `department == user.department`) | `bookings` | `department` | `faculty` | `Booking[]` | None | Enforced by Firestore rules |
| F5 | `FacultyEventManagementPage` | View & cancel departmental events (link to `/faculty/book`) | Firestore query + `bookings.cancelBooking` | `bookings`, `notifications`, `auditLogs` | `bookingId` | `faculty` (dept or owner) | `Booking[]` / `{ success: true }` | Permanent notif to owner & `admin`; audit log | Verify owner or authorized dept faculty |

### 5.3 Admin Portal (`/admin/*` — `AdminDashboard.tsx`)

| # | Component | User Action | Backend Function | Collection | Required Fields | Role | Expected Response | Notifications | Validation / Error |
|---|---|---|---|---|---|---|---|---|---|
| AD1 | `AdminOverviewPage` | View stats, venue utilization bar chart, urgent ticket & approval alerts | `analytics.getDashboardStats` + real-time listeners | `venues`, `bookings`, `infrastructureReports`, `analyticsDaily` | — | `admin`, `superadmin` | Aggregated DB metrics | None | Real DB data only (no hardcoded counts) |
| AD2 | `AdminBookingRequestsPage` | Approve or Reject booking requests with remarks / mandatory rejection reason | `bookings.decideBooking` (transactional) | `bookings`, `venues`, `notifications`, `auditLogs` | `bookingId`, `approve`, `reason?` | `admin`, `superadmin` | `{ success: true, data: booking }` | Permanent notif to requester (`Booking Approved` / `Booking Rejected`); audit log | Rejection requires non-empty `reason`; approval verifies venue not in `Maintenance` & zero slot overlap **inside transaction** |
| AD3 | `AdminAllBookingsPage` | Search, status filter, paginate all bookings, cancel approved booking | `bookings.listAll` (paginated) + `bookings.cancelBooking` | `bookings`, `notifications`, `auditLogs` | `search?`, `status?`, `page`, `pageSize` | `admin`, `superadmin` | `{ items, total, totalPages }` | Permanent notif to requester on cancel; audit log | Validate status enum & page bounds |
| AD4 | `AdminUserVerificationPage` | Verify / Revoke student & faculty accounts | `users.setVerificationStatus` | `users`, `notifications`, `auditLogs` | `userId`, `verified` | `admin` (`student`/`faculty` only), `superadmin` (all) | `{ success: true, data: user }` | Permanent notif to target user (`Account Status Changed`); audit log | Prevent admin from modifying `admin`/`superadmin` accounts |
| AD5 | `/admin/settings` (`SuperAdminSettingsPage`) | Read/edit global settings | `systemSettings.getSettings` (read-only for `admin`), `systemSettings.updateSettings` (**`superadmin` only**) | `systemSettings/global` | — | Read: `admin`; Write: `superadmin` ONLY | `PERMISSION_DENIED` on write by `admin` | Audit log on change | **Security finding:** Flagged for Phase 14 UI adjustment |

### 5.4 Super Admin Control Center (`/superadmin/*` — `SuperAdminDashboard.tsx`)

| # | Component | User Action | Backend Function | Collection / Storage | Required Fields | Role | Expected Response | Notifications | Validation / Error |
|---|---|---|---|---|---|---|---|---|---|
| SA1 | `SuperAdminOverviewPage` | View institution metrics & latest audit logs | `analytics.getDashboardStats` + query `auditLogs` (`limit(5)`) | `users`, `venues`, `departments`, `bookings`, `infrastructureReports`, `auditLogs` | — | `superadmin` | Live metrics + recent logs | None | Strict `superadmin` claim |
| SA2 | `SuperAdminCampusManagementPage` | Add & list campus buildings | `departments.createBuilding`, `departments.updateBuilding`, `departments.deleteBuilding` | `buildings`, `auditLogs` | `name`, `code`, `floors`, `accessibilityReady` | `superadmin` (read: authenticated) | `{ success: true, data: building }` | Audit log | Unique `code`, `floors >= 1` |
| SA3 | `SuperAdminDepartmentsPage` | Add, update, delete, activate/deactivate departments, assign HOD | `departments.createDepartment`, `updateDepartment`, `deleteDepartment`, `assignHead` | `departments`, `auditLogs` | `name`, `code`, `hodName`, `hodUserId?`, `email`, `active` | `superadmin` | `{ success: true, data: dept }` | Audit log | Unique `code`, email regex; block delete if active venues/users linked (suggest deactivate) |
| SA4 | `SuperAdminUserManagementPage` | View, search, filter, verify, activate/deactivate, update role, assign dept for all users | `users.listUsers`, `setVerificationStatus`, `setAccountStatus`, `assignRole`, `assignDepartment`, `deleteUser` | `users`, `notifications`, `auditLogs` + Firebase Auth | `userId`, `role?`, `department?`, `active?`, `verified?` | `superadmin` | `{ success: true }` | Permanent notif (`Account Status Changed`); audit log (tracks prev/new values) | Cannot deactivate/demote self or last active `superadmin`; sync Custom Claims + revoke refresh tokens on deactivation/role change |
| SA5 | `SuperAdminAdminManagementPage` | Create Admin account & deactivate/reactivate | `users.createAdminAccount`, `users.setAccountStatus` | `users`, `auditLogs` + Firebase Auth + Claims | `fullName`, `email`, `identifier`, `department`, `temporaryPassword?` | `superadmin` | `{ success: true, data: adminUser }` | Email password-setup/verification link; audit log | Unique email & identifier; sets `{ role: 'admin' }` custom claim server-side |
| SA6 | `SuperAdminPermissionsPage` | View & toggle RBAC matrix checkboxes | `systemSettings.getRolePermissions`, `updateRolePermissions` | `rolePermissions`, `auditLogs` | `role`, permission booleans | `superadmin` | `{ success: true }` | Audit log | Lock `superadmin` row to prevent lockout |
| SA7 | `SuperAdminAllBookingsPage` | Override any booking status with mandatory reason | `bookings.overrideBooking` (transactional) | `bookings`, `notifications`, `auditLogs` | `bookingId`, `newStatus`, `reason` | `superadmin` | `{ success: true, data: booking }` | Permanent notif to requester + `faculty`/`admin`; audit log | Mandatory `reason`; double-booking check if overriding to `Approved` |
| SA8 | `SuperAdminAuditLogsPage` | View & filter immutable audit logs | `auditLogs.listLogs` (paginated, filterable) | `auditLogs` | `search?`, `actionType?`, `actorRole?`, `fromDate?`, `toDate?` | `superadmin` | `{ items, total }` | None | Append-only; **all client writes/updates/deletes denied in Rules** |
| SA9 | `SuperAdminSecurityPage` | View active/unverified accounts, session security posture | `analytics.getSecuritySummary` | `users`, `auditLogs` | — | `superadmin` | Security summary stats | None | Read-only security overview |
| SA10 | `SuperAdminBackupPage` | Create real Firestore JSON snapshot export (replace simulated backup in prod) | `systemSettings.createBackupExport`, `listBackupSnapshots` | `backupSnapshots`, Storage `backups/{id}.json` | `scope` | `superadmin` | `{ success: true, data: snapshot }` | Audit log | Private Storage path (no public access); disable `resetDemoData()` in prod |
| SA11 | `SuperAdminSettingsPage` | Update global policy settings | `systemSettings.updateSettings` | `systemSettings/global`, `auditLogs` | `institutionName`, `institutionCode`, `requireFacultyReviewForStudents`, `maxAdvanceBookingDays`, `noShowGraceMinutes`, `allowWeekendBookings` | `superadmin` | `{ success: true, data: settings }` | Audit log | Validate numeric bounds (`maxAdvanceBookingDays >= 1`, `noShowGraceMinutes >= 5`) |

---

## 6. Shared Views (`components/shared/`)

| # | Component | User Action | Backend Function | Collection / Storage | Required Fields | Role | Expected Response | Notifications | Validation / Error |
|---|---|---|---|---|---|---|---|---|---|
| SH1 | `VenueExplorerView.tsx` | Search/filter venues, click Book Venue | Firestore query (`venues`) | `venues` | `search`, `category`, `status` | All authenticated | `Venue[]` | None | Disabled button if `Maintenance` |
| SH2 | `AvailabilityCalendarView.tsx` | Filter by venue, switch month/week/day, inspect booking modal | Firestore query (`bookings` excluding `Cancelled`/`Rejected`) | `bookings`, `venues` | `venueId?`, date range | All authenticated | Calendar events | None | Mask private details for students outside their own bookings |
| SH3 | `BookingFormView.tsx` | Live conflict check + submit booking request | `bookings.checkAvailability` + `bookings.createBooking` (transactional) | `bookings`, `venues`, `systemSettings`, `notifications`, `auditLogs` | `venueId`, `eventName`, `eventType`, `department`, `date`, `startTime`, `endTime`, `expectedParticipants`, `purpose`, `requiredEquipment`, `facultyCoordinator?`, `additionalRequirements?` | `student`, `faculty` (and `admin`/`superadmin` if enabled) | `{ success: true, data: booking }` | Permanent notif (`Booking Submitted`) to `faculty` (if student + setting enabled) or `admin`; audit log | Venue not `Maintenance`, capacity check, `startTime < endTime`, advance window, weekend rule, atomic overlap check |
| SH4 | `ConflictsView.tsx` | View overlapping pending vs approved bookings & decline conflicting request | `bookings.listConflicts` + `bookings.decideBooking` | `bookings`, `notifications`, `auditLogs` | `bookingId`, `approve: false`, `reason` | `admin`, `superadmin` | Conflict pairs / decision | Permanent notif to requester; audit log | Conflict detected dynamically from `bookings` |
| SH5 | `VenueManagementView.tsx` | Add venue, block/restore maintenance (plus edit/delete endpoints) | `venues.createVenue`, `updateVenue`, `deleteVenue` | `venues`, Storage `venues/{venueId}/*`, `notifications`, `auditLogs` | `code`, `name`, `category`, `building`, `floor`, `location`, `capacity`, `status`, `operatingHours`, `facilities`, `equipment`, `rules`, `departmentOwner`, `imageUrl`, `maintenanceNote?` | `admin`, `superadmin` | `{ success: true, data: venue }` | Permanent notif (`Venue Availability Changed`) on maintenance toggle to owners of upcoming approved bookings; audit log | Validate unique code, `capacity > 0`, image type/size |
| SH6 | `EquipmentView.tsx` | Add equipment & update condition (plus update/delete/damage report endpoints) | `equipment.createEquipment`, `updateEquipment`, `updateCondition`, `deleteEquipment`, `reportDamage` | `equipment`, `venues`, `auditLogs`, `notifications` | `name`, `category`, `venueId`, `condition`, `quantity`, `lastChecked`, `maintenanceHistory` | Read: `faculty`, `admin`, `superadmin`; Write: `admin`, `superadmin`; Damage report: `faculty`+ | `{ success: true, data: item }` | Alert `admin` when condition becomes `Out of Order`; audit log | `quantity >= 1`, valid `venueId`, condition enum |
| SH7 | `MaintenanceView.tsx` | Report issue (with real image upload), list reports, change status, **Block Venue** on critical | `storage` upload (`infrastructure/{reportId}/*`) + `infrastructure.createReport`, `updateReportStatus`, `assignStaff`, `resolveReport` + `venues.updateVenue` | `infrastructureReports`, Storage `infrastructure/`, `venues`, `notifications`, `auditLogs` | `venueId`, `category`, `equipmentName`, `issueTitle`, `description`, `priority`, `attachmentUrls[]`, `status`, `assignedTo?`, `resolutionNotes?`, `history[]` | Submit/View own: `student`, `faculty`; Manage all: `admin`, `superadmin` | `{ success: true, data: report }` | Permanent notifs: `Infrastructure Issue Reported` → `admin`/`superadmin`, `Maintenance Assigned` → staff/reporter, `Infrastructure Issue Resolved` → reporter/`admin`; audit log | Validate image MIME (`image/jpeg`, `image/png`, `image/webp`) & size (`<= 5MB`); enforce valid status workflow |
| SH8 | `AnnouncementsView.tsx` | Create announcement, target audience/roles/departments, archive/republish (plus edit/delete/schedule) | `announcements.createAnnouncement`, `updateAnnouncement`, `deleteAnnouncement` | `announcements`, `notifications`, `auditLogs` | `title`, `content`, `audience`, `targetRoles[]`, `targetDepartments[]`, `scheduledAt?`, `active` | Create/manage: `admin`, `superadmin`; Read: targeted users | `{ success: true, data: ann }` | Permanent notif (`New Announcement`) fanned out via Cloud Function trigger when published (immediate or scheduled) | Non-empty title/content; scheduled function publishes future announcements |
| SH9 | `NotificationsView.tsx` & `DashboardLayout.tsx` | Real-time bell badge, dropdown, list, Mark Read (plus Mark All Read & Delete) | Real-time Firestore `onSnapshot` + `notifications.markRead`, `markAllRead`, `deleteNotification` | `notifications` | `id`, `userId`, `title`, `message`, `type`, `relatedEntityId`, `read`, `createdAt` | Authenticated owner (`userId == uid`) | Live list / `{ success: true }` | Deduplicated via idempotency keys | Users can only read/update/delete their own notifications |
| SH10 | `AnalyticsView.tsx` | Date-range filter, Bookings per Venue chart, Dept usage chart, CSV export | `analytics.getReportData` + `analytics.exportCsv` (or client CSV from real DB data) | `bookings`, `venues`, `departments`, `infrastructureReports`, `users`, `analyticsDaily` | `fromDate?`, `toDate?` | `admin`, `superadmin` | Full DB-computed analytics | None | Zero hardcoded demo statistics; validate `fromDate <= toDate` |
| SH11 | `ProfileView.tsx` | Edit `fullName`, `phone`, `designation` (+ profile image upload endpoint) | `users.updateProfile` + Storage `profiles/{uid}/*` | `users`, Storage `profiles/` | `fullName`, `phone?`, `designation?`, `photoUrl?` | Authenticated owner (`uid`) | `{ success: true, data: user }` | Ephemeral toast | **Block** client edits to `role`, `verified`, `active`, `email`, `identifier` |
| SH12 | `HelpSupportView.tsx` | View static FAQ & contacts | None (static) | — | — | Authenticated | Static JSX | None | — |

---

## 7. Backend-Only / Master Prompt Capabilities Not Yet Exposed in UI

These endpoints and triggers will be built in Phases 6–13 even though the current Phase 1 UI does not yet have buttons for them:

1. **Auth:** Self-registration (`student`/`faculty`), Email Verification sync, Password Reset confirmation, Server session validation & token revocation on deactivation.
2. **Users:** User search/filter API, full user CRUD, department reassignment, account suspension/reactivation, role changes (Super Admin only).
3. **Venues & Equipment:** Venue edit & delete, Equipment edit, delete, assignment to venue, and damage reporting.
4. **Infrastructure Recovery:** Full 8 categories (`Projector Failure`, `AC Failure`, `Lighting Problems`, `Electrical Problems`, `Furniture Damage`, `Internet Connectivity Problems`, `Audio System Problems`, `Other Infrastructure Failures`), 6 statuses (adding `Under Review`), complete `history[]` audit trail, real image uploads to Storage, escalation reminders (using `CAMPUS_DEFAULTS.SIR_ESCALATION_*`).
5. **Notifications:** Per-user `userId` model, `markAllRead`, `deleteNotification`, deduplication keys, real-time Firestore listeners.
6. **Announcements:** Edit, delete, target departments/roles, scheduled publication (`scheduledAt`).
7. **Analytics:** Complete DB-computed metrics (`totalUsers`, `totalStudents`, `totalFaculty`, `totalAdmins`, `availableVenues`, `unavailableVenues`, `mostBookedVenues`, `bookingTrends`, `resolvedIssues`, `departmentUsage`, `venueUtilization`).
8. **Background / Scheduled Functions (`triggers/`):**
   - Auto-mark past approved bookings as `Completed` / expired pending bookings.
   - Publish scheduled announcements when `scheduledAt <= now`.
   - Nightly / trigger-driven analytics aggregation (`systemStats/public` and `analyticsDaily/{YYYY-MM-DD}`).
   - Deduplicated notification generation on booking/report/announcement/account events.
   - Escalation reminders for unresolved critical infrastructure reports.
   - Cleanup of temporary/orphaned data.
9. **Storage Uploads:** Profile images (`profiles/{uid}/*`), Venue images (`venues/{venueId}/*`), Infrastructure report images (`infrastructure/{reportId}/*`), Backups (`backups/{snapshotId}.json` — Super Admin only).

---

## 8. Key Frontend Integration Changes Reserved for Phase 14 Approval

*(Do NOT apply until Phase 14 approval)*

1. Add `firebase` SDK dependency to `frontend/package.json` and create `frontend/src/services/firebase.ts`.
2. Add `'warning'` toast variant to `ToastContext.tsx` (for `⚠️` auth messages).
3. Update `LoginPage.tsx` (add Email input for Student/Faculty or keep identifier lookup + add Register flow + exact 12 auth messages & 3 loading labels) and `ForgotPasswordPage.tsx` (connect Firebase password reset).
4. Update `AuthContext.tsx` to wrap Firebase Auth, `onIdTokenChanged`, session expiration handling, and exact toast messages.
5. Update `CampusDataContext.tsx` to use real Firestore listeners + Cloud Functions callables instead of `localStorage`/`mockData.ts`.
6. Fix demo scoping leaks in `StudentDashboard.tsx` (`requesterId === currentUser.id`) and `FacultyDashboard.tsx` (`requesterId` / `department`).
7. Restrict `/admin/settings` write controls to `superadmin` (read-only view for `admin`).
8. Save `SuperAdminSettingsPage` changes on form submit instead of every keystroke.
9. Wire real file upload in `MaintenanceView.tsx` and inquiry submission in `ContactPage.tsx`.
10. Hide/disable `Reset Demo Data` button in `DashboardLayout.tsx` in production mode.
