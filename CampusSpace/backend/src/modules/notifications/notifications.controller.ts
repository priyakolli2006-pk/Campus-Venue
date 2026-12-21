import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import { idSchema } from '../../shared/validators/schemas';
import {
  deleteNotification,
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.service';

const notificationIdSchema = z.object({ notificationId: idSchema });

export const getMyNotifications = createCallable('getMyNotifications', async (request) => {
  const user = await requireAuth(request);
  const limit =
    typeof (request.data as { limit?: unknown } | undefined)?.limit === 'number'
      ? Math.min(100, Math.max(1, (request.data as { limit: number }).limit))
      : 50;
  const items = await listUserNotifications(user, limit);
  return ok(items);
});

export const markNotificationAsRead = createCallable('markNotificationAsRead', async (request) => {
  const user = await requireAuth(request);
  const { notificationId } = notificationIdSchema.parse(request.data);
  await markNotificationRead(notificationId, user);
  return ok({ notificationId, read: true });
});

export const markAllNotificationsAsRead = createCallable(
  'markAllNotificationsAsRead',
  async (request) => {
    const user = await requireAuth(request);
    const updatedCount = await markAllNotificationsRead(user);
    return ok({ updatedCount });
  }
);

export const removeNotification = createCallable('removeNotification', async (request) => {
  const user = await requireAuth(request);
  const { notificationId } = notificationIdSchema.parse(request.data);
  await deleteNotification(notificationId, user);
  return ok({ notificationId, deleted: true });
});
