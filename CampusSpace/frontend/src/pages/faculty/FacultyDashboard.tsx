import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Building2,
  Calendar,
  CalendarCheck,
  ClipboardList,
  Compass,
  HelpCircle,
  LayoutDashboard,
  PlusCircle,
  User,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { DashboardLayout, type SidebarGroup } from '@/layouts/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { BookingStatusBadge } from '@/components/shared/StatusBadge';
import { DashboardHeroBanner } from '@/components/shared/DashboardHeroBanner';
import { StatCard } from '@/components/common/StatCard';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';

const FACULTY_GROUPS: SidebarGroup[] = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', to: '/faculty', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ],
  },
  {
    heading: 'Venue Booking',
    items: [
      { label: 'Explore Venues', to: '/faculty/venues', icon: <Compass className="w-4 h-4" /> },
      { label: 'Availability', to: '/faculty/calendar', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Book Venue', to: '/faculty/book', icon: <PlusCircle className="w-4 h-4" /> },
      { label: 'My Bookings', to: '/faculty/bookings', icon: <ClipboardList className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Department Management',
    items: [
      { label: 'Student Requests', to: '/faculty/student-requests', icon: <UserCheck className="w-4 h-4" /> },
      { label: 'Department Bookings', to: '/faculty/department-bookings', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Event Management', to: '/faculty/events', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Report an Issue', to: '/faculty/maintenance', icon: <Wrench className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Notifications', to: '/faculty/notifications', icon: <Bell className="w-4 h-4" /> },
      { label: 'My Profile', to: '/faculty/profile', icon: <User className="w-4 h-4" /> },
      { label: 'Help & Support', to: '/faculty/help', icon: <HelpCircle className="w-4 h-4" /> },
    ],
  },
];

export const FacultyLayout: React.FC = () => (
  <DashboardLayout
    roleLabel="Faculty"
    sidebarGroups={FACULTY_GROUPS}
    notificationsPath="/faculty/notifications"
    profilePath="/faculty/profile"
    venuesPath="/faculty/venues"
  />
);

export const FacultyOverviewPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings } = useCampusData();
  const deptBookings = bookings.filter((b) => b.department === currentUser?.department);
  const studentPending = bookings.filter(
    (b) => b.requesterRole === 'student' && b.status === 'Pending'
  );

  return (
    <div className="space-y-5">
      <DashboardHeroBanner
        welcomeText={`${currentUser?.fullName || 'Faculty'} · ${currentUser?.department || 'Department'}`}
        heading="Plan. Schedule. Collaborate."
        description="Coordinate departmental seminars, review student venue proposals, and track equipment readiness across campus."
        actionLabel="Book Departmental Venue"
        actionTo="/faculty/book"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Department Bookings"
          value={deptBookings.length}
          accentColor="#315C50"
          icon={<Building2 className="w-4 h-4" />}
        />
        <StatCard
          label="Student Requests"
          value={studentPending.length}
          accentColor="#D97706"
          icon={<UserCheck className="w-4 h-4" />}
        />
        <StatCard
          label="Available Venues"
          value={venues.filter((v) => v.status === 'Available').length}
          accentColor="#16A34A"
          icon={<Compass className="w-4 h-4" />}
        />
        <StatCard
          label="Approved Events"
          value={deptBookings.filter((b) => b.status === 'Approved').length}
          icon={<CalendarCheck className="w-4 h-4" />}
        />
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#183A37]">
            Student Requests Pending Faculty Review
          </h2>
          <Link to="/faculty/student-requests" className="text-[13px] font-semibold text-[#315C50] hover:underline">
            Review All
          </Link>
        </div>
        {studentPending.length === 0 ? (
          <p className="text-[14px] text-[#64746B]">No student requests awaiting review.</p>
        ) : (
          <div className="divide-y divide-[#E2E5DC]">
            {studentPending.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[14.5px] font-bold text-[#183A37]">{b.eventName}</p>
                  <p className="text-[12.5px] text-[#64746B]">
                    {b.requesterName} · {b.venueName} · {b.date}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const FacultyMyBookingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useCampusData();
  const { showToast } = useToast();
  const list = bookings.filter((b) => b.requesterRole === 'faculty');

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] font-bold text-[#183A37]">My Faculty Bookings</h1>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Date &amp; Time</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {list.map((b) => (
              <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#315C50]">{b.id}</td>
                <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.venueName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.date} · {b.startTime}–{b.endTime}</td>
                <td className="py-3 px-4"><BookingStatusBadge status={b.status} /></td>
                <td className="py-3 px-4 text-right">
                  {b.status !== 'Cancelled' && b.status !== 'Completed' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        cancelBooking(b.id, currentUser?.fullName || 'Faculty', 'faculty');
                        showToast(`Booking ${b.id} cancelled`, 'info');
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const FacultyDepartmentBookingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings } = useCampusData();
  const deptBookings = bookings.filter((b) => b.department === currentUser?.department);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Department Bookings</h1>
        <p className="text-[14px] text-[#64746B]">
          All venue reservations for {currentUser?.department}.
        </p>
      </div>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Organizer</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Schedule</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {deptBookings.map((b) => (
              <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.requesterName} ({b.requesterRole})</td>
                <td className="py-3 px-4 text-[#64746B]">{b.venueName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.date} · {b.startTime}–{b.endTime}</td>
                <td className="py-3 px-4"><BookingStatusBadge status={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const FacultyStudentRequestsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, facultyReviewBooking } = useCampusData();
  const { showToast } = useToast();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const studentRequests = bookings.filter((b) => b.requesterRole === 'student');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Student Booking Requests</h1>
        <p className="text-[14px] text-[#64746B]">
          Review student event proposals, forward approved recommendations to Admin, or reject with remarks.
        </p>
      </div>

      <div className="space-y-4">
        {studentRequests.map((b) => (
          <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[12px] font-bold text-[#315C50]">{b.id}</span>
                <h2 className="text-[16px] font-bold text-[#183A37]">{b.eventName}</h2>
                <p className="text-[13px] text-[#64746B]">
                  Student: {b.requesterName} · {b.venueName} · {b.date} ({b.startTime}–{b.endTime}) · {b.expectedParticipants} participants
                </p>
              </div>
              <BookingStatusBadge status={b.status} />
            </div>

            <p className="text-[13.5px] text-[#183A37]">{b.purpose}</p>

            {b.status === 'Pending' && (
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={notes[b.id] || ''}
                  onChange={(e) => setNotes((p) => ({ ...p, [b.id]: e.target.value }))}
                  placeholder="Recommendation or clarification remarks..."
                  className="flex-1 h-9 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13.5px]"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    facultyReviewBooking(
                      b.id,
                      true,
                      notes[b.id] || 'Recommended by faculty coordinator.',
                      currentUser?.fullName || 'Faculty'
                    );
                    showToast(`Forwarded ${b.id} to Admin`, 'success');
                  }}
                >
                  Approve &amp; Forward
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    facultyReviewBooking(
                      b.id,
                      false,
                      notes[b.id] || 'Returned by faculty coordinator.',
                      currentUser?.fullName || 'Faculty'
                    );
                    showToast(`Declined ${b.id}`, 'info');
                  }}
                >
                  Reject
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const FacultyEventManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useCampusData();
  const { showToast } = useToast();
  const deptEvents = bookings.filter(
    (b) => b.department === currentUser?.department || b.requesterRole === 'faculty'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">Department Event Management</h1>
          <p className="text-[14px] text-[#64746B]">
            View, coordinate equipment, or cancel departmental seminars and workshops.
          </p>
        </div>
        <Link to="/faculty/book">
          <Button variant="primary" size="sm">Create Department Event</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {deptEvents.map((b) => (
          <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#315C50]">{b.eventType}</span>
              <BookingStatusBadge status={b.status} />
            </div>
            <h2 className="text-[16px] font-bold text-[#183A37]">{b.eventName}</h2>
            <p className="text-[13px] text-[#64746B]">
              {b.venueName} · {b.date} ({b.startTime}–{b.endTime})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {b.requiredEquipment.map((eq) => (
                <span key={eq} className="px-2 py-0.5 rounded bg-[#E8EDE4] text-[11.5px] text-[#183A37]">
                  {eq}
                </span>
              ))}
            </div>
            {b.status !== 'Cancelled' && b.status !== 'Completed' && (
              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    cancelBooking(b.id, currentUser?.fullName || 'Faculty', 'faculty');
                    showToast(`Event ${b.id} cancelled`, 'info');
                  }}
                >
                  Cancel Event
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
