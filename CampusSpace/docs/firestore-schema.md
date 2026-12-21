# CampusSpace — Phase 4: Firestore Database Design

> Aligned with existing `CampusSpace/frontend/src/types/index.ts` and Phase 2 feature mapping.
> All timestamps are stored as ISO-8601 strings (`createdAt`, `updatedAt`) for seamless frontend compatibility alongside Firestore `Timestamp` fields (`createdAtTs`, `updatedAtTs`) for server-side range queries and TTL/sorting.

---

## 1. Required Collections Overview

| Collection | Document ID Strategy | Owner / Mutator | Purpose |
|---|---|---|---|
| `users` | Firebase Auth `uid` | Backend Callables (Admin SDK) + self-profile subset | User accounts, roles, identifiers, status |
| `departments` | Auto or slug (`dept-cse`) | `superadmin` only | Institutional departments & HOD assignment |
| `buildings` | Auto or slug (`bld-mac`) | `superadmin` only | Campus buildings & accessibility readiness |
| `venues` | Auto or slug (`ven-sem-a`) | `admin`, `superadmin` | Bookable spaces, capacities, status, facilities |
| `bookings` | `BK-{YYYYMMDD}-{short}` or auto | Backend transactional callables | Reservations, workflow states, history |
| `bookingLocks` | `{venueId}_{YYYY-MM-DD}` | Backend transactional callables **only** | Internal concurrency lock for zero double-bookings |
| `equipment` | `EQ-{short}` or auto | `admin`, `superadmin` (+ `faculty` damage reports) | Venue equipment inventory & condition |
| `maintenanceTickets` | `MT-{short}` or auto | Authenticated create; `admin`/`superadmin` manage | Smart Infrastructure Recovery tickets & repair history |
| `notifications` | Deterministic key or auto | Backend (`admin` SDK); owner marks read / deletes | Permanent per-user & role-targeted notifications |
| `announcements` | `ANN-{short}` or auto | `admin`, `superadmin` | Published & scheduled campus announcements |
| `contactInquiries` | Auto ID | Public callable; `admin`/`superadmin` read/manage | Public Contact page submissions |
| `auditLogs` | Auto ID | Backend Admin SDK **only** (append-only) | Immutable audit trail of sensitive actions |
| `backups` | `BKP-{timestamp}` | `superadmin` only | Real Firestore JSON backup metadata pointing to Storage |
| `settings` | Singleton `global` | Write: `superadmin` only; Read: authenticated | Global institutional booking policies |
| `permissions` | Role name (`student`, `faculty`, `admin`, `superadmin`) | Write: `superadmin` only; Read: authenticated | Configurable RBAC matrix |
| `systemStats` | Singleton `public` | Backend triggers **only** | Safe public aggregated counts for `HomePage` |
| `analyticsDaily` | `{YYYY-MM-DD}` | Backend triggers **only** | Daily aggregated metrics for trend charts |
| `rateLimits` | `{bucketKey}` | Backend middleware **only** | Sliding-window request rate limit counters |

---

## 2. Detailed Document Schemas

### `users/{uid}`
| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | `string` | Yes | Equals Auth `uid` |
| `role` | `'student' \| 'faculty' \| 'admin' \| 'superadmin'` | Yes | Mirrors Auth Custom Claim; server-controlled |
| `fullName` | `string` | Yes | 2–120 chars |
| `email` | `string` | Yes | Lowercase unique institutional email |
| `identifier` | `string` | Yes | Unique student/faculty/employee/admin ID (uppercase normalized) |
| `department` | `string` | Yes | Department name (references `departments`) |
| `departmentId` | `string?` | No | Optional FK to `departments/{id}` |
| `verified` | `boolean` | Yes | Defaults `false` for self-registered users |
| `active` | `boolean` | Yes | Defaults `true`; `false` disables Auth account & revokes tokens |
| `emailVerified` | `boolean` | Yes | Synced from Firebase Auth |
| `phone` | `string?` | No | Optional contact number |
| `designation` | `string?` | No | Year / title |
| `photoUrl` | `string?` | No | Firebase Storage download URL (`profiles/{uid}/...`) |
| `createdAt` / `updatedAt` | `string` | Yes | ISO-8601 |
| `lastLoginAt` | `string?` | No | Updated on login/session sync |

### `departments/{departmentId}`
`id`, `name`, `code` (unique uppercase), `hodName`, `hodUserId?`, `email`, `activeVenues` (`number`), `active` (`boolean`), `createdAt`, `updatedAt`.

### `buildings/{buildingId}`
`id`, `name`, `code` (unique uppercase), `floors` (`number >= 1`), `totalVenues` (`number`), `accessibilityReady` (`boolean`), `active` (`boolean`), `createdAt`, `updatedAt`.

### `venues/{venueId}`
`id`, `code` (unique uppercase), `name`, `category` (`Seminar Hall | Auditorium | Conference Room | Meeting Room | Laboratory | Sports Facility`), `building`, `buildingId?`, `floor`, `location`, `capacity` (`number >= 1`), `status` (`Available | Occupied | Partially Available | Maintenance | Inactive`), `operatingHours`, `description?`, `facilities` (`string[]`), `equipment` (`string[]`), `rules` (`string[]`), `departmentOwner`, `departmentId?`, `maintenanceNote?`, `imageUrl?`, `active` (`boolean`), `createdAt`, `updatedAt`.

### `bookings/{bookingId}`
| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | `string` | Yes | Document ID |
| `venueId` | `string` | Yes | FK → `venues` |
| `venueName` | `string` | Yes | Denormalized for fast display |
| `eventName` | `string` | Yes | Event title |
| `eventType` | `string` | Yes | Category label |
| `department` | `string` | Yes | Department name |
| `date` | `string` | Yes | `YYYY-MM-DD` |
| `startTime` / `endTime` | `string` | Yes | `HH:mm` (24-hour), enforced `startTime < endTime` |
| `expectedParticipants` | `number` | Yes | `1 <= n <= venue.capacity` |
| `purpose` | `string` | Yes | Booking objective |
| `description` | `string?` | No | Extended details |
| `requiredEquipment` | `string[]` | Yes | Selected items |
| `facultyCoordinator` | `string?` | No | Applicable to students |
| `additionalRequirements` | `string?` | No | Special setup notes |
| `requesterId` | `string` | Yes | Auth `uid` |
| `requesterName` | `string` | Yes | Denormalized |
| `requesterRole` | `'student' \| 'faculty' \| 'admin' \| 'superadmin'` | Yes | Server-derived from claim |
| `status` | `'Pending' \| 'Under Review' \| 'Approved' \| 'Rejected' \| 'Cancelled' \| 'Completed'` | Yes | Controlled transitions |
| `facultyReviewed` | `boolean?` | No | `true` after faculty review or if faculty/admin requester |
| `facultyReviewerId` / `facultyReviewerName` / `facultyRecommendation` | `string?` | No | Review audit |
| `decidedById` / `decidedByName` / `decidedAt` | `string?` | No | Admin decision info |
| `rejectionReason` / `rescheduleNote` / `overrideReason` | `string?` | No | Reason metadata |
| `history` | `BookingHistoryEntry[]` | Yes | `{ action, actorId, actorName, actorRole, status, note?, timestamp }` |
| `createdAt` / `updatedAt` | `string` | Yes | ISO-8601 |

### `bookingLocks/{venueId}_{date}` (Internal)
`venueId`, `date`, `version` (`number`), `updatedAt` (`string`). Read & incremented in every booking transaction to eliminate concurrent race conditions.

### `equipment/{equipmentId}`
`id`, `name`, `category`, `venueId`, `venueName`, `condition` (`Operational | Needs Service | Out of Order | Under Maintenance`), `quantity` (`>= 1`), `lastChecked` (`YYYY-MM-DD`), `maintenanceHistory` (`string`), `history` (`{ condition, note, actorId, actorName, timestamp }[]`), `active` (`boolean`), `createdAt`, `updatedAt`.

### `maintenanceTickets/{ticketId}` (Smart Infrastructure Recovery)
`id`, `venueId`, `venueName`, `category` (`Electrical | Furniture | Projector and Display | Audio Systems | Network and Internet | Air Conditioning | Safety Equipment | Other Infrastructure`), `equipmentId?`, `equipmentName`, `issueTitle`, `description`, `priority` (`Low | Medium | High | Critical`), `status` (`Reported | Assigned | In Progress | Resolved | Closed`), `reportedById`, `reportedBy`, `reportedRole`, `assignedTo?`, `assignedToId?`, `resolutionNotes?`, `attachmentName?`, `attachmentUrls` (`string[]`), `blocksVenue` (`boolean`), `history` (`{ status, actorId, actorName, actorRole, note?, timestamp }[]`), `escalatedAt?`, `createdAt`, `updatedAt`.

### `notifications/{notificationId}`
`id`, `userId?` (set for per-user notifications), `targetRoles` (`UserRole[]` — for compatibility & role-scoped queries), `title`, `message`, `type` (`info | success | warning | error`), `notificationType` (domain event enum), `relatedEntityId?`, `read` (`boolean`), `readBy` (`string[]` for role-broadcast items), `dedupeKey?`, `createdAt` (`string`), `createdAtMs` (`number`).

### `announcements/{announcementId}`
`id`, `title`, `content`, `audience` (`All Users | Students & Faculty | Admins Only`), `targetRoles` (`UserRole[]`), `targetDepartments` (`string[]`), `authorId`, `authorName`, `scheduledAt?`, `expiresAt?`, `published` (`boolean`), `notificationDispatched` (`boolean`), `active` (`boolean`), `createdAt`, `updatedAt`.

### `contactInquiries/{inquiryId}`
`id`, `name`, `email`, `subject`, `message`, `status` (`New | In Progress | Resolved`), `handledBy?`, `notes?`, `createdAt`, `updatedAt`.

### `auditLogs/{logId}` (Append-Only)
`id`, `timestamp` (`string`), `timestampMs` (`number`), `actorId`, `actorName`, `actorRole`, `action`, `actionType`, `target`, `affectedCollection`, `affectedDocumentId`, `details`, `previousValues?` (`Record<string, unknown>`), `updatedValues?` (`Record<string, unknown>`).

### `backups/{backupId}`
`id`, `createdAt`, `createdById`, `createdBy`, `scope`, `storagePath`, `sizeBytes`, `sizeLabel`, `collections` (`Record<string, number>`), `status` (`Completed | Failed`).

### `settings/global`
`requireFacultyReviewForStudents` (`boolean`), `maxAdvanceBookingDays` (`number`), `noShowGraceMinutes` (`number`), `allowWeekendBookings` (`boolean`), `institutionName`, `institutionCode`, `updatedAt`, `updatedBy`.

### `permissions/{role}`
`role`, `label`, `canBookVenues`, `canRecommendStudentRequests`, `canApproveBookings`, `canManageVenues`, `canVerifyUsers`, `canManageAdmins`, `canOverrideBookings`, `canConfigureSystem`, `updatedAt`, `updatedBy`.

### `systemStats/public` & `analyticsDaily/{YYYY-MM-DD}`
- `systemStats/public`: `totalVenues`, `availableVenues`, `totalDepartments`, `totalBookings`, `updatedAt`.
- `analyticsDaily/{YYYY-MM-DD}`: daily counts of bookings by status, maintenance tickets, utilization snapshot.

---

## 3. Composite Indexes (`firestore.indexes.json`)

1. `bookings`: `(venueId ASC, date ASC, status ASC)` — fast slot conflict & calendar queries
2. `bookings`: `(requesterId ASC, createdAt DESC)` — Student/Faculty "My Bookings"
3. `bookings`: `(department ASC, date ASC, status ASC)` — Faculty department dashboard
4. `bookings`: `(status ASC, date ASC)` — Admin approval queue & scheduled completion job
5. `bookings`: `(requesterRole ASC, status ASC, createdAt DESC)` — Faculty student-request queue
6. `notifications`: `(userId ASC, createdAtMs DESC)` — Per-user notification feed
7. `notifications`: `(targetRoles CONTAINS, createdAtMs DESC)` — Role-targeted notifications
8. `maintenanceTickets`: `(venueId ASC, status ASC, priority ASC)` — Venue blocking check
9. `maintenanceTickets`: `(status ASC, createdAt DESC)` — Admin/Super Admin maintenance list
10. `announcements`: `(published ASC, active ASC, scheduledAt ASC)` — Scheduled publisher job
11. `auditLogs`: `(actorRole ASC, timestampMs DESC)` — Filtered audit trail
12. `users`: `(role ASC, active ASC, fullName ASC)` — Admin/Super Admin user directory
13. `equipment`: `(venueId ASC, condition ASC)` — Venue equipment readiness
