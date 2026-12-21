import type { Booking, Venue } from '@/types';

export interface ComputedTimeSlot {
  startTime: string;
  endTime: string;
  label: string;
  state: 'available' | 'reserved' | 'maintenance' | 'past';
  bookingTitle?: string;
}

export interface VenueAvailabilitySummary {
  effectiveStatus: 'available' | 'reserved' | 'maintenance';
  slots: ComputedTimeSlot[];
  upcomingAvailableSlots: ComputedTimeSlot[];
  nextAvailableSlot: ComputedTimeSlot | null;
  availableCount: number;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return 'All dates';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function toIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.trim().split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function parseOperatingHours(hours: string): { openMin: number; closeMin: number } {
  const parts = hours.split(/–|-/).map((s) => s.trim());
  if (parts.length !== 2) return { openMin: 8 * 60, closeMin: 20 * 60 };
  return {
    openMin: parseMinutes(parts[0]),
    closeMin: parseMinutes(parts[1]),
  };
}

function overlaps(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && startB < endA;
}

/**
 * Deterministically computes time-slot availability for a venue on a given date
 * using operatingHours, maintenance status, existing demo bookings, and current time (for today).
 */
export function computeVenueAvailability(
  venue: Venue,
  bookings: Booking[],
  dateStr: string,
  filterStart?: string,
  filterEnd?: string
): VenueAvailabilitySummary {
  const { openMin, closeMin } = parseOperatingHours(venue.operatingHours);
  const now = new Date();
  const todayIso = toIsoDateLocal(now);
  const isToday = dateStr === todayIso;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const dayBookings = bookings.filter(
    (b) => b.venueId === venue.id && b.date === dateStr && b.status === 'Approved'
  );

  const slots: ComputedTimeSlot[] = [];
  const step = 120;
  for (let start = Math.ceil(openMin / 60) * 60; start + 60 <= closeMin; start += step) {
    const end = Math.min(start + step, closeMin);
    const startTime = formatMinutes(start);
    const endTime = formatMinutes(end);

    if (venue.status === 'Maintenance') {
      slots.push({ startTime, endTime, label: `${startTime} – ${endTime}`, state: 'maintenance' });
      continue;
    }

    const matchingBooking = dayBookings.find((b) =>
      overlaps(startTime, endTime, b.startTime, b.endTime)
    );

    if (matchingBooking) {
      slots.push({
        startTime,
        endTime,
        label: `${startTime} – ${endTime}`,
        state: 'reserved',
        bookingTitle: matchingBooking.eventName,
      });
    } else if (isToday && start <= currentMinutes) {
      slots.push({ startTime, endTime, label: `${startTime} – ${endTime}`, state: 'past' });
    } else {
      slots.push({ startTime, endTime, label: `${startTime} – ${endTime}`, state: 'available' });
    }
  }

  if (venue.status === 'Maintenance') {
    return {
      effectiveStatus: 'maintenance',
      slots,
      upcomingAvailableSlots: [],
      nextAvailableSlot: null,
      availableCount: 0,
    };
  }

  const upcomingAvailableSlots = slots.filter((s) => s.state === 'available');
  const nextAvailableSlot = upcomingAvailableSlots[0] || null;
  const availableCount = upcomingAvailableSlots.length;

  if (filterStart && filterEnd && filterStart < filterEnd) {
    const windowConflict = dayBookings.find((b) =>
      overlaps(filterStart, filterEnd, b.startTime, b.endTime)
    );
    const windowIsPast = isToday && parseMinutes(filterStart) <= currentMinutes;
    return {
      effectiveStatus: windowConflict || windowIsPast ? 'reserved' : 'available',
      slots,
      upcomingAvailableSlots,
      nextAvailableSlot,
      availableCount,
    };
  }

  const effectiveStatus =
    availableCount === 0 || (venue.status === 'Occupied' && !dateStr)
      ? 'reserved'
      : 'available';

  return {
    effectiveStatus,
    slots,
    upcomingAvailableSlots,
    nextAvailableSlot,
    availableCount,
  };
}
