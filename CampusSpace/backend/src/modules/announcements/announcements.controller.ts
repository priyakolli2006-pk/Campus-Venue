import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import { idSchema } from '../../shared/validators/schemas';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncementsForUser,
  updateAnnouncement,
} from './announcements.service';
import { createAnnouncementSchema, updateAnnouncementSchema } from './announcements.validators';

export const getAnnouncements = createCallable('getAnnouncements', async (request) => {
  const actor = await requireAuth(request);
  const items = await listAnnouncementsForUser(actor);
  return ok(items);
});

export const addAnnouncement = createCallable('addAnnouncement', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const input = createAnnouncementSchema.parse(request.data);
  const ann = await createAnnouncement(input, actor);
  return ok(ann, ann.published ? 'Announcement published.' : 'Announcement scheduled.');
});

export const editAnnouncement = createCallable('editAnnouncement', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { announcementId, ...updates } = updateAnnouncementSchema.parse(request.data);
  const ann = await updateAnnouncement(announcementId, updates, actor);
  return ok(ann, 'Announcement updated.');
});

export const removeAnnouncement = createCallable('removeAnnouncement', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { announcementId } = z.object({ announcementId: idSchema }).parse(request.data);
  await deleteAnnouncement(announcementId, actor);
  return ok({ announcementId, deleted: true });
});
