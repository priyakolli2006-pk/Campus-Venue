import { COLLECTIONS } from '../../config/constants';
import { getAdminStorage, getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type {
  AuthContextUser,
  BackupSnapshot,
  RolePermission,
  SystemSettings,
  UserRole,
} from '../../shared/types/models';
import { appendAuditLog } from '../auditLogs/auditLogs.service';

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  requireFacultyReviewForStudents: true,
  maxAdvanceBookingDays: 45,
  noShowGraceMinutes: 15,
  allowWeekendBookings: false,
  institutionName: 'CampusSpace Institution',
  institutionCode: 'CS-2026',
};

const BACKUP_COLLECTIONS: ReadonlyArray<string> = [
  COLLECTIONS.USERS,
  COLLECTIONS.DEPARTMENTS,
  COLLECTIONS.BUILDINGS,
  COLLECTIONS.VENUES,
  COLLECTIONS.BOOKINGS,
  COLLECTIONS.EQUIPMENT,
  COLLECTIONS.MAINTENANCE_TICKETS,
  COLLECTIONS.ANNOUNCEMENTS,
  COLLECTIONS.SETTINGS,
  COLLECTIONS.PERMISSIONS,
  COLLECTIONS.AUDIT_LOGS,
];

export async function getSystemSettings(): Promise<SystemSettings> {
  const snap = await getDb().collection(COLLECTIONS.SETTINGS).doc('global').get();
  if (!snap.exists) return DEFAULT_SYSTEM_SETTINGS;
  return { ...DEFAULT_SYSTEM_SETTINGS, ...(snap.data() as Partial<SystemSettings>) };
}

export async function updateSystemSettings(
  updates: Partial<SystemSettings>,
  actor: AuthContextUser
): Promise<SystemSettings> {
  const ref = getDb().collection(COLLECTIONS.SETTINGS).doc('global');
  const prev = await getSystemSettings();
  const next: SystemSettings = {
    ...prev,
    ...updates,
    updatedAt: new Date().toISOString(),
    updatedBy: actor.fullName,
  };
  await ref.set(next, { merge: true });

  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_SYSTEM_SETTINGS',
    target: 'Global Policy',
    affectedCollection: COLLECTIONS.SETTINGS,
    affectedDocumentId: 'global',
    details: 'Modified institutional booking settings.',
    previousValues: prev as unknown as Record<string, unknown>,
    updatedValues: updates as unknown as Record<string, unknown>,
  });

  return next;
}

export async function updateRolePermissions(
  role: UserRole,
  updates: Partial<Omit<RolePermission, 'role' | 'label' | 'updatedAt' | 'updatedBy'>>,
  actor: AuthContextUser
): Promise<RolePermission> {
  if (role === 'superadmin') {
    throw Errors.invalidInput('Super Admin permissions are locked to prevent system lockout.');
  }

  const ref = getDb().collection(COLLECTIONS.PERMISSIONS).doc(role);
  const snap = await ref.get();
  const prev = snap.exists ? (snap.data() as Partial<RolePermission>) : {};
  const labelMap: Record<UserRole, string> = {
    student: 'Student (View Only)',
    faculty: 'Faculty',
    coordinator: 'Coordinator / HOD',
    maintenance: 'Maintenance Staff',
    admin: 'Admin',
    superadmin: 'Super Admin',
  };

  const next: RolePermission = {
    role,
    label: labelMap[role],
    canBookVenues: updates.canBookVenues ?? prev.canBookVenues ?? (role === 'student' || role === 'faculty' || role === 'admin'),
    canRecommendStudentRequests: updates.canRecommendStudentRequests ?? prev.canRecommendStudentRequests ?? (role === 'faculty' || role === 'admin'),
    canApproveBookings: updates.canApproveBookings ?? prev.canApproveBookings ?? role === 'admin',
    canManageVenues: updates.canManageVenues ?? prev.canManageVenues ?? role === 'admin',
    canVerifyUsers: updates.canVerifyUsers ?? prev.canVerifyUsers ?? role === 'admin',
    canManageAdmins: updates.canManageAdmins ?? prev.canManageAdmins ?? false,
    canOverrideBookings: updates.canOverrideBookings ?? prev.canOverrideBookings ?? false,
    canConfigureSystem: updates.canConfigureSystem ?? prev.canConfigureSystem ?? false,
    updatedAt: new Date().toISOString(),
    updatedBy: actor.fullName,
  };

  await ref.set(next, { merge: true });
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_ROLE_PERMISSIONS',
    target: `Role: ${role}`,
    affectedCollection: COLLECTIONS.PERMISSIONS,
    affectedDocumentId: role,
    details: 'Updated configurable RBAC flags.',
    previousValues: prev as Record<string, unknown>,
    updatedValues: updates as Record<string, unknown>,
  });
  return next;
}

/**
 * Creates a REAL Firestore backup snapshot serialized to JSON and stored in
 * Firebase Cloud Storage under private path backups/{id}.json.
 */
export async function createFirestoreBackup(actor: AuthContextUser): Promise<BackupSnapshot> {
  const db = getDb();
  const id = `BKP-${new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)}`;
  const storagePath = `backups/${id}.json`;
  const now = new Date().toISOString();

  const payload: Record<string, Record<string, unknown>[]> = {};
  const counts: Record<string, number> = {};

  for (const col of BACKUP_COLLECTIONS) {
    const snap = await db.collection(col).get();
    payload[col] = snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
    counts[col] = snap.size;
  }

  const jsonBuffer = Buffer.from(JSON.stringify({ exportedAt: now, exportedBy: actor.fullName, data: payload }), 'utf8');
  const sizeBytes = jsonBuffer.byteLength;
  const sizeLabel =
    sizeBytes >= 1024 * 1024
      ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB (JSON)`
      : `${(sizeBytes / 1024).toFixed(1)} KB (JSON)`;

  const bucket = getAdminStorage().bucket();
  await bucket.file(storagePath).save(jsonBuffer, {
    contentType: 'application/json',
    metadata: {
      backupId: id,
      createdBy: actor.uid,
    },
  });

  const snapshot: BackupSnapshot = {
    id,
    createdAt: now,
    createdById: actor.uid,
    createdBy: actor.fullName,
    scope: 'Full Firestore Export (All Operational Collections & Audit Logs)',
    storagePath,
    sizeBytes,
    sizeLabel,
    collections: counts,
    status: 'Completed',
  };

  await db.collection(COLLECTIONS.BACKUPS).doc(id).set(snapshot);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'BACKUP_CREATED',
    target: id,
    affectedCollection: COLLECTIONS.BACKUPS,
    affectedDocumentId: id,
    details: `Exported ${Object.values(counts).reduce((a, b) => a + b, 0)} documents (${sizeLabel}).`,
    updatedValues: counts,
  });

  return snapshot;
}

export async function listBackups(): Promise<BackupSnapshot[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.BACKUPS)
    .orderBy('createdAt', 'desc')
    .limit(50)
    .get();
  return snap.docs.map((d) => d.data() as BackupSnapshot);
}
