import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CalendarCheck,
  ClipboardList,
  Compass,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  PlusCircle,
  Search,
  User,
  Users,
} from 'lucide-react';
import { DashboardLayout, type SidebarGroup } from '@/layouts/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { BookingStatusBadge, VenueStatusBadge } from '@/components/shared/StatusBadge';
import { VenueImage } from '@/components/shared/VenueImage';
import { DashboardHeroBanner } from '@/components/shared/DashboardHeroBanner';
import { StatCard } from '@/components/common/StatCard';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';
import type { Booking } from '@/types';

const STUDENT_GROUPS: SidebarGroup[] = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', to: '/student', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ],
  },
  {
    heading: 'Venue Booking',
    items: [
      { label: 'Explore Venues', to: '/student/venues', icon: <Compass className="w-4 h-4" /> },
      { label: 'Availability', to: '/student/calendar', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Book Venue', to: '/student/book', icon: <PlusCircle className="w-4 h-4" /> },
      { label: 'My Bookings', to: '/student/bookings', icon: <ClipboardList className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Campus Activities',
    items: [
      { label: 'Campus Events', to: '/student/events', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Report an Issue', to: '/student/issues', icon: <AlertTriangle className="w-4 h-4" /> },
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
    venuesPath="/student/venues"
  />
);

export const StudentOverviewPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings } = useCampusData();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const myBookings = bookings.filter(
    (b) => b.requesterId === currentUser?.id || b.requesterRole === 'student'
  );
  const pendingCount = myBookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Under Review'
  ).length;
  const approvedCount = myBookings.filter((b) => b.status === 'Approved').length;
  const upcomingEvents = bookings.filter((b) => b.status === 'Approved');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (categoryFilter !== 'All') params.set('category', categoryFilter);
    const qs = params.toString();
    navigate(`/student/venues${qs ? `?${qs}` : ''}`);
  };

  return (
    <div className="space-y-5">
      <DashboardHeroBanner
        welcomeText={`Welcome back, ${currentUser?.fullName || 'Student'}`}
        heading="Smart Campus Venue Booking"
        description="Discover available seminar halls, auditoriums, and labs, submit conflict-free requests, and track approvals in one place."
        actionLabel="Explore Venues"
        actionTo="/student/venues"
      />

      {/* Compact Venue Search Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[11px] p-2.5 flex flex-wrap items-center gap-2.5"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for venues..."
            className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-[#E2E5DC] bg-[#F8F5EF] text-[13.5px] text-[#183A37]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter category"
          className="h-9 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13px] text-[#183A37]"
        >
          <option value="All">All Categories</option>
          <option value="Seminar Hall">Seminar Hall</option>
          <option value="Auditorium">Auditorium</option>
          <option value="Conference Room">Conference Room</option>
          <option value="Laboratory">Laboratory</option>
          <option value="Sports Facility">Sports Facility</option>
        </select>
        <Button type="submit" variant="primary" size="sm">
          Search Venues
        </Button>
      </form>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Available Venues"
          value={venues.filter((v) => v.status === 'Available').length}
          accentColor="#16A34A"
          icon={<Compass className="w-4 h-4" />}
        />
        <StatCard
          label="My Bookings"
          value={myBookings.length}
          icon={<ClipboardList className="w-4 h-4" />}
        />
        <StatCard
          label="Pending Requests"
          value={pendingCount}
          accentColor="#D97706"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
        <StatCard
          label="Approved Events"
          value={approvedCount}
          accentColor="#315C50"
          icon={<CalendarCheck className="w-4 h-4" />}
        />
      </div>

      {/* Popular Campus Venues */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-[#183A37]">Featured Campus Venues</h2>
          <Link to="/student/venues" className="text-[13px] font-semibold text-[#315C50] hover:underline">
            View All &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {venues.slice(0, 3).map((v) => (
            <div
              key={v.id}
              className="group bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative">
                  <VenueImage
                    src={v.imageUrl}
                    alt={`${v.name} — ${v.category} at ${v.building}`}
                    venueName={v.name}
                    category={v.category}
                  />
                  <div className="absolute top-2.5 right-2.5">
                    <VenueStatusBadge status={v.status} />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-[16px] font-bold text-[#183A37]">{v.name}</h3>
                  <p className="text-[12.5px] text-[#64746B] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#315C50]" />
                    {v.building}
                  </p>
                  <p className="text-[12.5px] text-[#64746B] mt-0.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#315C50]" />
                    Capacity: {v.capacity}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4">
                <Link to={`/student/book?venueId=${v.id}`}>
                  <Button variant="primary" size="sm" fullWidth disabled={v.status === 'Maintenance'}>
                    {v.status === 'Maintenance' ? 'Maintenance' : 'Book Venue'}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFEFB] border border-[#E2E8DC] rounded-[12px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-bold text-[#183A37]">Recent Booking Activity</h2>
            <Link to="/student/bookings" className="text-[13px] font-semibold text-[#315C50] hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E5DC]">
            {myBookings.slice(0, 4).map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-bold text-[#183A37]">{b.eventName}</p>
                  <p className="text-[12.5px] text-[#64746B]">
                    {b.venueName} · {b.date} ({b.startTime}–{b.endTime})
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-bold text-[#183A37]">Upcoming Campus Events</h2>
            <Link to="/student/events" className="text-[13px] font-semibold text-[#315C50] hover:underline">
              All Events
            </Link>
          </div>
          <div className="divide-y divide-[#E2E5DC]">
            {upcomingEvents.slice(0, 4).map((b) => (
              <div key={b.id} className="py-3">
                <p className="text-[14px] font-bold text-[#183A37]">{b.eventName}</p>
                <p className="text-[12.5px] text-[#64746B]">
                  {b.venueName} · {b.date} · {b.department}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const StudentMyBookingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking, rescheduleBooking } = useCampusData();
  const { showToast } = useToast();
  const [filter, setFilter] = useState('All');
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [detailTarget, setDetailTarget] = useState<Booking | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('10:00');
  const [newEnd, setNewEnd] = useState('12:00');
  const [rescheduleError, setRescheduleError] = useState('');

  const myBookings = bookings
    .filter((b) => b.requesterId === currentUser?.id || b.requesterRole === 'student')
    .filter((b) => filter === 'All' || b.status === filter);

  const handleReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    const res = rescheduleBooking(
      rescheduleTarget.id,
      newDate,
      newStart,
      newEnd,
      currentUser?.fullName || 'Student',
      'student'
    );
    if (!res.ok) {
      setRescheduleError(res.error || 'Could not reschedule.');
      return;
    }
    setRescheduleTarget(null);
    setRescheduleError('');
    showToast('Booking rescheduled successfully', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">My Bookings</h1>
          <p className="text-[14px] text-[#64746B]">
            Track approval status, inspect details, reschedule, or cancel eligible bookings.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-9 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
        >
          {['All', 'Pending', 'Under Review', 'Approved', 'Rejected', 'Cancelled'].map((s) => (
            <option key={s} value={s}>Status: {s}</option>
          ))}
        </select>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">Booking ID</th>
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Date &amp; Time</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {myBookings.map((b) => (
              <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#315C50]">{b.id}</td>
                <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.venueName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.date} · {b.startTime}–{b.endTime}</td>
                <td className="py-3 px-4"><BookingStatusBadge status={b.status} /></td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  <Button variant="secondary" size="sm" onClick={() => setDetailTarget(b)}>
                    Details
                  </Button>
                  {(b.status === 'Pending' || b.status === 'Under Review') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setRescheduleTarget(b);
                        setNewDate(b.date);
                        setNewStart(b.startTime);
                        setNewEnd(b.endTime);
                        setRescheduleError('');
                      }}
                    >
                      Reschedule
                    </Button>
                  )}
                  {(b.status === 'Pending' || b.status === 'Under Review' || b.status === 'Approved') && (
                    <Button variant="danger" size="sm" onClick={() => setCancelTarget(b.id)}>
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking Request"
        message="Are you sure you want to cancel this venue booking? This action will release the time slot."
        confirmLabel="Confirm Cancellation"
        variant="danger"
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            cancelBooking(cancelTarget, currentUser?.fullName || 'Student', 'student');
            showToast(`Booking ${cancelTarget} cancelled`, 'info');
          }
          setCancelTarget(null);
        }}
      />

      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget ? `${detailTarget.id} — ${detailTarget.eventName}` : ''}
      >
        {detailTarget && (
          <div className="space-y-2.5 text-[14px] text-[#64746B]">
            <p><strong className="text-[#183A37]">Venue:</strong> {detailTarget.venueName}</p>
            <p><strong className="text-[#183A37]">Schedule:</strong> {detailTarget.date} · {detailTarget.startTime}–{detailTarget.endTime}</p>
            <p><strong className="text-[#183A37]">Participants:</strong> {detailTarget.expectedParticipants}</p>
            <p><strong className="text-[#183A37]">Purpose:</strong> {detailTarget.purpose}</p>
            {detailTarget.facultyRecommendation && (
              <p><strong className="text-[#183A37]">Faculty Review:</strong> {detailTarget.facultyRecommendation}</p>
            )}
            {detailTarget.rejectionReason && (
              <p className="text-[#DC2626]"><strong>Rejection Reason:</strong> {detailTarget.rejectionReason}</p>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Booking"
      >
        <form onSubmit={handleReschedule} className="space-y-4">
          {rescheduleError && (
            <p className="p-2.5 rounded bg-[#FEE2E2] text-[#DC2626] text-[13px]">{rescheduleError}</p>
          )}
          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">New Date</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB]"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Start</label>
              <input
                type="time"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB]"
                required
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">End</label>
              <input
                type="time"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB]"
                required
              />
            </div>
          </div>
          <Button type="submit" variant="primary" size="md" fullWidth>
            Save Reschedule
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export const StudentUpcomingEventsPage: React.FC = () => {
  const { bookings } = useCampusData();
  const [category, setCategory] = useState('All');
  const approved = bookings.filter((b) => b.status === 'Approved');
  const categories = ['All', ...Array.from(new Set(approved.map((b) => b.eventType)))];
  const visible = approved.filter((b) => category === 'All' || b.eventType === category);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">Campus Events</h1>
          <p className="text-[14px] text-[#64746B]">
            Published upcoming workshops, seminars, and student activities.
          </p>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((b) => (
          <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-bold text-[#315C50]">{b.eventType}</span>
              <BookingStatusBadge status={b.status} />
            </div>
            <h2 className="text-[17px] font-bold text-[#183A37]">{b.eventName}</h2>
            <p className="text-[13.5px] text-[#64746B] mt-1">
              {b.venueName} · {b.date} ({b.startTime}–{b.endTime})
            </p>
            <p className="text-[13px] text-[#64746B] mt-2">{b.purpose}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
