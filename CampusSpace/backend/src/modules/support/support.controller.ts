import { z } from 'zod';
import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { enforceRateLimit } from '../../middleware/rateLimit';
import { requireRole } from '../../middleware/auth';
import type { ContactInquiry } from '../../shared/types/models';
import { createCallable, ok } from '../../shared/utils/response';
import { cleanString, normalizeEmail } from '../../shared/utils/sanitize';
import { emailSchema, idSchema } from '../../shared/validators/schemas';
import { createNotification } from '../notifications/notifications.service';

const submitInquirySchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(120),
  email: emailSchema,
  subject: z.string().trim().min(3, 'Subject is required.').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2000),
});

export const submitContactInquiry = createCallable('submitContactInquiry', async (request) => {
  const input = submitInquirySchema.parse(request.data);
  const email = normalizeEmail(input.email);
  await enforceRateLimit(`contact_${email}`, 5, 60 * 60 * 1000);

  const db = getDb();
  const ref = db.collection(COLLECTIONS.CONTACT_INQUIRIES).doc();
  const now = new Date().toISOString();
  const inquiry: ContactInquiry = {
    id: ref.id,
    name: cleanString(input.name),
    email,
    subject: cleanString(input.subject),
    message: cleanString(input.message),
    status: 'New',
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(inquiry);
  await createNotification({
    targetRoles: ['admin', 'superadmin'],
    title: 'New Contact Inquiry',
    message: `${inquiry.name} submitted an inquiry: "${inquiry.subject}".`,
    type: 'info',
    notificationType: 'ANNOUNCEMENT',
    relatedEntityId: inquiry.id,
  });

  return ok({ id: inquiry.id }, 'Your inquiry has been submitted successfully.');
});

export const getContactInquiries = createCallable('getContactInquiries', async (request) => {
  await requireRole(request, ['admin', 'superadmin']);
  const snap = await getDb()
    .collection(COLLECTIONS.CONTACT_INQUIRIES)
    .orderBy('createdAt', 'desc')
    .limit(200)
    .get();
  return ok(snap.docs.map((d) => d.data() as ContactInquiry));
});

export const updateContactInquiryStatus = createCallable(
  'updateContactInquiryStatus',
  async (request) => {
    const actor = await requireRole(request, ['admin', 'superadmin']);
    const input = z
      .object({
        inquiryId: idSchema,
        status: z.enum(['New', 'In Progress', 'Resolved']),
        notes: z.string().trim().max(500).optional(),
      })
      .parse(request.data);
    await getDb()
      .collection(COLLECTIONS.CONTACT_INQUIRIES)
      .doc(input.inquiryId)
      .update({
        status: input.status,
        handledBy: actor.fullName,
        notes: input.notes,
        updatedAt: new Date().toISOString(),
      });
    return ok({ inquiryId: input.inquiryId, status: input.status });
  }
);
