import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  LayoutDashboard,
<<<<<<< Updated upstream
=======
  ListChecks,
>>>>>>> Stashed changes
  Search,
  User,
} from 'lucide-react';
import { DashboardLayout, type SidebarGroup } from '@/layouts/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { Modal } from '@/components/common/Modal';
import { formatReadableDate, toIsoDateLocal } from '@/utils/availability';
import type { Booking, UserAccount, Venue } from '@/types';

const STUDENT_GROUPS: SidebarGroup[] = [
  {
    heading: 'Workspace',
    items: [
<<<<<<< Updated upstream
      { label: 'Dashboard', to: '/student', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ],
  },
  {
    heading: 'Campus Venues',
    items: [
      { label: 'Explore Venues', to: '/student/venues', icon: <Compass className="w-4 h-4" /> },
      { label: 'Availability', to: '/student/calendar', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Campus Events', to: '/student/events', icon: <CalendarCheck className="w-4 h-4" /> },
=======
      { label: 'Overview', to: '/student', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
      { label: 'My Allocated Slots', to: '/student/allocations', icon: <ListChecks className="w-4 h-4" /> },
      { label: 'My Schedule', to: '/student/schedule', icon: <Calendar className="w-4 h-4" /> },
>>>>>>> Stashed changes
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Notifications', to: '/student/notifications', icon: <Bell className="w-4 h-4" /> },
      { label: 'My Profile', to: '/student/profile', icon: <User className="w-4 h-4" /> },
      { label: 'Help & Support', to: '/student/help', icon: <HelpCircle className="w-4 h-4" /> },
    ],
  },
];

export const StudentLayout: React.FC = () => (
  <DashboardLayout
    roleLabel="Student"
    sidebarGroups={STUDENT_GROUPS}
    notificationsPath="/student/notifications"
    profilePath="/student/profile"
    venuesPath="/student/allocations"
  />
);

/**
 * Returns only staff-assigned/confirmed allocations scoped strictly to the
 * authenticated student or their authorized department.
 * Excludes unrelated groups' private requests and pending unapproved bookings.
 */
function getStudentAllocations(bookings: Booking[], user: UserAccount | null): Booking[] {
  if (!user) return [];
  return bookings
    .filter((b) => b.status === 'Approved' || b.status === 'Completed' || b.status === 'Cancelled')
    .filter((b) => b.requesterId === user.id || b.department === user.department)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
}

function getAllocationStatusText(status: Booking['status']): { label: string; dot: string } {
  if (status === 'Approved') return { label: 'Allocated', dot: 'bg-[#16A34A]' };
  if (status === 'Completed') return { label: 'Completed', dot: 'bg-[#64746B]' };
  if (status === 'Cancelled') return { label: 'Cancelled', dot: 'bg-[#DC2626]' };
  return { label: status, dot: 'bg-[#D97706]' };
}

function formatVenueLocation(venue?: Venue): { block: string; floorRoom: string } {
  if (!venue) return { block: 'Campus Block', floorRoom: '—' };
  const parts = [venue.floor, venue.code].filter(Boolean);
  return {
    block: venue.building,
    floorRoom: parts.length > 0 ? parts.join(' · ') : '—',
  };
}

const AllocationDetailModal: React.FC<{
  booking: Booking | null;
  venue?: Venue;
  onClose: () => void;
}> = ({ booking, venue, onClose }) => {
  const loc = formatVenueLocation(venue);
  const statusInfo = booking ? getAllocationStatusText(booking.status) : null;

  return (
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      title={booking ? booking.eventName : ''}
    >
      {booking && statusInfo && (
        <div className="space-y-3 text-[13.5px] text-[#64746B]">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E2E5DC]">
            <span className={`w-2 h-2 rounded-full ${statusInfo.dot}`} />
            <span className="font-semibold text-[#183A37]">{statusInfo.label}</span>
            <span className="ml-auto font-mono text-[12px] text-[#64746B]">{booking.id}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Assigned Venue</p>
              <p className="text-[#183A37] font-medium mt-0.5">{booking.venueName}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Campus Block</p>
              <p className="text-[#183A37] font-medium mt-0.5">{loc.block}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Floor &amp; Room</p>
              <p className="text-[#183A37] font-medium mt-0.5">{loc.floorRoom}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Date &amp; Time</p>
              <p className="text-[#183A37] font-medium mt-0.5">
                {formatReadableDate(booking.date)} · {booking.startTime}–{booking.endTime}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Faculty / Coordinator</p>
              <p className="text-[#183A37] font-medium mt-0.5">
                {booking.facultyCoordinator || booking.requesterName}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Department</p>
              <p className="text-[#183A37] font-medium mt-0.5">{booking.department}</p>
            </div>
          </div>
          {booking.purpose && (
            <div className="pt-2 border-t border-[#E2E5DC]">
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">Session Notes</p>
              <p className="text-[#183A37] mt-0.5">{booking.purpose}</p>
            </div>
          )}
          <p className="text-[11.5px] text-[#64746B] pt-1">
            Read-only allocation. Contact your faculty coordinator or department office for schedule changes.
          </p>
        </div>
      )}
    </Modal>
  );
};

export const StudentOverviewPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings, notifications } = useCampusData();
  const [selectedAllocation, setSelectedAllocation] = useState<Booking | null>(null);

  const todayIso = toIsoDateLocal(new Date());
  const allocations = useMemo(
    () => getStudentAllocations(bookings, currentUser),
    [bookings, currentUser]
  );

  const todaysAllocations = allocations.filter(
    (b) => b.date === todayIso && b.status === 'Approved'
  );
  const upcomingAllocations = allocations.filter(
    (b) => b.date >= todayIso && b.status === 'Approved'
  );
  const nextSlot = upcomingAllocations[0] || null;
  const nextVenue = nextSlot ? venues.find((v) => v.id === nextSlot.venueId) : undefined;
  const nextLoc = formatVenueLocation(nextVenue);

  const unreadUpdates = notifications.filter(
    (n) => !n.read && (!n.targetRoles.length || n.targetRoles.includes('student'))
  ).length;

  return (
    <div className="space-y-6">
      {/* Compact Personalized Greeting */}
      <div className="border-b border-[#E2E5DC] pb-4">
        <h1 className="text-[22px] sm:text-[24px] font-bold text-[#183A37]">
          Welcome, {currentUser?.fullName || 'Student'}
        </h1>
        <p className="text-[13.5px] text-[#64746B] mt-0.5">
          {currentUser?.department || 'Student Portal'} · Read-only allocated venue schedule
        </p>
      </div>

      {/* Horizontal Statistics Strip (no separate rounded stat cards) */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5DC]">
        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Today&apos;s Allocations</span>
          <span className="text-[22px] font-bold text-[#183A37] tabular-nums">
            {todaysAllocations.length}
          </span>
        </div>
        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Upcoming Slots</span>
          <span className="text-[22px] font-bold text-[#183A37] tabular-nums">
            {upcomingAllocations.length}
          </span>
        </div>
        <div className="px-5 py-4 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Schedule Updates</span>
          <span className="text-[22px] font-bold text-[#315C50] tabular-nums">
            {unreadUpdates}
          </span>
        </div>
      </div>

      {/* Next Allocated Slot Highlight */}
      <section className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
        <div className="px-5 py-3.5 border-b border-[#E2E5DC] flex items-center justify-between gap-3">
          <h2 className="text-[14.5px] font-bold text-[#183A37]">Next Allocated Slot</h2>
          {nextSlot && (
            <button
              type="button"
              onClick={() => setSelectedAllocation(nextSlot)}
              className="text-[13px] font-semibold text-[#183A37] hover:text-[#315C50] border border-[#E2E5DC] bg-[#F8F5EF] hover:bg-[#E8EDE4] px-3 py-1.5 rounded-[4px] transition-colors cursor-pointer"
            >
              View Details
            </button>
          )}
        </div>

        {nextSlot ? (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-[13.5px]">
            <div className="lg:col-span-2">
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">
                Event / Session
              </p>
              <p className="text-[17px] font-bold text-[#183A37] mt-0.5">{nextSlot.eventName}</p>
              <p className="text-[12.5px] text-[#64746B] mt-1">
                Coordinator: {nextSlot.facultyCoordinator || nextSlot.requesterName}
              </p>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">
                Assigned Venue
              </p>
              <p className="font-semibold text-[#183A37] mt-0.5">{nextSlot.venueName}</p>
              <p className="text-[12.5px] text-[#64746B] mt-0.5">
                {nextLoc.block} · {nextLoc.floorRoom}
              </p>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64746B]">
                Date &amp; Time
              </p>
              <p className="font-semibold text-[#183A37] mt-0.5">
                {formatReadableDate(nextSlot.date)}
              </p>
              <p className="text-[12.5px] text-[#64746B] mt-0.5">
                {nextSlot.startTime} – {nextSlot.endTime}
              </p>
              <div className="inline-flex items-center gap-1.5 mt-1.5 text-[12px] font-medium text-[#183A37]">
                <span className={`w-2 h-2 rounded-full ${getAllocationStatusText(nextSlot.status).dot}`} />
                <span>{getAllocationStatusText(nextSlot.status).label}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-[13.5px] text-[#64746B]">
            No upcoming venue allocations are currently assigned to your account or department.
          </div>
        )}
      </section>

      <AllocationDetailModal
        booking={selectedAllocation}
        venue={selectedAllocation ? venues.find((v) => v.id === selectedAllocation.venueId) : undefined}
        onClose={() => setSelectedAllocation(null)}
      />
    </div>
  );
};

export const StudentAllocationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings } = useCampusData();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);

  const allocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return getStudentAllocations(bookings, currentUser).filter((b) => {
      const matchQ =
        !q ||
        b.eventName.toLowerCase().includes(q) ||
        b.venueName.toLowerCase().includes(q) ||
        (b.facultyCoordinator || b.requesterName).toLowerCase().includes(q);
      const matchDate = !dateFilter || b.date === dateFilter;
      return matchQ && matchDate;
    });
  }, [bookings, currentUser, search, dateFilter]);

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">My Allocated Slots</h1>
          <p className="text-[13.5px] text-[#64746B] mt-0.5">
            Read-only schedule assigned to {currentUser?.department || 'your department'}.
          </p>
        </div>
        <span className="text-[12.5px] text-[#64746B]">
          {allocations.length} allocation{allocations.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by event, venue, or coordinator"
            aria-label="Filter allocations by event"
            className="w-full h-9 pl-9 pr-3 rounded-[4px] border border-[#E2E5DC] bg-[#F8F5EF] text-[13px] text-[#183A37]"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter allocations by date"
          className="h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#F8F5EF] text-[13px] text-[#183A37]"
        />
        {(search || dateFilter) && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDateFilter('');
            }}
            className="h-9 px-3 rounded-[4px] border border-[#E2E5DC] text-[12.5px] font-medium text-[#315C50] hover:bg-[#E8EDE4] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Structured Allocation Table */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[720px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4 font-semibold">Event / Session</th>
              <th className="py-3 px-4 font-semibold">Venue &amp; Location</th>
              <th className="py-3 px-4 font-semibold">Date</th>
              <th className="py-3 px-4 font-semibold">Time</th>
              <th className="py-3 px-4 font-semibold">Coordinator</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {allocations.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center text-[#64746B]">
                  No allocated slots match your current filter.
                </td>
              </tr>
            ) : (
              allocations.map((b) => {
                const v = venues.find((item) => item.id === b.venueId);
                const loc = formatVenueLocation(v);
                const st = getAllocationStatusText(b.status);
                return (
                  <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                    <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                    <td className="py-3 px-4 text-[#64746B]">
                      <div className="text-[#183A37]">{b.venueName}</div>
                      <div className="text-[11.5px]">
                        {loc.block} · {loc.floorRoom}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#183A37] whitespace-nowrap">
                      {formatReadableDate(b.date)}
                    </td>
                    <td className="py-3 px-4 text-[#64746B] whitespace-nowrap tabular-nums">
                      {b.startTime}–{b.endTime}
                    </td>
                    <td className="py-3 px-4 text-[#64746B]">
                      {b.facultyCoordinator || b.requesterName}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#183A37]">
                        <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="text-[12.5px] font-semibold text-[#315C50] hover:text-[#183A37] hover:underline cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AllocationDetailModal
        booking={selected}
        venue={selected ? venues.find((v) => v.id === selected.venueId) : undefined}
        onClose={() => setSelected(null)}
      />
    </div>
  );
};

type ScheduleViewMode = 'day' | 'week' | 'month';

function shiftDays(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toIsoDateLocal(new Date(y, (m || 1) - 1, (d || 1) + delta));
}

function getMonthGridDays(iso: string): { iso: string; inMonth: boolean; dayNum: number }[] {
  const [y, m] = iso.split('-').map(Number);
  const first = new Date(y, (m || 1) - 1, 1);
  const startDow = first.getDay();
  const start = new Date(y, (m || 1) - 1, 1 - startDow);
  return Array.from({ length: 42 }, (_, i) => {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return {
      iso: toIsoDateLocal(dt),
      inMonth: dt.getMonth() === first.getMonth(),
      dayNum: dt.getDate(),
    };
  });
}

function getWeekDays(iso: string): { iso: string; label: string }[] {
  const [y, m, d] = iso.split('-').map(Number);
  const base = new Date(y, (m || 1) - 1, d || 1);
  const dow = base.getDay();
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() - dow + i);
    return {
      iso: toIsoDateLocal(dt),
      label: dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
    };
  });
}

export const StudentSchedulePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings } = useCampusData();
  const todayIso = toIsoDateLocal(new Date());
  const [viewMode, setViewMode] = useState<ScheduleViewMode>('month');
  const [anchorDate, setAnchorDate] = useState<string>(todayIso);
  const [selected, setSelected] = useState<Booking | null>(null);

  const allocations = useMemo(
    () => getStudentAllocations(bookings, currentUser),
    [bookings, currentUser]
  );

  const byDate = useMemo(() => {
    const map = new Map<string, Booking[]>();
    allocations.forEach((b) => {
      const list = map.get(b.date) || [];
      list.push(b);
      map.set(b.date, list);
    });
    return map;
  }, [allocations]);

  const monthTitle = useMemo(() => {
    const [y, m] = anchorDate.split('-').map(Number);
    return new Date(y, (m || 1) - 1, 1).toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric',
    });
  }, [anchorDate]);

  const handleStep = (dir: -1 | 1) => {
    if (viewMode === 'day') {
      setAnchorDate((d) => shiftDays(d, dir));
    } else if (viewMode === 'week') {
      setAnchorDate((d) => shiftDays(d, dir * 7));
    } else {
      const [y, m] = anchorDate.split('-').map(Number);
      setAnchorDate(toIsoDateLocal(new Date(y, (m || 1) - 1 + dir, 1)));
    }
  };

  const monthDays = useMemo(() => getMonthGridDays(anchorDate), [anchorDate]);
  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate]);
  const dayAllocations = byDate.get(anchorDate) || [];

  const blockColor = (status: Booking['status']) =>
    status === 'Approved'
      ? 'bg-[#183A37] text-white'
      : status === 'Cancelled'
      ? 'bg-[#FEE2E2] text-[#DC2626] line-through'
      : 'bg-[#E8EDE4] text-[#183A37]';

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">My Schedule</h1>
          <p className="text-[13.5px] text-[#64746B] mt-0.5">
            Read-only daily, weekly, and monthly view of your allocated sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center border border-[#E2E5DC] rounded-[4px] bg-[#FFFEFB] overflow-hidden">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous period"
              className="h-8 w-8 inline-flex items-center justify-center text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate(todayIso)}
              className="h-8 px-3 text-[12px] font-semibold text-[#183A37] border-x border-[#E2E5DC] hover:bg-[#E8EDE4] cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next period"
              className="h-8 w-8 inline-flex items-center justify-center text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Schedule view mode"
            className="inline-flex items-center border border-[#E2E5DC] rounded-[4px] bg-[#F8F5EF] p-0.5"
          >
            {(['day', 'week', 'month'] as ScheduleViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={[
                  'px-3 py-1 rounded-[3px] text-[12px] font-semibold capitalize cursor-pointer',
                  viewMode === mode
                    ? 'bg-[#183A37] text-white'
                    : 'text-[#64746B] hover:text-[#183A37]',
                ].join(' ')}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E5DC] flex items-center justify-between">
          <h2 className="text-[14.5px] font-bold text-[#183A37]">
            {viewMode === 'day' ? formatReadableDate(anchorDate) : monthTitle}
          </h2>
          <span className="text-[11.5px] text-[#64746B]">Read-only schedule</span>
        </div>

        {/* Monthly View */}
        {viewMode === 'month' && (
          <div className="overflow-x-auto">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 border-b border-[#E2E5DC] bg-[#F8F5EF] text-[11px] font-semibold uppercase tracking-wider text-[#64746B]">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="px-2 py-2 text-center border-r last:border-r-0 border-[#E2E5DC]">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E5DC]">
                {monthDays.map((cell) => {
                  const items = byDate.get(cell.iso) || [];
                  const isToday = cell.iso === todayIso;
                  return (
                    <div
                      key={cell.iso}
                      className={`min-h-[86px] p-1.5 space-y-1 ${
                        cell.inMonth ? 'bg-[#FFFEFB]' : 'bg-[#F8F5EF]/60'
                      }`}
                    >
                      <div
                        className={`text-[11.5px] font-semibold w-6 h-6 inline-flex items-center justify-center rounded-[3px] ${
                          isToday
                            ? 'bg-[#183A37] text-white'
                            : cell.inMonth
                            ? 'text-[#183A37]'
                            : 'text-[#94A3B8]'
                        }`}
                      >
                        {cell.dayNum}
                      </div>
                      {items.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelected(b)}
                          className={`block w-full text-left px-1.5 py-1 rounded-[3px] text-[11px] font-medium truncate cursor-pointer ${blockColor(
                            b.status
                          )}`}
                        >
                          {b.startTime} {b.eventName}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Weekly View */}
        {viewMode === 'week' && (
          <div className="overflow-x-auto">
            <div className="min-w-[680px] grid grid-cols-7 divide-x divide-[#E2E5DC]">
              {weekDays.map((wd) => {
                const items = byDate.get(wd.iso) || [];
                const isToday = wd.iso === todayIso;
                return (
                  <div key={wd.iso} className="min-h-[220px] flex flex-col">
                    <div
                      className={`px-2.5 py-2 border-b border-[#E2E5DC] text-[11.5px] font-semibold ${
                        isToday ? 'bg-[#E8EDE4] text-[#183A37]' : 'bg-[#F8F5EF] text-[#64746B]'
                      }`}
                    >
                      {wd.label}
                    </div>
                    <div className="p-2 space-y-2 flex-1">
                      {items.length === 0 ? (
                        <p className="text-[11px] text-[#94A3B8]">No slots</p>
                      ) : (
                        items.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setSelected(b)}
                            className={`block w-full text-left p-2 rounded-[4px] text-[11.5px] space-y-0.5 cursor-pointer ${blockColor(
                              b.status
                            )}`}
                          >
                            <div className="font-semibold truncate">{b.eventName}</div>
                            <div className="opacity-90 text-[10.5px]">
                              {b.startTime}–{b.endTime}
                            </div>
                            <div className="opacity-80 text-[10.5px] truncate">{b.venueName}</div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Daily View */}
        {viewMode === 'day' && (
          <div className="divide-y divide-[#E2E5DC]">
            {dayAllocations.length === 0 ? (
              <div className="p-6 text-[13.5px] text-[#64746B]">
                No allocated sessions scheduled for {formatReadableDate(anchorDate)}.
              </div>
            ) : (
              dayAllocations.map((b) => {
                const st = getAllocationStatusText(b.status);
                return (
                  <div
                    key={b.id}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F8F5EF]/60"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-[13px] font-semibold text-[#315C50] tabular-nums whitespace-nowrap">
                        {b.startTime} – {b.endTime}
                      </span>
                      <div>
                        <p className="text-[14.5px] font-bold text-[#183A37]">{b.eventName}</p>
                        <p className="text-[12.5px] text-[#64746B] mt-0.5">
                          {b.venueName} · {b.facultyCoordinator || b.requesterName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#183A37]">
                        <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="text-[12.5px] font-semibold text-[#315C50] hover:text-[#183A37] hover:underline cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <AllocationDetailModal
        booking={selected}
        venue={selected ? venues.find((v) => v.id === selected.venueId) : undefined}
        onClose={() => setSelected(null)}
      />
    </div>
  );
};
