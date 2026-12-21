import type { Booking, Venue } from '@/types';

export interface SlotRecommendation {
  id: string;
  kind: 'same_venue_new_time' | 'alt_venue_same_time' | 'alt_venue_new_time';
  venueId: string;
  venueName: string;
  date: string;
  startTime: string;
  endTime: string;
  score: number;
  reason: string;
}

export interface ConflictPair {
  incoming: Booking;
  conflictWith: Booking;
  overlapType: 'Exact Overlap' | 'Partial Overlap';
  fcfsWinnerId: string;
  recommendations: SlotRecommendation[];
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.trim().split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function timesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return toMinutes(aStart) < toMinutes(bEnd) && toMinutes(bStart) < toMinutes(aEnd);
}

function parseHours(hours: string): { open: number; close: number } {
  const parts = hours.split(/–|-/).map((p) => p.trim());
  if (parts.length !== 2) return { open: 8 * 60, close: 20 * 60 };
  return { open: toMinutes(parts[0]), close: toMinutes(parts[1]) };
}

function equipmentScore(venue: Venue, required: string[]): number {
  if (required.length === 0) return 1;
  const hay = [...venue.equipment, ...venue.facilities].map((s) => s.toLowerCase());
  const hits = required.filter((req) =>
    hay.some((item) => item.includes(req.toLowerCase()) || req.toLowerCase().includes(item))
  ).length;
  return hits / required.length;
}

function isVenueSlotFree(
  venue: Venue,
  date: string,
  startTime: string,
  endTime: string,
  bookings: Booking[],
  excludeId?: string
): boolean {
  if (venue.status === 'Maintenance') return false;
  const { open, close } = parseHours(venue.operatingHours);
  if (toMinutes(startTime) < open || toMinutes(endTime) > close) return false;
  return !bookings.some(
    (b) =>
      b.id !== excludeId &&
      b.venueId === venue.id &&
      b.date === date &&
      b.status === 'Approved' &&
      timesOverlap(startTime, endTime, b.startTime, b.endTime)
  );
}

/**
 * Generates deterministically ranked alternative venue/time recommendations
 * for a conflicting or blocked booking request.
 */
export function recommendAlternatives(
  request: Booking,
  venues: Venue[],
  bookings: Booking[]
): SlotRecommendation[] {
  const recs: SlotRecommendation[] = [];
  const duration = Math.max(30, toMinutes(request.endTime) - toMinutes(request.startTime));
  const reqVenue = venues.find((v) => v.id === request.venueId);

  // 1. Same venue, nearest available time on the same date
  if (reqVenue && reqVenue.status !== 'Maintenance') {
    const { open, close } = parseHours(reqVenue.operatingHours);
    let found = false;
    for (let start = open; start + duration <= close && !found; start += 30) {
      const s = toHHMM(start);
      const e = toHHMM(start + duration);
      if (s === request.startTime && e === request.endTime) continue;
      if (isVenueSlotFree(reqVenue, request.date, s, e, bookings, request.id)) {
        const dist = Math.abs(start - toMinutes(request.startTime));
        recs.push({
          id: `REC-SV-${reqVenue.id}-${s}`,
          kind: 'same_venue_new_time',
          venueId: reqVenue.id,
          venueName: reqVenue.name,
          date: request.date,
          startTime: s,
          endTime: e,
          score: Math.max(60, 96 - Math.floor(dist / 30) * 4),
          reason: `Same venue (${reqVenue.code}), nearest open ${duration}-min slot.`,
        });
        found = true;
      }
    }
  }

  // 2. Alternative suitable venue at the exact requested time
  const altCandidates = venues
    .filter((v) => v.id !== request.venueId && v.capacity >= request.expectedParticipants)
    .map((v) => ({
      venue: v,
      eq: equipmentScore(v, request.requiredEquipment),
      capFit: Math.abs(v.capacity - request.expectedParticipants),
    }))
    .sort((a, b) => b.eq - a.eq || a.capFit - b.capFit);

  for (const cand of altCandidates) {
    if (
      isVenueSlotFree(
        cand.venue,
        request.date,
        request.startTime,
        request.endTime,
        bookings,
        request.id
      )
    ) {
      recs.push({
        id: `REC-AV-${cand.venue.id}-${request.startTime}`,
        kind: 'alt_venue_same_time',
        venueId: cand.venue.id,
        venueName: cand.venue.name,
        date: request.date,
        startTime: request.startTime,
        endTime: request.endTime,
        score: Math.round(78 + cand.eq * 20),
        reason: `Capacity ${cand.venue.capacity} (>= ${request.expectedParticipants}), ${Math.round(
          cand.eq * 100
        )}% equipment match, exact requested time.`,
      });
      if (recs.filter((r) => r.kind === 'alt_venue_same_time').length >= 2) break;
    }
  }

  // 3. Alternative venue + alternative time if fewer than 2 options found
  if (recs.length < 2) {
    for (const cand of altCandidates) {
      const { open, close } = parseHours(cand.venue.operatingHours);
      for (let start = open; start + duration <= close; start += 60) {
        const s = toHHMM(start);
        const e = toHHMM(start + duration);
        if (isVenueSlotFree(cand.venue, request.date, s, e, bookings, request.id)) {
          recs.push({
            id: `REC-AVT-${cand.venue.id}-${s}`,
            kind: 'alt_venue_new_time',
            venueId: cand.venue.id,
            venueName: cand.venue.name,
            date: request.date,
            startTime: s,
            endTime: e,
            score: 65,
            reason: `Alternative venue (${cand.venue.code}, ${cand.venue.capacity} seats) with open ${s}–${e} slot.`,
          });
          break;
        }
      }
      if (recs.length >= 3) break;
    }
  }

  return recs.sort((a, b) => b.score - a.score);
}

/**
 * Detects overlapping pending/under-review requests against confirmed bookings
 * and other pending requests on the same venue & date.
 */
export function detectSchedulingConflicts(
  bookings: Booking[],
  venues: Venue[]
): ConflictPair[] {
  const pending = bookings.filter((b) => b.status === 'Pending' || b.status === 'Under Review');
  const pairs: ConflictPair[] = [];

  for (const incoming of pending) {
    const confirmedHit = bookings.find(
      (b) =>
        b.id !== incoming.id &&
        b.venueId === incoming.venueId &&
        b.date === incoming.date &&
        b.status === 'Approved' &&
        timesOverlap(incoming.startTime, incoming.endTime, b.startTime, b.endTime)
    );

    const peerHit = !confirmedHit
      ? pending.find(
          (b) =>
            b.id > incoming.id &&
            b.venueId === incoming.venueId &&
            b.date === incoming.date &&
            timesOverlap(incoming.startTime, incoming.endTime, b.startTime, b.endTime)
        )
      : undefined;

    const target = confirmedHit || peerHit;
    if (!target) continue;

    const isExact =
      incoming.startTime === target.startTime && incoming.endTime === target.endTime;
    const fcfsWinnerId =
      target.status === 'Approved'
        ? target.id
        : incoming.createdAt.localeCompare(target.createdAt) <= 0
        ? incoming.id
        : target.id;

    pairs.push({
      incoming,
      conflictWith: target,
      overlapType: isExact ? 'Exact Overlap' : 'Partial Overlap',
      fcfsWinnerId,
      recommendations: recommendAlternatives(incoming, venues, bookings),
    });
  }

  return pairs;
}
