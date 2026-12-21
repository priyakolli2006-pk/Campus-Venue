import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type { Announcement, AuthContextUser, UserRole } from '../../shared/types/models';
import { buildShortId, cleanString } from '../../shared/utils/sanitize';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';

function rolesForAudience(audience: Announcement['audience']): UserRole[] {
  if (audience === 'Students & Faculty') return ['student', 'faculty'];
  if (audience === 'Admins Only') return ['admin', 'superadmin'];
  return ['student', 'faculty', 'admin', 'superadmin'];
}

export async function createAnnouncement(
  data: {
    title: string;
    content: string;
    audience: Announcement['audience'];
    targetRoles?: UserRole[];
    targetDepartments?: string[];
    scheduledAt?: string;
    expiresAt?: string;
  },
  actor: AuthContextUser
): Promise<Announcement> {
  const db = getDb();
  const id = buildShortId('ANN');
  const now = new Date().toISOString();
  const isScheduledFuture = Boolean(data.scheduledAt && data.scheduledAt > now);
  const targetRoles =
    data.targetRoles && data.targetRoles.length > 0
      ? data.targetRoles
      : rolesForAudience(data.audience);

  const announcement: Announcement = {
    id,
    title: cleanString(data.title),
    content: cleanString(data.content),
    audience: data.audience,
    targetRoles,
    targetDepartments: data.targetDepartments || [],
    authorId: actor.uid,
    authorName: actor.fullName,
    scheduledAt: data.scheduledAt,
    expiresAt: data.expiresAt,
    published: !isScheduledFuture,
    notificationDispatched: false,
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(COLLECTIONS.ANNOUNCEMENTS).doc(id).set(announcement);

  if (announcement.published) {
    await createNotification({
      targetRoles,
      title: 'New Campus Announcement',
      message: announcement.title,
      type: 'info',
      notificationType: 'ANNOUNCEMENT',
      relatedEntityId: id,
      dedupeKey: `ann_pub_${id}`,
    });
    await db
      .collection(COLLECTIONS.ANNOUNCEMENTS)
      .doc(id)
      .update({ notificationDispatched: true });
    announcement.notificationDispatched = true;
  }

  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: isScheduledFuture ? 'SCHEDULED_ANNOUNCEMENT' : 'PUBLISHED_ANNOUNCEMENT',
    target: announcement.title,
    affectedCollection: COLLECTIONS.ANNOUNCEMENTS,
    affectedDocumentId: id,
    details: `Audience: ${announcement.audience}.`,
    updatedValues: { published: announcement.published, scheduledAt: announcement.scheduledAt },
  });

  return announcement;
}

export async function updateAnnouncement(
  announcementId: string,
  updates: {
    title?: string;
    content?: string;
    audience?: Announcement['audience'];
    targetRoles?: UserRole[];
    expiresAt?: string | null;
    active?: boolean;
  },
  actor: AuthContextUser
): Promise<Announcement> {
  const ref = getDb().collection(COLLECTIONS.ANNOUNCEMENTS).doc(announcementId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Announcement');
  const prev = snap.data() as Announcement;

  const patch: Partial<Announcement> = { updatedAt: new Date().toISOString() };
  if (updates.title !== undefined) patch.title = cleanString(updates.title);
  if (updates.content !== undefined) patch.content = cleanString(updates.content);
  if (updates.audience !== undefined) {
    patch.audience = updates.audience;
    patch.targetRoles = updates.targetRoles || rolesForAudience(updates.audience);
  } else if (updates.targetRoles !== undefined) {
    patch.targetRoles = updates.targetRoles;
  }
  if (updates.expiresAt === null) {
    patch.expiresAt = '';
  } else if (updates.expiresAt !== undefined) {
    patch.expiresAt = updates.expiresAt;
  }
  if (updates.active !== undefined) patch.active = updates.active;

  await ref.update(patch);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_ANNOUNCEMENT',
    target: prev.title,
    affectedCollection: COLLECTIONS.ANNOUNCEMENTS,
    affectedDocumentId: announcementId,
    details: `Updated announcement${updates.active !== undefined ? ` (active=${updates.active})` : ''}.`,
  });

  return { ...prev, ...patch };
}

export async function deleteAnnouncement(
  announcementId: string,
  actor: AuthContextUser
): Promise<void> {
  const ref = getDb().collection(COLLECTIONS.ANNOUNCEMENTS).doc(announcementId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Announcement');
  const prev = snap.data() as Announcement;

  await ref.delete();
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'DELETED_ANNOUNCEMENT',
    target: prev.title,
    affectedCollection: COLLECTIONS.ANNOUNCEMENTS,
    affectedDocumentId: announcementId,
    details: 'Deleted announcement.',
  });
}

export async function listAnnouncementsForUser(actor: AuthContextUser): Promise<Announcement[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.ANNOUNCEMENTS)
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get();
  const now = new Date().toISOString();
  const all = snap.docs.map((d) => d.data() as Announcement);

  if (actor.role === 'admin' || actor.role === 'superadmin') return all;
  return all.filter(
    (a) =>
      a.active &&
      a.published &&
      a.targetRoles.includes(actor.role) &&
      (!a.expiresAt || a.expiresAt >= now) &&
      (!a.targetDepartments ||
        a.targetDepartments.length === 0 ||
        a.targetDepartments.includes(actor.department))
  );
}
