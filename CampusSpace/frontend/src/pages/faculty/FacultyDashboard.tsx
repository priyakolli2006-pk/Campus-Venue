import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  User,
  Wrench,
} from 'lucide-react';
import { DashboardLayout, type SidebarGroup } from '@/layouts/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';
import { formatReadableDate, toIsoDateLocal } from '@/utils/availability';
import type { Booking, MaintenanceTicket, VenueCategory } from '@/types';

const FACULTY_GROUPS: SidebarGroup[] = [
  {
    heading: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/faculty', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
      { label: 'Venue Availability', to: '/faculty/venues', icon: <Compass className="w-4 h-4" /> },
      { label: 'Book Venue', to: '/faculty/book', icon: <PlusCircle className="w-4 h-4" /> },
      { label: 'My Bookings', to: '/faculty/bookings', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Schedule', to: '/faculty/schedule', icon: <Calendar className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Department',
    items: [
      { label: 'Student Allocations', to: '/faculty/allocations', icon: <ListChecks className="w-4 h-4" /> },
      { label: 'Attendance', to: '/faculty/attendance', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Student Notifications', to: '/faculty/student-notifications', icon: <Bell className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Technical Support',
    items: [
      { label: 'Raise Complaint', to: '/faculty/complaints/new', icon: <Wrench className="w-4 h-4" /> },
      { label: 'My Complaints', to: '/faculty/complaints', icon: <ClipboardList className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Profile', to: '/faculty/profile', icon: <User className="w-4 h-4" /> },
    ],
  },
];

export const FacultyLayout: React.FC = () => (
  <DashboardLayout
    roleLabel="Faculty"
    sidebarGroups={FACULTY_GROUPS}
    notificationsPath="/faculty/student-notifications"
    profilePath="/faculty/profile"
    venuesPath="/faculty/venues"
  />
);

const STATUS_DOT: Record<Booking['status'], string> = {
  Approved: 'bg-[#16A34A]',
  Pending: 'bg-[#D97706]',
  'Under Review': 'bg-[#D97706]',
  Rejected: 'bg-[#DC2626]',
  Cancelled: 'bg-[#94A3B8]',
  Completed: 'bg-[#64746B]',
};

const COMPLAINT_CATEGORIES = [
  'Projector',
  'Microphone',
  'Audio system',
  'Air conditioning',
  'Electricity',
  'Internet',
  'Computer equipment',
  'Furniture',
  'Other',
];

const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const SECTIONS = ['A', 'B', 'C'];
const EQUIPMENT_OPTIONS = ['Projector', 'Wireless Mic', 'PA Audio System', 'Video Conferencing', 'Smart Board', 'Wi-Fi AP'];

export const FacultyOverviewPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, maintenanceTickets, notifications } = useCampusData();
  const todayIso = toIsoDateLocal(new Date());

  const myBookings = bookings.filter(
    (b) => b.requesterId === currentUser?.id || b.department === currentUser?.department
  );
  const todaysSchedule = myBookings.filter((b) => b.date === todayIso && b.status === 'Approved');
  const upcomingBookings = myBookings
    .filter((b) => b.date >= todayIso && b.status === 'Approved')
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const pendingApprovals = myBookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Under Review'
  );
  const activeComplaints = maintenanceTickets.filter(
    (t) =>
      (t.reportedBy === currentUser?.fullName || t.reportedRole === 'faculty') &&
      t.status !== 'Resolved' &&
      t.status !== 'Closed'
  );
  const recentActivity = notifications
    .filter((n) => n.targetRoles.includes('faculty') || n.targetRoles.includes('admin'))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Compact Personalized Greeting & Quick Actions */}
      <div className="border-b border-[#E2E5DC] pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#183A37]">
            Welcome, {currentUser?.fullName || 'Faculty'}
          </h1>
          <p className="text-[13.5px] text-[#64746B] mt-0.5">
            {currentUser?.department || 'Academic Department'} · Departmental venue scheduling workspace
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/faculty/book">
            <Button variant="primary" size="sm">Book Venue</Button>
          </Link>
          <Link to="/faculty/complaints/new">
            <Button variant="secondary" size="sm">Raise Complaint</Button>
          </Link>
        </div>
      </div>

      {/* Single Horizontal Statistics Strip */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E2E5DC]">
        <div className="px-5 py-3.5 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Today&apos;s Schedule</span>
          <span className="text-[22px] font-bold text-[#183A37] tabular-nums">{todaysSchedule.length}</span>
        </div>
        <div className="px-5 py-3.5 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Upcoming Bookings</span>
          <span className="text-[22px] font-bold text-[#183A37] tabular-nums">{upcomingBookings.length}</span>
        </div>
        <div className="px-5 py-3.5 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Pending Approvals</span>
          <span className="text-[22px] font-bold text-[#D97706] tabular-nums">{pendingApprovals.length}</span>
        </div>
        <div className="px-5 py-3.5 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-medium text-[#64746B]">Active Complaints</span>
          <span className="text-[22px] font-bold text-[#315C50] tabular-nums">{activeComplaints.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's & Upcoming Schedule */}
        <section className="lg:col-span-7 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
          <div className="px-5 py-3.5 border-b border-[#E2E5DC] flex items-center justify-between">
            <h2 className="text-[14.5px] font-bold text-[#183A37]">Today&apos;s &amp; Upcoming Bookings</h2>
            <Link to="/faculty/bookings" className="text-[12.5px] font-semibold text-[#315C50] hover:underline">
              View All
            </Link>
          </div>
          {upcomingBookings.length === 0 ? (
            <div className="p-5 text-[13.5px] text-[#64746B]">No upcoming confirmed bookings scheduled.</div>
          ) : (
            <div className="divide-y divide-[#E2E5DC]">
              {upcomingBookings.slice(0, 5).map((b) => (
                <div key={b.id} className="px-5 py-3 flex items-center justify-between gap-3 text-[13px]">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#183A37] truncate">{b.eventName}</p>
                    <p className="text-[12px] text-[#64746B] truncate">
                      {b.venueName} · {formatReadableDate(b.date)} · {b.startTime}–{b.endTime}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#183A37] shrink-0">
                    <span className={`w-2 h-2 rounded-full ${STATUS_DOT[b.status]}`} />
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Technical Complaints & Recent Activity */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
            <div className="px-5 py-3.5 border-b border-[#E2E5DC] flex items-center justify-between">
              <h2 className="text-[14.5px] font-bold text-[#183A37]">Active Technical Complaints</h2>
              <Link to="/faculty/complaints" className="text-[12.5px] font-semibold text-[#315C50] hover:underline">
                Track All
              </Link>
            </div>
            {activeComplaints.length === 0 ? (
              <div className="p-5 text-[13px] text-[#64746B]">No active complaints.</div>
            ) : (
              <div className="divide-y divide-[#E2E5DC]">
                {activeComplaints.slice(0, 3).map((t) => (
                  <div key={t.id} className="px-5 py-3 text-[13px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#183A37] truncate">{t.issueTitle}</span>
                      <span className="text-[11.5px] font-medium text-[#315C50] shrink-0">{t.status}</span>
                    </div>
                    <p className="text-[12px] text-[#64746B] mt-0.5">
                      {t.id} · {t.venueName}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
            <div className="px-5 py-3.5 border-b border-[#E2E5DC]">
              <h2 className="text-[14.5px] font-bold text-[#183A37]">Recent Activity</h2>
            </div>
            <div className="divide-y divide-[#E2E5DC]">
              {recentActivity.slice(0, 4).map((n) => (
                <div key={n.id} className="px-5 py-2.5 text-[12.5px]">
                  <p className="font-semibold text-[#183A37]">{n.title}</p>
                  <p className="text-[#64746B] truncate">{n.message}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export const FacultyBookVenuePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, users, submitBookingRequest } = useCampusData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const todayIso = toIsoDateLocal(new Date());

  const [eventName, setEventName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [category, setCategory] = useState<'All' | VenueCategory>('All');
  const [venueId, setVenueId] = useState(searchParams.get('venueId') || '');
  const [date, setDate] = useState(searchParams.get('date') || todayIso);
  const [startTime, setStartTime] = useState(searchParams.get('start') || '10:00');
  const [endTime, setEndTime] = useState(searchParams.get('end') || '12:00');
  const [expectedParticipants, setExpectedParticipants] = useState(60);
  const [additionalStaff, setAdditionalStaff] = useState(2);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(['Projector']);
  const [targetYears, setTargetYears] = useState<string[]>(['3rd Year']);
  const [targetSections, setTargetSections] = useState<string[]>(['A']);
  const [error, setError] = useState('');

  const availableVenues = useMemo(
    () => venues.filter((v) => category === 'All' || v.category === category),
    [venues, category]
  );

  // Deduplicated count of active students matching the faculty's department + selected years/sections
  const matchedStudentsCount = useMemo(() => {
    if (!currentUser) return 0;
    const uniqueIds = new Set<string>();
    for (const u of users) {
      if (u.role !== 'student' || !u.active) continue;
      if (u.department !== currentUser.department) continue;
      const matchYear = !u.academicYear || targetYears.includes(u.academicYear);
      const matchSec = !u.section || targetSections.includes(u.section);
      if (matchYear && matchSec) uniqueIds.add(u.id);
    }
    return uniqueIds.size;
  }, [users, currentUser, targetYears, targetSections]);

  const selectedVenue = venues.find((v) => v.id === venueId) || null;
  const effectiveParticipants = Math.max(Number(expectedParticipants) || 0, matchedStudentsCount) + (Number(additionalStaff) || 0);
  const capacityShortage = selectedVenue ? effectiveParticipants - selectedVenue.capacity : 0;

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!currentUser) {
      setError('Authenticated faculty session required.');
      return;
    }
    if (!venueId) {
      setError('Please select a venue.');
      return;
    }
    if (targetYears.length === 0 || targetSections.length === 0) {
      setError('Select at least one target academic year and section.');
      return;
    }

    const res = submitBookingRequest({
      venueId,
      eventName: eventName.trim(),
      eventType: 'Departmental Session',
      department: currentUser.department,
      date,
      startTime,
      endTime,
      expectedParticipants: effectiveParticipants,
      purpose: purpose.trim(),
      requiredEquipment: selectedEquipment,
      facultyCoordinator: currentUser.fullName,
      additionalRequirements: `Target: ${currentUser.department} · ${targetYears.join(', ')} · Section ${targetSections.join(', ')}`,
      requesterId: currentUser.id,
      requesterName: currentUser.fullName,
      requesterRole: 'faculty',
      targetYears,
      targetSections,
      expectedStudents: matchedStudentsCount,
      additionalStaff: Number(additionalStaff) || 0,
    });

    if (!res.ok) {
      setError(res.error || 'Unable to submit booking.');
      return;
    }

    showToast('Booking request submitted for institutional approval.', 'success');
    navigate('/faculty/bookings');
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="border-b border-[#E2E5DC] pb-4">
        <h1 className="text-[22px] font-bold text-[#183A37]">Book Venue</h1>
        <p className="text-[13.5px] text-[#64746B] mt-0.5">
          Department automatically assigned from your profile: <strong className="text-[#183A37]">{currentUser?.department}</strong>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-5 sm:p-6 space-y-5">
        {error && (
          <div role="alert" className="p-3 rounded-[4px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13px]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Event / Session Title</label>
            <input
              type="text"
              required
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Distributed Systems Lab Seminar"
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Purpose &amp; Instructions</label>
            <textarea
              rows={2}
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Describe the session objective and any instructions for students."
              className="w-full p-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Venue Category</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as 'All' | VenueCategory);
                setVenueId('');
              }}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            >
              <option value="All">All Categories</option>
              <option value="Seminar Hall">Seminar Hall</option>
              <option value="Auditorium">Auditorium</option>
              <option value="Conference Room">Conference Room</option>
              <option value="Meeting Room">Meeting Room</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Sports Facility">Sports Facility</option>
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Select Venue</label>
            <select
              required
              value={venueId}
              onChange={(e) => setVenueId(e.target.value)}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            >
              <option value="">Choose a venue</option>
              {availableVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.capacity} seats · {v.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Date</label>
            <input
              type="date"
              required
              min={todayIso}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Start Time</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">End Time</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Expected Participants (Students)</label>
            <input
              type="number"
              required
              min={1}
              value={expectedParticipants}
              onChange={(e) => setExpectedParticipants(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Additional Faculty / Staff</label>
            <input
              type="number"
              min={0}
              value={additionalStaff}
              onChange={(e) => setAdditionalStaff(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            />
          </div>

          <div className="sm:col-span-2 bg-[#F8F5EF] border border-[#E2E5DC] rounded-[4px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <span className="text-[#64746B]">
              Registered students in selected groups: <strong className="text-[#183A37]">{matchedStudentsCount}</strong> · Total expected: <strong className="text-[#183A37]">{effectiveParticipants}</strong>
            </span>
            {selectedVenue && (
              <span className={capacityShortage > 0 ? 'font-semibold text-[#DC2626]' : 'font-semibold text-[#16A34A]'}>
                {capacityShortage > 0
                  ? `Exceeds ${selectedVenue.name} capacity by ${capacityShortage} seat(s)`
                  : `${selectedVenue.capacity - effectiveParticipants} seat(s) remaining (Capacity ${selectedVenue.capacity})`}
              </span>
            )}
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Target Department (Locked)</label>
            <input
              type="text"
              readOnly
              value={currentUser?.department || ''}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#F8F5EF] text-[13.5px] text-[#64746B]"
            />
          </div>
        </div>

        {/* Target Student Group Selection */}
        <div className="pt-3 border-t border-[#E2E5DC] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-[12.5px] font-semibold text-[#183A37] mb-2">Target Academic Year(s)</p>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_YEARS.map((yr) => {
                const active = targetYears.includes(yr);
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => toggleItem(targetYears, yr, setTargetYears)}
                    className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                      active
                        ? 'bg-[#183A37] text-white border-[#183A37]'
                        : 'bg-[#FFFFFF] text-[#183A37] border-[#E2E5DC] hover:bg-[#E8EDE4]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[12.5px] font-semibold text-[#183A37] mb-2">Target Section(s)</p>
            <div className="flex flex-wrap gap-2">
              {SECTIONS.map((sec) => {
                const active = targetSections.includes(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleItem(targetSections, sec, setTargetSections)}
                    className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium border cursor-pointer ${
                      active
                        ? 'bg-[#183A37] text-white border-[#183A37]'
                        : 'bg-[#FFFFFF] text-[#183A37] border-[#E2E5DC] hover:bg-[#E8EDE4]'
                    }`}
                  >
                    Section {sec}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Equipment Checkboxes */}
        <div className="pt-3 border-t border-[#E2E5DC]">
          <p className="text-[12.5px] font-semibold text-[#183A37] mb-2">Required Equipment</p>
          <div className="flex flex-wrap gap-3">
            {EQUIPMENT_OPTIONS.map((eq) => (
              <label key={eq} className="inline-flex items-center gap-1.5 text-[12.5px] text-[#183A37] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedEquipment.includes(eq)}
                  onChange={() => toggleItem(selectedEquipment, eq, setSelectedEquipment)}
                  className="accent-[#183A37]"
                />
                <span>{eq}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E2E5DC]">
          <Link to="/faculty/bookings">
            <Button type="button" variant="secondary" size="sm">Cancel</Button>
          </Link>
          <Button type="submit" variant="primary" size="sm">Submit Booking Request</Button>
        </div>
      </form>
    </div>
  );
};

export const FacultyMyBookingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useCampusData();
  const { showToast } = useToast();

  const mine = bookings.filter((b) => b.requesterId === currentUser?.id);

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">My Bookings</h1>
          <p className="text-[13.5px] text-[#64746B] mt-0.5">Track your submitted and confirmed venue reservations.</p>
        </div>
        <Link to="/faculty/book">
          <Button variant="primary" size="sm">Book Venue</Button>
        </Link>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[720px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4 font-semibold">Ref</th>
              <th className="py-3 px-4 font-semibold">Event / Session</th>
              <th className="py-3 px-4 font-semibold">Venue</th>
              <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
              <th className="py-3 px-4 font-semibold">Target Group</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {mine.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center text-[#64746B]">
                  No bookings submitted yet.
                </td>
              </tr>
            ) : (
              mine.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                  <td className="py-3 px-4 font-mono text-[12px] text-[#315C50]">{b.id}</td>
                  <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                  <td className="py-3 px-4 text-[#64746B]">{b.venueName}</td>
                  <td className="py-3 px-4 text-[#183A37] whitespace-nowrap">
                    {formatReadableDate(b.date)} · {b.startTime}–{b.endTime}
                  </td>
                  <td className="py-3 px-4 text-[#64746B]">
                    {b.targetYears?.length ? `${b.targetYears.join(', ')} (${(b.targetSections || []).join(', ')})` : b.department}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#183A37]">
                      <span className={`w-2 h-2 rounded-full ${STATUS_DOT[b.status]}`} />
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {b.status !== 'Cancelled' && b.status !== 'Completed' && b.status !== 'Rejected' ? (
                      <button
                        type="button"
                        onClick={() => {
                          cancelBooking(b.id, currentUser?.fullName || 'Faculty', 'faculty');
                          showToast(`Booking ${b.id} cancelled.`, 'info');
                        }}
                        className="text-[12px] font-semibold text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="text-[12px] text-[#94A3B8]">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const FacultySchedulePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings } = useCampusData();
  const todayIso = toIsoDateLocal(new Date());
  const [anchorDate, setAnchorDate] = useState(todayIso);

  const deptBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.department === currentUser?.department && b.status !== 'Cancelled' && b.status !== 'Rejected')
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)),
    [bookings, currentUser]
  );

  const shift = (days: number) => {
    const [y, m, d] = anchorDate.split('-').map(Number);
    setAnchorDate(toIsoDateLocal(new Date(y, (m || 1) - 1, (d || 1) + days)));
  };

  const dayItems = deptBookings.filter((b) => b.date === anchorDate);

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">Department Schedule</h1>
          <p className="text-[13.5px] text-[#64746B] mt-0.5">{currentUser?.department}</p>
        </div>
        <div className="inline-flex items-center border border-[#E2E5DC] rounded-[4px] bg-[#FFFEFB] overflow-hidden">
          <button type="button" onClick={() => shift(-1)} className="h-8 w-8 inline-flex items-center justify-center hover:bg-[#E8EDE4] cursor-pointer">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setAnchorDate(todayIso)} className="h-8 px-3 text-[12px] font-semibold border-x border-[#E2E5DC] hover:bg-[#E8EDE4] cursor-pointer">
            Today
          </button>
          <button type="button" onClick={() => shift(1)} className="h-8 w-8 inline-flex items-center justify-center hover:bg-[#E8EDE4] cursor-pointer">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
        <div className="px-5 py-3 border-b border-[#E2E5DC] font-bold text-[14px] text-[#183A37]">
          {formatReadableDate(anchorDate)}
        </div>
        {dayItems.length === 0 ? (
          <div className="p-6 text-[13.5px] text-[#64746B]">No departmental sessions scheduled on this date.</div>
        ) : (
          <div className="divide-y divide-[#E2E5DC]">
            {dayItems.map((b) => (
              <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-[13.5px]">
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-[#315C50] tabular-nums">{b.startTime}–{b.endTime}</span>
                  <div>
                    <p className="font-bold text-[#183A37]">{b.eventName}</p>
                    <p className="text-[12px] text-[#64746B]">{b.venueName} · {b.requesterName}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#183A37]">
                  <span className={`w-2 h-2 rounded-full ${STATUS_DOT[b.status]}`} />
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const FacultyStudentAllocationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings } = useCampusData();

  const allocations = bookings.filter(
    (b) => b.department === currentUser?.department && b.status === 'Approved'
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4">
        <h1 className="text-[22px] font-bold text-[#183A37]">Student Allocations</h1>
        <p className="text-[13.5px] text-[#64746B] mt-0.5">
          Confirmed venue allocations visible to eligible {currentUser?.department} students.
        </p>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[680px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4 font-semibold">Event Title</th>
              <th className="py-3 px-4 font-semibold">Target Group</th>
              <th className="py-3 px-4 font-semibold">Venue</th>
              <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
              <th className="py-3 px-4 font-semibold">Coordinator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {allocations.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#64746B]">
                  No confirmed allocations yet.
                </td>
              </tr>
            ) : (
              allocations.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                  <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                  <td className="py-3 px-4 text-[#315C50] font-medium">
                    {b.department}
                    {b.targetYears?.length ? ` · ${b.targetYears.join(', ')}` : ''}
                    {b.targetSections?.length ? ` · Sec ${b.targetSections.join(', ')}` : ''}
                  </td>
                  <td className="py-3 px-4 text-[#64746B]">{b.venueName}</td>
                  <td className="py-3 px-4 text-[#183A37] whitespace-nowrap">
                    {formatReadableDate(b.date)} · {b.startTime}–{b.endTime}
                  </td>
                  <td className="py-3 px-4 text-[#64746B]">{b.facultyCoordinator || b.requesterName}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const FacultyStudentNotificationsPage: React.FC = () => {
  const { notifications } = useCampusData();
  const studentNotes = notifications.filter(
    (n) => n.targetRoles.includes('student') || n.targetRoles.includes('faculty')
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4">
        <h1 className="text-[22px] font-bold text-[#183A37]">Student Notifications</h1>
        <p className="text-[13.5px] text-[#64746B] mt-0.5">
          Allocation alerts and schedule notifications delivered to eligible groups.
        </p>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] divide-y divide-[#E2E5DC]">
        {studentNotes.length === 0 ? (
          <div className="p-6 text-[13.5px] text-[#64746B]">No notifications dispatched yet.</div>
        ) : (
          studentNotes.map((n) => (
            <div key={n.id} className="px-5 py-3.5 flex items-start justify-between gap-4 text-[13px]">
              <div>
                <p className="font-semibold text-[#183A37]">{n.title}</p>
                <p className="text-[#64746B] mt-0.5">{n.message}</p>
              </div>
              <span className="text-[11.5px] text-[#64746B] whitespace-nowrap">{n.createdAt}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const FacultyRaiseComplaintPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings, reportMaintenance } = useCampusData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [venueId, setVenueId] = useState(venues[0]?.id || '');
  const [bookingId, setBookingId] = useState('');
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [issueTitle, setIssueTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('Medium');
  const [attachmentName, setAttachmentName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const venue = venues.find((v) => v.id === venueId);
    if (!venue) return;

    reportMaintenance({
      venueId: venue.id,
      venueName: venue.name,
      bookingId: bookingId || undefined,
      category,
      equipmentName: category,
      issueTitle: issueTitle.trim(),
      description: description.trim(),
      priority,
      reportedBy: currentUser?.fullName || 'Faculty',
      reportedRole: 'faculty',
      attachmentName: attachmentName || undefined,
    });

    showToast('Technical complaint submitted and administrators notified.', 'success');
    navigate('/faculty/complaints');
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="border-b border-[#E2E5DC] pb-4">
        <h1 className="text-[22px] font-bold text-[#183A37]">Raise Complaint</h1>
        <p className="text-[13.5px] text-[#64746B] mt-0.5">
          Report venue or equipment issues to the administration maintenance queue.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Venue</label>
            <select
              required
              value={venueId}
              onChange={(e) => setVenueId(e.target.value)}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Associated Booking (Optional)</label>
            <select
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            >
              <option value="">None</option>
              {bookings
                .filter((b) => b.department === currentUser?.department)
                .map((b) => (
                  <option key={b.id} value={b.id}>{b.id} — {b.eventName}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Issue Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            >
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as MaintenanceTicket['priority'])}
              className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Complaint Title</label>
          <input
            type="text"
            required
            value={issueTitle}
            onChange={(e) => setIssueTitle(e.target.value)}
            placeholder="e.g., Overhead projector HDMI port unresponsive"
            className="w-full h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
          />
        </div>

        <div>
          <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Detailed Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide observed symptoms and impact on upcoming sessions."
            className="w-full p-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[13.5px]"
          />
        </div>

        <div>
          <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">Image Attachment (Optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
            className="text-[12.5px] text-[#64746B]"
          />
          {attachmentName && (
            <p className="text-[11.5px] text-[#315C50] mt-1">Attached: {attachmentName}</p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E2E5DC]">
          <Link to="/faculty/complaints">
            <Button type="button" variant="secondary" size="sm">Cancel</Button>
          </Link>
          <Button type="submit" variant="primary" size="sm">Submit Complaint</Button>
        </div>
      </form>
    </div>
  );
};

export const FacultyMyComplaintsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { maintenanceTickets } = useCampusData();

  const mine = maintenanceTickets.filter(
    (t) => t.reportedBy === currentUser?.fullName || t.reportedRole === 'faculty'
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">My Complaints</h1>
          <p className="text-[13.5px] text-[#64746B] mt-0.5">
            Track resolution status: Reported &rarr; Assigned &rarr; In Progress &rarr; Resolved &rarr; Closed.
          </p>
        </div>
        <Link to="/faculty/complaints/new">
          <Button variant="primary" size="sm">Raise Complaint</Button>
        </Link>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[740px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4 font-semibold">Reference</th>
              <th className="py-3 px-4 font-semibold">Issue &amp; Category</th>
              <th className="py-3 px-4 font-semibold">Venue</th>
              <th className="py-3 px-4 font-semibold">Priority</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">Admin Response</th>
              <th className="py-3 px-4 font-semibold">Reported</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {mine.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#64746B]">
                  No technical complaints submitted.
                </td>
              </tr>
            ) : (
              mine.map((t) => (
                <tr key={t.id} className="hover:bg-[#F8F5EF]/60">
                  <td className="py-3 px-4 font-mono text-[12px] text-[#315C50]">{t.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#183A37]">{t.issueTitle}</div>
                    <div className="text-[11.5px] text-[#64746B]">{t.category || t.equipmentName}</div>
                  </td>
                  <td className="py-3 px-4 text-[#64746B]">{t.venueName}</td>
                  <td className="py-3 px-4 text-[#183A37] font-medium">{t.priority}</td>
                  <td className="py-3 px-4 font-semibold text-[#315C50]">{t.status}</td>
                  <td className="py-3 px-4 text-[#64746B]">
                    {t.resolutionNotes || t.assignedTo || 'Awaiting admin review'}
                  </td>
                  <td className="py-3 px-4 text-[#64746B] whitespace-nowrap">{t.createdAt}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Preserved export for Admin Event Management route (/admin/events)
export const FacultyEventManagementPage: React.FC = () => {
  const { bookings } = useCampusData();
  const approved = bookings.filter((b) => b.status === 'Approved');

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-4">
        <h1 className="text-[22px] font-bold text-[#183A37]">Event Management</h1>
        <p className="text-[13.5px] text-[#64746B] mt-0.5">
          Confirmed campus events and scheduled facility allocations.
        </p>
      </div>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] divide-y divide-[#E2E5DC]">
        {approved.map((b) => (
          <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-[13px]">
            <div>
              <p className="font-bold text-[#183A37]">{b.eventName}</p>
              <p className="text-[#64746B]">
                {b.venueName} · {formatReadableDate(b.date)} · {b.startTime}–{b.endTime} · {b.department}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#183A37]">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              Approved
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
