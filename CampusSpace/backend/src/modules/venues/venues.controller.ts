import { z } from 'zod';
import { requireRole } from '../../middleware/auth';
import { Errors } from '../../shared/errors/AppError';
import { createCallable, ok } from '../../shared/utils/response';
import { idSchema } from '../../shared/validators/schemas';
import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import type { Venue } from '../../shared/types/models';
import { createVenue, deleteVenue, listVenues, updateVenue } from './venues.service';
import { createVenueSchema, listVenuesSchema, updateVenueSchema } from './venues.validators';

export const getVenues = createCallable('getVenues', async (request) => {
  const params = listVenuesSchema.parse(request.data || {});
  // Unauthenticated callers can only see active venues
  if (!request.auth) params.includeInactive = false;
  const venues = await listVenues(params);
  return ok(venues);
});

export const getVenueById = createCallable('getVenueById', async (request) => {
  const { venueId } = z.object({ venueId: idSchema }).parse(request.data);
  const snap = await getDb().collection(COLLECTIONS.VENUES).doc(venueId).get();
  if (!snap.exists) throw Errors.notFound('Venue');
  return ok(snap.data() as Venue);
});

export const addVenue = createCallable('addVenue', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const input = createVenueSchema.parse(request.data);
  const venue = await createVenue(input, actor);
  return ok(venue, 'Venue added successfully.');
});

export const editVenue = createCallable('editVenue', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { venueId, ...updates } = updateVenueSchema.parse(request.data);
  const venue = await updateVenue(venueId, updates, actor);
  return ok(venue, 'Venue updated successfully.');
});

export const removeVenue = createCallable('removeVenue', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { venueId } = z.object({ venueId: idSchema }).parse(request.data);
  await deleteVenue(venueId, actor);
  return ok({ venueId, active: false });
});
