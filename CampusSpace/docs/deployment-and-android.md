# CampusSpace — Phase 16: Deployment & Android App Preparation Guide

> **Note:** Do **not** deploy to production until Phase 14 frontend integration is approved & completed, `.firebaserc` points to your real Firebase project, and Phase 15 emulator tests have passed.

---

## 1. Prerequisites

1. Install **Firebase CLI** globally:
   ```powershell
   npm install -g firebase-tools
   firebase login
   ```
2. Install **Java JDK 17+** (required only for running the local Firebase Emulator Suite for Firestore & Storage).
3. Create a Firebase Project in the Firebase Console and enable:
   - **Authentication** (Email/Password provider)
   - **Cloud Firestore** (region `asia-south1`)
   - **Cloud Storage** (default bucket)
   - **Blaze (pay-as-you-go)** plan (required for Cloud Functions v2 & scheduled triggers)

---

## 2. Environment Configuration

1. Copy `CampusSpace/.firebaserc.example` → `CampusSpace/.firebaserc` and replace `your-firebase-project-id`.
2. Copy `CampusSpace/frontend/.env.example` → `CampusSpace/frontend/.env` and fill in your **public client** `VITE_FIREBASE_*` values. Set `VITE_USE_MOCK_SERVICES=false`.
3. Never place Firebase Admin SDK service-account JSON keys or secrets inside `frontend/`.

---

## 3. Emulator Testing Commands (Run from `CampusSpace/`)

```powershell
# 1. Build backend
cd CampusSpace\backend
npm run build
npm run test

# 2. Start Firebase Local Emulator Suite
cd ..
firebase emulators:start --only auth,firestore,functions,storage,hosting
```

*(Note: `frontend/.env.local` should set `VITE_USE_FIREBASE_EMULATOR=true` during local emulator testing.)*

---

## 4. Production Build & Deployment Commands (Run from `CampusSpace/`)

```powershell
# 1. Verify & build backend
npm --prefix backend run typecheck
npm --prefix backend run test
npm --prefix backend run build

# 2. Verify & build frontend (after Phase 14 integration)
npm --prefix frontend run typecheck
npm --prefix frontend run build

# 3. Deploy security rules & indexes first
firebase deploy --only firestore:rules,firestore:indexes,storage

# 4. Deploy Cloud Functions v2
firebase deploy --only functions

# 5. Deploy Frontend to Firebase Hosting
firebase deploy --only hosting
```

---

## 5. Production Security Checklist

- [ ] `firestore.rules` deployed and verified (no allow-all rules).
- [ ] `storage.rules` deployed (image MIME + 5MB size limits; `backups/` private to `superadmin`).
- [ ] First `superadmin` account provisioned securely via Admin SDK script (never via public registration).
- [ ] Email enumeration protection / rate limits reviewed in Firebase Console.
- [ ] Scheduled Cloud Functions (`processExpiredBookings`, `publishScheduledAnnouncements`, `escalateCriticalInfrastructureIssues`, `aggregateDailyAnalytics`) active in Cloud Console.
- [ ] No `VITE_USE_MOCK_SERVICES=true` or `resetDemoData` exposed in production builds.

---

## 6. Android App Preparation (Recommended Approach: Capacitor)

The existing React + Vite + Tailwind v4 responsive web app is an ideal fit for **Capacitor** (over raw WebView):

- **Why Capacitor:** Keeps 100% of the existing responsive website intact, produces a real Play Store-ready Android Studio project (`android/`), supports native camera/gallery uploads for Infrastructure Recovery reports, splash screen, status bar styling, and push notifications (FCM) without rewriting UI.
- **Alternative (lightweight):** PWA (`vite-plugin-pwa` manifest + service worker) for instant installability with zero Play Store overhead.

### Steps (Run inside `CampusSpace/frontend/` AFTER Phase 14 & production build)

```powershell
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init CampusSpace edu.campusspace.app --web-dir=dist
npm run build
npx cap add android
npx cap sync android
npx cap open android   # Opens Android Studio to build debug/release APK or AAB
```

*(Recommended optional plugins: `@capacitor/camera`, `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor/push-notifications`.)*
