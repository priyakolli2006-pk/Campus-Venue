import { FieldValue } from 'firebase-admin/firestore';
import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type {
  AppNotification,
  AuthContextUser,
  NotificationType,
  UserRole,
} from '../../shared/types/models';

export interface CreateNotificationInput {
  userId?: string;
  targetRoles: UserRole[];
  title: string;
  message: string;
  type: AppNotification['type'];
  notificationType: NotificationType;
  relatedEntityId?: string;
  dedupeKey?: string;
}

/**
 * Persists a permanent system notification in Firestore.
 * Uses deterministic doc ID when dedupeKey is provided to prevent duplicate notifications.
 * IMPORTANT: Temporary auth toast messages must NEVER call this function.
 */
export async function createNotification(
  input: CreateNotificationInput
): Promise<AppNotification | null> {
  const db = getDb();
  const safeDocId = input.dedupeKey
    ? input.dedupeKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 140)
    : undefined;
  const ref = safeDocId
    ? db.collection(COLLECTIONS.NOTIFICATIONS).doc(safeDocId)
    : db.collection(COLLECTIONS.NOTIFICATIONS).doc();

  const now = Date.now();
  const notification: AppNotification = {
    id: ref.id,
    userId: input.userId,
    targetRoles: input.targetRoles,
    title: input.title,
    message: input.message,
    type: input.type,
    notificationType: input.notificationType,
    relatedEntityId: input.relatedEntityId,
    read: false,
    readBy: [],
    dedupeKey: input.dedupeKey,
    createdAt: new Date(now).toISOString(),
    createdAtMs: now,
  };

  if (safeDocId) {
    try {
      await ref.create(notification);
      return notification;
    } catch (err: unknown) {
      const code = (err as { code?: number | string })?.code;
      if (code === 6 || code === 'already-exists') {
        return null; // Deduplicated cleanly
      }
      throw err;
    }
  }

  await ref.set(notification);
  return notification;
}

export async function listUserNotifications(
  user: AuthContextUser,
  limitCount = 50
): Promise<AppNotification[]> {
  const db = getDb();
  const [directSnap, roleSnap] = await Promise.all([
    db
      .collection(COLLECTIONS.NOTIFICATIONS)
      .where('userId', '==', user.uid)
      .orderBy('createdAtMs', 'desc')
      .limit(limitCount)
      .get(),
    db
      .collection(COLLECTIONS.NOTIFICATIONS)
      .where('targetRoles', 'array-contains', user.role)
      .orderBy('createdAtMs', 'desc')
      .limit(limitCount)
      .get(),
  ]);

  const map = new Map<string, AppNotification>();
  for (const doc of directSnap.docs) {
    const n = doc.data() as AppNotification;
    map.set(n.id, n);
  }
  for (const doc of roleSnap.docs) {
    const n = doc.data() as AppNotification;
    if (n.userId && n.userId !== user.uid) continue;
    map.set(n.id, {
      ...n,
      read: n.read || (n.readBy || []).includes(user.uid),
    });
  }

  return Array.from(map.values())
    .sort((a, b) => b.createdAtMs - a.createdAtMs)
    .slice(0, limitCount);
}

export async function markNotificationRead(
  notificationId: string,
  user: AuthContextUser
): Promise<void> {
  const ref = getDb().collection(COLLECTIONS.NOTIFICATIONS).doc(notificationId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Notification');

  const n = snap.data() as AppNotification;
  if (n.userId) {
    if (n.userId !== user.uid && user.role !== 'superadmin') {
      throw Errors.forbidden('Cannot modify another user notification.');
    }
    await ref.update({ read: true });
    return;
  }

  if (!n.targetRoles.includes(user.role) && user.role !== 'superadmin') {
    throw Errors.forbidden('Cannot modify this notification.');
  }
  await ref.update({ readBy: FieldValue.arrayUnion(user.uid) });
}

export async function markAllNotificationsRead(user: AuthContextUser): Promise<number> {
  const db = getDb();
  const list = await listUserNotifications(user, 100);
  const unread = list.filter((n) => !n.read);
  if (unread.length === 0) return 0;

  const batch = db.batch();
  for (const n of unread) {
    const ref = db.collection(COLLECTIONS.NOTIFICATIONS).doc(n.id);
    if (n.userId === user.uid) {
      batch.update(ref, { read: true });
    } else if (!n.userId) {
      batch.update(ref, { readBy: FieldValue.arrayUnion(user.uid) });
    }
  }
  await batch.commit();
  return unread.length;
}

export async function deleteNotification(
  notificationId: string,
  user: AuthContextUser
): Promise<void> {
  const ref = getDb().collection(COLLECTIONS.NOTIFICATIONS).doc(notificationId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Notification');

  const n = snap.data() as AppNotification;
  if (n.userId === user.uid || user.role === 'superadmin' || user.role === 'admin') {
    await ref.delete();
    return;
  }
  throw Errors.forbidden('You do not have permission to delete this notification.');
}
