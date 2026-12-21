import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import type { Booking, MaintenanceTicket, UserAccount, Venue } from '../../shared/types/models';

export interface PublicSummary {
  totalVenues: number;
  availableVenues: number;
  totalDepartments: number;
  totalBookings: number;
  updatedAt: string;
}

export interface AnalyticsReport {
  users: {
    total: number;
    students: number;
    faculty: number;
    admins: number;
    superadmins: number;
    active: number;
    unverified: number;
  };
  venues: {
    total: number;
    available: number;
    unavailable: number;
    maintenance: number;
  };
  bookings: {
    total: number;
    pending: number;
    underReview: number;
    approved: number;
    rejected: number;
    cancelled: number;
    completed: number;
  };
  infrastructure: {
    total: number;
    open: number;
    resolved: number;
    byCategory: { category: string; count: number }[];
  };
  mostBookedVenues: { venueId: string; venueName: string; code: string; bookings: number }[];
  departmentUsage: { department: string; requests: number }[];
  bookingTrends: { date: string; count: number }[];
}

export async function refreshPublicSummary(): Promise<PublicSummary> {
  const db = getDb();
  const [venuesSnap, deptsSnap, bookingsSnap] = await Promise.all([
    db.collection(COLLECTIONS.VENUES).get(),
    db.collection(COLLECTIONS.DEPARTMENTS).get(),
    db.collection(COLLECTIONS.BOOKINGS).count().get(),
  ]);

  const activeVenues = venuesSnap.docs
    .map((d) => d.data() as Venue)
    .filter((v) => v.active !== false);
  const availableVenues = activeVenues.filter((v) => v.status === 'Available').length;
  const activeDepts = deptsSnap.docs.filter((d) => (d.data() as { active?: boolean }).active !== false).length;

  const summary: PublicSummary = {
    totalVenues: activeVenues.length,
    availableVenues,
    totalDepartments: activeDepts,
    totalBookings: bookingsSnap.data().count,
    updatedAt: new Date().toISOString(),
  };

  await db.collection(COLLECTIONS.SYSTEM_STATS).doc('public').set(summary);
  return summary;
}

export async function computeAnalyticsReport(params?: {
  fromDate?: string;
  toDate?: string;
}): Promise<AnalyticsReport> {
  const db = getDb();
  const [usersSnap, venuesSnap, bookingsSnap, ticketsSnap] = await Promise.all([
    db.collection(COLLECTIONS.USERS).get(),
    db.collection(COLLECTIONS.VENUES).get(),
    db.collection(COLLECTIONS.BOOKINGS).get(),
    db.collection(COLLECTIONS.MAINTENANCE_TICKETS).get(),
  ]);

  const users = usersSnap.docs.map((d) => d.data() as UserAccount);
  const venues = venuesSnap.docs.map((d) => d.data() as Venue).filter((v) => v.active !== false);
  const allBookings = bookingsSnap.docs.map((d) => d.data() as Booking);
  const bookings = allBookings.filter((b) => {
    if (params?.fromDate && b.date < params.fromDate) return false;
    if (params?.toDate && b.date > params.toDate) return false;
    return true;
  });
  const tickets = ticketsSnap.docs.map((d) => d.data() as MaintenanceTicket);

  const venueCounts = new Map<string, number>();
  const deptCounts = new Map<string, number>();
  const trendCounts = new Map<string, number>();

  for (const b of bookings) {
    venueCounts.set(b.venueId, (venueCounts.get(b.venueId) || 0) + 1);
    deptCounts.set(b.department, (deptCounts.get(b.department) || 0) + 1);
    trendCounts.set(b.date, (trendCounts.get(b.date) || 0) + 1);
  }

  const catCounts = new Map<string, number>();
  for (const t of tickets) {
    const key = t.category || 'Other Infrastructure';
    catCounts.set(key, (catCounts.get(key) || 0) + 1);
  }

  const mostBookedVenues = venues
    .map((v) => ({
      venueId: v.id,
      venueName: v.name,
      code: v.code,
      bookings: venueCounts.get(v.id) || 0,
    }))
    .sort((a, b) => b.bookings - a.bookings);

  const departmentUsage = Array.from(deptCounts.entries())
    .map(([department, requests]) => ({ department, requests }))
    .sort((a, b) => b.requests - a.requests);

  const bookingTrends = Array.from(trendCounts.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    users: {
      total: users.length,
      students: users.filter((u) => u.role === 'student').length,
      faculty: users.filter((u) => u.role === 'faculty').length,
      admins: users.filter((u) => u.role === 'admin').length,
      superadmins: users.filter((u) => u.role === 'superadmin').length,
      active: users.filter((u) => u.active).length,
      unverified: users.filter((u) => !u.verified).length,
    },
    venues: {
      total: venues.length,
      available: venues.filter((v) => v.status === 'Available').length,
      unavailable: venues.filter((v) => v.status !== 'Available').length,
      maintenance: venues.filter((v) => v.status === 'Maintenance').length,
    },
    bookings: {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'Pending').length,
      underReview: bookings.filter((b) => b.status === 'Under Review').length,
      approved: bookings.filter((b) => b.status === 'Approved').length,
      rejected: bookings.filter((b) => b.status === 'Rejected').length,
      cancelled: bookings.filter((b) => b.status === 'Cancelled').length,
      completed: bookings.filter((b) => b.status === 'Completed').length,
    },
    infrastructure: {
      total: tickets.length,
      open: tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length,
      resolved: tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length,
      byCategory: Array.from(catCounts.entries()).map(([category, count]) => ({ category, count })),
    },
    mostBookedVenues,
    departmentUsage,
    bookingTrends,
  };
}
