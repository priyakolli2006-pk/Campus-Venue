# CampusSpace — Phase 14: Frontend Integration Report (Awaiting Approval)

> **STRICT RULE HONORED:** Zero existing frontend files have been modified. All backend modules (Phases 3–13) are implemented, compiled, and unit-tested. Below is the exact list of required frontend changes before connecting the existing UI to Firebase.

---

## 1. Required Package & New Service Files

| File / Dependency | Action | Purpose |
|---|---|---|
| `frontend/package.json` | Add `firebase` SDK (`^11.x`) | Client Auth, Firestore real-time listeners, Storage uploads, Cloud Functions callables |
| `frontend/src/services/firebase.ts` | **New file** | Initializes Firebase Web App from `VITE_FIREBASE_*` env vars, connects Auth/Firestore/Functions/Storage emulators when `VITE_USE_FIREBASE_EMULATOR=true` |
| `frontend/src/services/authMessages.ts` | **New file** | Mirrors the exact 12 authentication messages, 3 loading labels, pre-flight validators, and Firebase error mapper |
| `frontend/src/services/campusApi.ts` | **New file** | Typed wrapper around Cloud Functions v2 `httpsCallable()` endpoints (`registerUser`, `createBooking`, `decideBooking`, etc.) returning `{ success, data, message }` |

---

## 2. Existing Frontend Files Requiring Minimal, Behavior-Preserving Edits

*(No CSS, layout, animation, or route redesigns — only wiring real Firebase logic.)*

| # | File | Required Change | Preserves UI/Design? |
|---|---|---|---|
| 1 | `frontend/src/components/common/ToastContext.tsx` | Add `'warning'` toast type (amber icon) so `⚠️` auth messages display correctly | Yes |
| 2 | `frontend/src/context/AuthContext.tsx` | Replace `localStorage` demo auth with Firebase Auth (`signInWithEmailAndPassword`, `onIdTokenChanged`, `browserLocalPersistence` vs `browserSessionPersistence`), add `register()`, `sendPasswordReset()`, `logout()`, session-expiry detection, and exact toast messages (never stored in Firestore `notifications`) | Yes |
| 3 | `frontend/src/pages/auth/LoginPage.tsx` | Connect form submission to `AuthContext.login()` (and `resolveLoginIdentifier` when Student/Faculty enters ID instead of email, OR add email input), enforce 8-char password validation, show exact auth messages via Toast, disable button with `"Signing in..."` | Yes |
| 4 | `frontend/src/pages/auth/ForgotPasswordPage.tsx` | Connect form submission to `verifyPasswordResetEligibility` + Firebase `sendPasswordResetEmail()` with exact validation toasts | Yes |
| 5 | `frontend/src/context/CampusDataContext.tsx` | Replace `localStorage`/`mockData.ts` persistence with real-time Firestore `onSnapshot` listeners (scoped per user role) and Cloud Functions callables for all 25 mutations; disable `resetDemoData()` outside emulator/dev mode | Yes |
| 6 | `frontend/src/pages/student/StudentDashboard.tsx` | Fix demo filter leak so Student views **only** `b.requesterId === currentUser.id` in My Bookings & Overview counts | Yes |
| 7 | `frontend/src/pages/faculty/FacultyDashboard.tsx` | Fix demo filter leak so Faculty sees own bookings (`requesterId === currentUser.id`) and department-scoped requests | Yes |
| 8 | `frontend/src/pages/admin/AdminDashboard.tsx` / `SuperAdminDashboard.tsx` | Restrict `/admin/settings` write controls to `superadmin` (read-only for `admin`); change `SuperAdminSettingsPage` to save on form submit instead of every keystroke | Yes |
| 9 | `frontend/src/components/shared/MaintenanceView.tsx` | Upload attached images to Firebase Storage (`infrastructure/{ticketId}/...`) and pass download URLs + category to `reportMaintenanceIssue` | Yes |
| 10 | `frontend/src/components/shared/NotificationsView.tsx` & `DashboardLayout.tsx` | Subscribe to real-time user + role notifications, wire `Mark All Read` / `Delete` when approved, and hide `Reset Demo Data` in production | Yes |
| 11 | `frontend/src/pages/public/ContactPage.tsx` | Connect form submit to `submitContactInquiry` callable | Yes |
| 12 | `frontend/src/components/shared/AnalyticsView.tsx` | Read metrics from `getAnalyticsReport` callable (DB-computed, zero hardcoded demo statistics) | Yes |
| 13 | `frontend/src/pages/public/HomePage.tsx` | Read public counts from `systemStats/public` / `getPublicSummary` | Yes |

*(Optional: Add a minimal Registration tab/link on `LoginPage.tsx` or `/register` route once approved so users can self-register Student/Faculty accounts directly in the UI with `✅ Account created successfully!`.)*

---

## 3. Approval Checklist

Please confirm which items you approve before I modify any frontend files:

- [ ] Approve adding `firebase` SDK to `frontend/package.json` and creating `firebase.ts`, `authMessages.ts`, `campusApi.ts`.
- [ ] Approve wiring items 1–13 above while keeping all existing layouts, CSS, animations, and routes intact.
- [ ] Confirm whether to add an optional Student/Faculty **Register** tab inside `LoginPage.tsx` (matching the existing warm-ivory card design) or keep registration API-only.
- [ ] Confirm whether Student/Faculty login should show an **Email** input directly or keep **ID + Department** using the backend `resolveLoginIdentifier` endpoint.
