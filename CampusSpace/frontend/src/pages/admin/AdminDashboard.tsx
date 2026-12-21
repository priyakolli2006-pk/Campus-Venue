import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  Download,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Search,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import { DashboardLayout, type SidebarGroup } from '@/layouts/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { Modal } from '@/components/common/Modal';
import { Pagination } from '@/components/common/Pagination';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';
import { formatReadableDate, toIsoDateLocal } from '@/utils/availability';
import {
  detectSchedulingConflicts,
  recommendAlternatives,
  timesOverlap,
} from '@/utils/schedulingEngine';
import type { Booking, UserAccount } from '@/types';

const ADMIN_GROUPS: SidebarGroup[] = [
  {
    heading: 'Operations',
    items: [
      { label: 'Dashboard', to: '/admin', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
      { label: 'Booking Approvals', to: '/admin/requests', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: 'Master Schedule', to: '/admin/calendar', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Conflict Management', to: '/admin/conflicts', icon: <AlertTriangle className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Campus Management',
    items: [
      { label: 'Venue Management', to: '/admin/venues', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Student Management', to: '/admin/students', icon: <GraduationCap className="w-4 h-4" /> },
      { label: 'Faculty Management', to: '/admin/faculty', icon: <Users className="w-4 h-4" /> },
      { label: 'Attendance', to: '/admin/attendance', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: 'Departments', to: '/admin/departments', icon: <Building2 className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Infrastructure',
    items: [
      { label: 'Equipment Management', to: '/admin/equipment', icon: <Cpu className="w-4 h-4" /> },
      { label: 'Technical Complaints', to: '/admin/maintenance', icon: <Wrench className="w-4 h-4" /> },
      { label: 'Maintenance Schedule', to: '/admin/maintenance-schedule', icon: <Calendar className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Administration',
    items: [
      { label: 'Notifications', to: '/admin/notifications', icon: <Bell className="w-4 h-4" /> },
      { label: 'Reports and Analytics', to: '/admin/analytics', icon: <BarChart3 className="w-4 h-4" /> },
      { label: 'Activity Logs', to: '/admin/activity-logs', icon: <FileText className="w-4 h-4" /> },
      { label: 'Profile', to: '/admin/profile', icon: <User className="w-4 h-4" /> },
    ],
  },
];

export const AdminLayout: React.FC = () => (
  <DashboardLayout
    roleLabel="Admin"
    sidebarGroups={ADMIN_GROUPS}
    notificationsPath="/admin/notifications"
    profilePath="/admin/profile"
    venuesPath="/admin/venues"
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

const TIMELINE_SLOTS = [
  { start: '08:00', end: '10:00', label: '08–10' },
  { start: '10:00', end: '12:00', label: '10–12' },
  { start: '12:00', end: '14:00', label: '12–14' },
  { start: '14:00', end: '16:00', label: '14–16' },
  { start: '16:00', end: '18:00', label: '16–18' },
  { start: '18:00', end: '20:00', label: '18–20' },
];

export const AdminOverviewPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, venues, maintenanceTickets, auditLogs } = useCampusData();
  const todayIso = toIsoDateLocal(new Date());

  const pendingApprovals = bookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Under Review'
  );
  const activeEvents = bookings.filter((b) => b.status === 'Approved' && b.date >= todayIso);
  const openComplaints = maintenanceTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed'
  );
  const conflicts = useMemo(
    () => detectSchedulingConflicts(bookings, venues),
    [bookings, venues]
  );

  return (
    <div className="space-y-5">
      {/* Compact Operations Heading */}
      <div className="border-b border-[#E2E5DC] pb-3.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#183A37]">
            Campus Operations
          </h1>
          <p className="text-[13px] text-[#64746B] mt-0.5">
            {currentUser?.fullName || 'Administrator'} · {formatReadableDate(todayIso)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/requests">
            <Button variant="primary" size="sm">Review Approvals</Button>
          </Link>
          <Link to="/admin/calendar">
            <Button variant="secondary" size="sm">Master Schedule</Button>
          </Link>
        </div>
      </div>

      {/* Single Horizontal Operational Summary Strip */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] grid grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-[#E2E5DC]">
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] text-[#64746B]">Pending Approvals</span>
          <span className="text-[20px] font-bold text-[#D97706] tabular-nums">{pendingApprovals.length}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] text-[#64746B]">Conflicts</span>
          <span className="text-[20px] font-bold text-[#DC2626] tabular-nums">{conflicts.length}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] text-[#64746B]">Active Events</span>
          <span className="text-[20px] font-bold text-[#183A37] tabular-nums">{activeEvents.length}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] text-[#64746B]">Open Complaints</span>
          <span className="text-[20px] font-bold text-[#315C50] tabular-nums">{openComplaints.length}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2 col-span-2 lg:col-span-1">
          <span className="text-[12.5px] text-[#64746B]">Available Venues</span>
          <span className="text-[20px] font-bold text-[#16A34A] tabular-nums">
            {venues.filter((v) => v.status === 'Available').length}/{venues.length}
          </span>
        </div>
      </div>

      {/* Primary Visual Element: Today's Master Venue Schedule Timeline */}
      <section className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E5DC] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-bold text-[#183A37]">
            Today&apos;s Master Venue Schedule — {formatReadableDate(todayIso)}
          </h2>
          <div className="flex items-center gap-3 text-[11.5px] text-[#64746B]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#183A37]" /> Confirmed
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#D97706]" /> Pending
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#D8C3A5]" /> Maintenance
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[200px_repeat(6,minmax(0,1fr))] border-b border-[#E2E5DC] bg-[#F8F5EF] text-[11px] font-semibold uppercase tracking-wider text-[#64746B]">
              <div className="px-3.5 py-2 border-r border-[#E2E5DC]">Venue</div>
              {TIMELINE_SLOTS.map((s) => (
                <div key={s.start} className="px-2 py-2 text-center border-r last:border-r-0 border-[#E2E5DC]">
                  {s.label}
                </div>
              ))}
            </div>
            <div className="divide-y divide-[#E2E5DC]">
              {venues.map((v) => {
                const dayBookings = bookings.filter(
                  (b) => b.venueId === v.id && b.date === todayIso && b.status !== 'Cancelled' && b.status !== 'Rejected'
                );
                return (
                  <div key={v.id} className="grid grid-cols-[200px_repeat(6,minmax(0,1fr))] items-stretch">
                    <div className="px-3.5 py-2.5 border-r border-[#E2E5DC]">
                      <p className="text-[12.5px] font-semibold text-[#183A37] truncate">{v.name}</p>
                      <p className="text-[11px] text-[#64746B]">{v.code} · {v.capacity} seats</p>
                    </div>
                    {TIMELINE_SLOTS.map((slot) => {
                      if (v.status === 'Maintenance') {
                        return (
                          <div key={slot.start} className="p-1 border-r last:border-r-0 border-[#E2E5DC] flex items-center">
                            <div className="w-full h-8 rounded-[3px] bg-[#D8C3A5]/55 text-[#183A37] text-[10.5px] font-medium flex items-center justify-center">
                              Blocked
                            </div>
                          </div>
                        );
                      }
                      const hit = dayBookings.find((b) =>
                        timesOverlap(b.startTime, b.endTime, slot.start, slot.end)
                      );
                      if (!hit) {
                        return (
                          <div key={slot.start} className="p-1 border-r last:border-r-0 border-[#E2E5DC] bg-[#F8F5EF]/30" />
                        );
                      }
                      const isApproved = hit.status === 'Approved';
                      return (
                        <div key={slot.start} className="p-1 border-r last:border-r-0 border-[#E2E5DC] flex items-center">
                          <div
                            title={`${hit.eventName} (${hit.department})`}
                            className={`w-full h-8 px-1.5 rounded-[3px] text-[10.5px] font-medium flex items-center justify-center truncate ${
                              isApproved
                                ? 'bg-[#183A37] text-white'
                                : 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/40'
                            }`}
                          >
                            {hit.department.split(' ')[0]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Operational Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
          <div className="px-4 py-3 border-b border-[#E2E5DC] flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#183A37]">Pending Faculty Requests</h2>
            <Link to="/admin/requests" className="text-[12px] font-semibold text-[#315C50] hover:underline">
              Process Queue
            </Link>
          </div>
          {pendingApprovals.length === 0 ? (
            <div className="p-4 text-[13px] text-[#64746B]">No pending requests.</div>
          ) : (
            <div className="divide-y divide-[#E2E5DC]">
              {pendingApprovals.slice(0, 4).map((b) => (
                <div key={b.id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-[12.5px]">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#183A37] truncate">{b.eventName}</p>
                    <p className="text-[#64746B] truncate">
                      {b.venueName} · {formatReadableDate(b.date)} · {b.startTime}–{b.endTime} · {b.requesterName}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#183A37] shrink-0">
                    <span className={`w-2 h-2 rounded-full ${STATUS_DOT[b.status]}`} />
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px]">
          <div className="px-4 py-3 border-b border-[#E2E5DC] flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#183A37]">Complaints &amp; Recent Activity</h2>
            <Link to="/admin/maintenance" className="text-[12px] font-semibold text-[#315C50] hover:underline">
              Complaints
            </Link>
          </div>
          <div className="divide-y divide-[#E2E5DC]">
            {openComplaints.slice(0, 2).map((t) => (
              <div key={t.id} className="px-4 py-2.5 text-[12.5px]">
                <span className="font-mono text-[#315C50] mr-2">{t.id}</span>
                <span className="font-semibold text-[#183A37]">{t.issueTitle}</span>
                <span className="text-[#64746B]"> — {t.venueName} ({t.priority})</span>
              </div>
            ))}
            {auditLogs.slice(0, 3).map((a) => (
              <div key={a.id} className="px-4 py-2 text-[12px] text-[#64746B] flex justify-between gap-2">
                <span className="truncate">
                  <strong className="text-[#183A37]">{a.actorName}</strong> · {a.action} ({a.target})
                </span>
                <span className="shrink-0">{a.timestamp}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export const AdminBookingRequestsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, venues, adminDecideBooking } = useCampusData();
  const { showToast } = useToast();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState('');

  const queue = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'Pending' || b.status === 'Under Review')
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [bookings]
  );

  const handleDecision = (id: string, approve: boolean) => {
    setActionError('');
    if (!approve && !reasons[id]?.trim()) {
      setActionError('Please enter a reason before rejecting or requesting changes.');
      return;
    }
    const res = adminDecideBooking(
      id,
      approve,
      currentUser?.fullName || 'Admin',
      'admin',
      reasons[id]
    );
    if (!res.ok) {
      setActionError(res.error || 'Could not update booking.');
      return;
    }
    showToast(`Booking ${id} ${approve ? 'approved' : 'rejected'}.`, approve ? 'success' : 'info');
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5">
        <h1 className="text-[22px] font-bold text-[#183A37]">Booking Approvals</h1>
        <p className="text-[13px] text-[#64746B] mt-0.5">
          Ordered first-come-first-served. Conflicting or unavailable slots cannot be approved.
        </p>
      </div>

      {actionError && (
        <div role="alert" className="p-3 rounded-[4px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {queue.length === 0 ? (
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-6 text-[13.5px] text-[#64746B]">
          All faculty booking requests have been processed.
        </div>
      ) : (
        <div className="space-y-4">
          {queue.map((b) => {
            const conflict = bookings.find(
              (other) =>
                other.id !== b.id &&
                other.venueId === b.venueId &&
                other.date === b.date &&
                other.status === 'Approved' &&
                timesOverlap(other.startTime, other.endTime, b.startTime, b.endTime)
            );
            const recs = conflict ? recommendAlternatives(b, venues, bookings) : [];
            return (
              <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[11.5px] font-mono text-[#315C50]">
                      <span>{b.id}</span>
                      <span>·</span>
                      <span>Submitted {b.createdAt}</span>
                    </div>
                    <h2 className="text-[16px] font-bold text-[#183A37] mt-0.5">{b.eventName}</h2>
                    <p className="text-[12.5px] text-[#64746B]">
                      {b.venueName} · {formatReadableDate(b.date)} ({b.startTime}–{b.endTime}) · {b.expectedParticipants} participants · {b.requesterName} ({b.department})
                    </p>
                    {(b.targetYears?.length || b.targetSections?.length) && (
                      <p className="text-[12px] text-[#315C50] font-medium mt-0.5">
                        Target Group: {b.department} · {(b.targetYears || []).join(', ')} · Section {(b.targetSections || []).join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#183A37]">
                    <span className={`w-2 h-2 rounded-full ${STATUS_DOT[b.status]}`} />
                    {b.status}
                  </span>
                </div>

                {conflict && (
                  <div className="p-3 rounded-[4px] bg-[#FEF3C7]/60 border border-[#D97706]/30 text-[12.5px] space-y-1.5">
                    <p className="font-semibold text-[#92400E]">
                      Conflict with confirmed booking {conflict.id} ({conflict.eventName}, {conflict.startTime}–{conflict.endTime}).
                    </p>
                    {recs.length > 0 && (
                      <p className="text-[#183A37]">
                        <strong>Recommended alternative:</strong> {recs[0].venueName} · {recs[0].startTime}–{recs[0].endTime} ({recs[0].reason})
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <input
                    type="text"
                    value={reasons[b.id] || ''}
                    onChange={(e) => setReasons((prev) => ({ ...prev, [b.id]: e.target.value }))}
                    placeholder="Reason for rejection or suggested alternative timing/venue"
                    className="flex-1 h-9 px-3 rounded-[4px] border border-[#E2E5DC] text-[13px] bg-[#FFFFFF]"
                  />
                  <Button variant="secondary" size="sm" onClick={() => handleDecision(b.id, false)}>
                    Reject / Suggest Alt
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={Boolean(conflict)}
                    onClick={() => handleDecision(b.id, true)}
                  >
                    Approve &amp; Allocate
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AdminMasterSchedulePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, bookings, departments, rescheduleBooking } = useCampusData();
  const { showToast } = useToast();
  const todayIso = toIsoDateLocal(new Date());

  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [rescheduleErr, setRescheduleErr] = useState('');

  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const matchDate = b.date === selectedDate;
        const matchDept = deptFilter === 'All' || b.department === deptFilter;
        const matchStatus = statusFilter === 'All' || b.status === statusFilter;
        return matchDate && matchDept && matchStatus && b.status !== 'Cancelled' && b.status !== 'Rejected';
      }),
    [bookings, selectedDate, deptFilter, statusFilter]
  );

  const shift = (days: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    setSelectedDate(toIsoDateLocal(new Date(y, (m || 1) - 1, (d || 1) + days)));
  };

  const openManage = (b: Booking) => {
    setSelectedBooking(b);
    setNewDate(b.date);
    setNewStart(b.startTime);
    setNewEnd(b.endTime);
    setRescheduleErr('');
  };

  const handleReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    const res = rescheduleBooking(
      selectedBooking.id,
      newDate,
      newStart,
      newEnd,
      currentUser?.fullName || 'Admin',
      'admin'
    );
    if (!res.ok) {
      setRescheduleErr(res.error || 'Could not reschedule booking.');
      return;
    }
    showToast(`Rescheduled ${selectedBooking.id}.`, 'success');
    setSelectedBooking(null);
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">Master Schedule</h1>
          <p className="text-[13px] text-[#64746B] mt-0.5">
            Venue-based timeline with department/status filters and validated rescheduling.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center border border-[#E2E5DC] rounded-[4px] bg-[#FFFEFB] overflow-hidden">
            <button type="button" onClick={() => shift(-1)} className="h-8 w-8 inline-flex items-center justify-center hover:bg-[#E8EDE4] cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setSelectedDate(todayIso)} className="h-8 px-3 text-[12px] font-semibold border-x border-[#E2E5DC] hover:bg-[#E8EDE4] cursor-pointer">
              Today
            </button>
            <button type="button" onClick={() => shift(1)} className="h-8 w-8 inline-flex items-center justify-center hover:bg-[#E8EDE4] cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="h-8 px-2.5 rounded-[4px] border border-[#E2E5DC] bg-[#FFFEFB] text-[12.5px]"
          />
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-8 px-2.5 rounded-[4px] border border-[#E2E5DC] bg-[#FFFEFB] text-[12.5px]"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-2.5 rounded-[4px] border border-[#E2E5DC] bg-[#FFFEFB] text-[12.5px]"
          >
            <option value="All">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
          </select>
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <div className="min-w-[780px]">
          <div className="grid grid-cols-[210px_repeat(6,minmax(0,1fr))] border-b border-[#E2E5DC] bg-[#F8F5EF] text-[11px] font-semibold uppercase tracking-wider text-[#64746B]">
            <div className="px-4 py-2.5 border-r border-[#E2E5DC]">Venue</div>
            {TIMELINE_SLOTS.map((s) => (
              <div key={s.start} className="px-2 py-2.5 text-center border-r last:border-r-0 border-[#E2E5DC]">
                {s.start}–{s.end}
              </div>
            ))}
          </div>
          <div className="divide-y divide-[#E2E5DC]">
            {venues.map((v) => {
              const rows = filteredBookings.filter((b) => b.venueId === v.id);
              return (
                <div key={v.id} className="grid grid-cols-[210px_repeat(6,minmax(0,1fr))] items-stretch">
                  <div className="px-4 py-3 border-r border-[#E2E5DC]">
                    <p className="text-[13px] font-semibold text-[#183A37] truncate">{v.name}</p>
                    <p className="text-[11px] text-[#64746B]">{v.category} · {v.capacity} seats</p>
                  </div>
                  {TIMELINE_SLOTS.map((slot) => {
                    if (v.status === 'Maintenance') {
                      return (
                        <div key={slot.start} className="p-1.5 border-r last:border-r-0 border-[#E2E5DC] flex items-center">
                          <div className="w-full h-9 rounded-[3px] bg-[#D8C3A5]/55 text-[#183A37] text-[11px] font-medium flex items-center justify-center">
                            Maintenance
                          </div>
                        </div>
                      );
                    }
                    const hit = rows.find((b) => timesOverlap(b.startTime, b.endTime, slot.start, slot.end));
                    if (!hit) {
                      return <div key={slot.start} className="p-1.5 border-r last:border-r-0 border-[#E2E5DC]" />;
                    }
                    return (
                      <div key={slot.start} className="p-1.5 border-r last:border-r-0 border-[#E2E5DC] flex items-center">
                        <button
                          type="button"
                          onClick={() => openManage(hit)}
                          className={`w-full h-9 px-2 rounded-[3px] text-[11px] font-medium truncate cursor-pointer ${
                            hit.status === 'Approved'
                              ? 'bg-[#183A37] text-white'
                              : 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/40'
                          }`}
                        >
                          {hit.eventName}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={selectedBooking ? `Manage ${selectedBooking.id} — ${selectedBooking.eventName}` : ''}
      >
        {selectedBooking && (
          <form onSubmit={handleReschedule} className="space-y-3.5 text-[13.5px]">
            <p className="text-[#64746B]">
              {selectedBooking.venueName} · {selectedBooking.department} · {selectedBooking.requesterName}
            </p>
            {rescheduleErr && (
              <p className="p-2.5 rounded-[4px] bg-[#FEE2E2] text-[#DC2626] text-[12.5px]">{rescheduleErr}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#183A37] mb-1">Date</label>
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full h-9 px-2.5 border border-[#E2E5DC] rounded-[4px]" required />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#183A37] mb-1">Start</label>
                <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} className="w-full h-9 px-2.5 border border-[#E2E5DC] rounded-[4px]" required />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#183A37] mb-1">End</label>
                <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} className="w-full h-9 px-2.5 border border-[#E2E5DC] rounded-[4px]" required />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Reschedule
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export const AdminConflictsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, venues, adminDecideBooking } = useCampusData();
  const { showToast } = useToast();

  const conflicts = useMemo(
    () => detectSchedulingConflicts(bookings, venues),
    [bookings, venues]
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5">
        <h1 className="text-[22px] font-bold text-[#183A37]">Conflict Management</h1>
        <p className="text-[13px] text-[#64746B] mt-0.5">
          Deterministic overlap detection with FCFS ordering and ranked alternative venue/time recommendations.
        </p>
      </div>

      {conflicts.length === 0 ? (
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-6 text-[13.5px] text-[#183A37]">
          No active scheduling conflicts detected across campus venues.
        </div>
      ) : (
        <div className="space-y-4">
          {conflicts.map((pair) => (
            <div key={pair.incoming.id} className="bg-[#FFFEFB] border border-[#D97706]/50 rounded-[6px] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold text-[#92400E]">
                <span>{pair.overlapType} · {pair.incoming.venueName} · {formatReadableDate(pair.incoming.date)}</span>
                <span>FCFS Priority: {pair.fcfsWinnerId}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                <div className="p-3.5 rounded-[4px] bg-[#E8EDE4] border border-[#E2E5DC]">
                  <p className="font-mono text-[11.5px] text-[#315C50]">{pair.conflictWith.id} · {pair.conflictWith.status}</p>
                  <p className="font-bold text-[#183A37] mt-0.5">{pair.conflictWith.eventName}</p>
                  <p className="text-[#64746B]">{pair.conflictWith.startTime}–{pair.conflictWith.endTime} · {pair.conflictWith.department}</p>
                </div>
                <div className="p-3.5 rounded-[4px] bg-[#FEF3C7]/50 border border-[#D97706]/30">
                  <p className="font-mono text-[11.5px] text-[#92400E]">{pair.incoming.id} · {pair.incoming.status}</p>
                  <p className="font-bold text-[#183A37] mt-0.5">{pair.incoming.eventName}</p>
                  <p className="text-[#64746B]">{pair.incoming.startTime}–{pair.incoming.endTime} · {pair.incoming.department}</p>
                </div>
              </div>

              {pair.recommendations.length > 0 && (
                <div className="border-t border-[#E2E5DC] pt-3 space-y-1.5">
                  <p className="text-[12px] font-semibold text-[#183A37]">Recommended Alternatives (Review Required)</p>
                  {pair.recommendations.map((rec) => (
                    <div key={rec.id} className="text-[12.5px] text-[#64746B] flex flex-wrap justify-between gap-2 bg-[#F8F5EF] px-3 py-2 rounded-[4px]">
                      <span>
                        <strong className="text-[#183A37]">{rec.venueName}</strong> · {formatReadableDate(rec.date)} {rec.startTime}–{rec.endTime}
                      </span>
                      <span>{rec.reason}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    adminDecideBooking(
                      pair.incoming.id,
                      false,
                      currentUser?.fullName || 'Admin',
                      'admin',
                      `Conflict with ${pair.conflictWith.id}. Alternative recommended.`
                    );
                    showToast(`Declined conflicting request ${pair.incoming.id}.`, 'info');
                  }}
                >
                  Reject Conflicting Request
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminStudentManagementPage: React.FC = () => {
  const { users, departments, bookings, toggleUserActive, verifyUserAccount, addOrImportStudents } = useCampusData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [inspectStudent, setInspectStudent] = useState<UserAccount | null>(null);

  const allStudents = useMemo(() => users.filter((u) => u.role === 'student'), [users]);
  const students = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allStudents
      .filter((u) => !q || u.fullName.toLowerCase().includes(q) || u.identifier.toLowerCase().includes(q))
      .filter((u) => deptFilter === 'All' || u.department === deptFilter);
  }, [allStudents, search, deptFilter]);

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const dataRows = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      return {
        identifier: cols[0] || '',
        fullName: cols[1] || '',
        email: cols[2] || '',
        department: cols[3] || '',
        academicYear: cols[4] || '3rd Year',
        section: cols[5] || 'A',
      };
    });
    const res = addOrImportStudents(
      dataRows,
      currentUser?.fullName || 'Admin',
      currentUser?.role || 'admin'
    );
    showToast(`Imported ${res.added} student(s), skipped ${res.skipped}.`, 'success');
    e.target.value = '';
  };

  const exportCsv = () => {
    const rows = [
      ['Institutional ID', 'Name', 'Email', 'Department', 'Year', 'Section', 'Verified', 'Active'],
      ...students.map((s) => [
        s.identifier,
        s.fullName,
        s.email,
        s.department,
        s.academicYear || '',
        s.section || '',
        String(s.verified),
        String(s.active),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campusspace-students.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">Student Management</h1>
          <p className="text-[13px] text-[#64746B] mt-0.5">
            {allStudents.length} registered · {allStudents.filter((s) => s.active).length} active · Read-only accounts (no booking permissions).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="h-8 px-3 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB] hover:bg-[#E8EDE4] text-[#183A37] text-[12.5px] font-semibold inline-flex items-center cursor-pointer">
            Import CSV
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <Button variant="secondary" size="sm" onClick={exportCsv}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-3 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by institutional ID or name"
            className="w-full h-9 pl-9 pr-3 border border-[#E2E5DC] rounded-[4px] bg-[#F8F5EF] text-[13px]"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="h-9 px-3 border border-[#E2E5DC] rounded-[4px] bg-[#F8F5EF] text-[13px]"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[680px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-4 font-mono text-[12px] text-[#315C50]">{s.identifier}</td>
                <td className="py-3 px-4 font-semibold text-[#183A37]">{s.fullName}</td>
                <td className="py-3 px-4 text-[#64746B]">{s.department}</td>
                <td className="py-3 px-4 text-[#183A37]">{s.active ? 'Active' : 'Inactive'} · {s.verified ? 'Verified' : 'Unverified'}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  {!s.verified && (
                    <button
                      type="button"
                      onClick={() => {
                        verifyUserAccount(s.id, true, currentUser?.fullName || 'Admin', 'admin');
                        showToast(`Verified ${s.identifier}.`, 'success');
                      }}
                      className="text-[12px] font-semibold text-[#16A34A] hover:underline cursor-pointer"
                    >
                      Verify
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectStudent(s)}
                    className="text-[12px] font-semibold text-[#315C50] hover:underline cursor-pointer"
                  >
                    Allocations
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleUserActive(s.id, currentUser?.fullName || 'Admin', 'admin')}
                    className="text-[12px] font-semibold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    {s.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(inspectStudent)}
        onClose={() => setInspectStudent(null)}
        title={inspectStudent ? `Allocations — ${inspectStudent.fullName}` : ''}
      >
        {inspectStudent && (
          <div className="space-y-2 text-[13px]">
            {bookings
              .filter((b) => b.department === inspectStudent.department && b.status === 'Approved')
              .map((b) => (
                <div key={b.id} className="p-2.5 border border-[#E2E5DC] rounded-[4px]">
                  <p className="font-semibold text-[#183A37]">{b.eventName}</p>
                  <p className="text-[#64746B]">{b.venueName} · {formatReadableDate(b.date)} · {b.startTime}–{b.endTime}</p>
                </div>
              ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export const AdminFacultyManagementPage: React.FC = () => {
  const { users, bookings, maintenanceTickets, toggleUserActive, verifyUserAccount } = useCampusData();
  const { currentUser } = useAuth();
  const faculty = users.filter((u) => u.role === 'faculty');

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5">
        <h1 className="text-[22px] font-bold text-[#183A37]">Faculty Management</h1>
        <p className="text-[13px] text-[#64746B] mt-0.5">Manage department faculty accounts, booking history, and complaints.</p>
      </div>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[700px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4">Bookings</th>
              <th className="py-3 px-4">Complaints</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {faculty.map((f) => (
              <tr key={f.id}>
                <td className="py-3 px-4 font-mono text-[12px] text-[#315C50]">{f.identifier}</td>
                <td className="py-3 px-4 font-semibold text-[#183A37]">{f.fullName}</td>
                <td className="py-3 px-4 text-[#64746B]">{f.department}</td>
                <td className="py-3 px-4 tabular-nums">{bookings.filter((b) => b.requesterId === f.id).length}</td>
                <td className="py-3 px-4 tabular-nums">{maintenanceTickets.filter((t) => t.reportedBy === f.fullName).length}</td>
                <td className="py-3 px-4">{f.active ? 'Active' : 'Inactive'}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  {!f.verified && (
                    <button
                      type="button"
                      onClick={() => verifyUserAccount(f.id, true, currentUser?.fullName || 'Admin', 'admin')}
                      className="text-[12px] font-semibold text-[#16A34A] hover:underline cursor-pointer"
                    >
                      Verify
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleUserActive(f.id, currentUser?.fullName || 'Admin', 'admin')}
                    className="text-[12px] font-semibold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    {f.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminMaintenanceSchedulePage: React.FC = () => {
  const { venues, bookings } = useCampusData();
  const blockedVenues = venues.filter((v) => v.status === 'Maintenance');

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5">
        <h1 className="text-[22px] font-bold text-[#183A37]">Maintenance Schedule</h1>
        <p className="text-[13px] text-[#64746B] mt-0.5">
          Venues blocked for maintenance and confirmed bookings impacted.
        </p>
      </div>
      {blockedVenues.length === 0 ? (
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] p-6 text-[13.5px] text-[#64746B]">
          No venues are currently under maintenance.
        </div>
      ) : (
        <div className="space-y-4">
          {blockedVenues.map((v) => {
            const affected = bookings.filter((b) => b.venueId === v.id && b.status === 'Approved');
            return (
              <div key={v.id} className="bg-[#FFFEFB] border border-[#D8C3A5] rounded-[6px] p-5 space-y-2">
                <p className="font-bold text-[#183A37]">{v.name} ({v.code})</p>
                <p className="text-[13px] text-[#64746B]">{v.maintenanceNote || 'Scheduled maintenance block.'}</p>
                <p className="text-[12.5px] text-[#315C50] font-medium">
                  Confirmed bookings impacted: {affected.length}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AdminActivityLogsPage: React.FC = () => {
  const { auditLogs } = useCampusData();
  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5">
        <h1 className="text-[22px] font-bold text-[#183A37]">Activity Logs</h1>
        <p className="text-[13px] text-[#64746B] mt-0.5">Recorded administrative decisions and operational changes.</p>
      </div>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[680px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4">Time</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Target</th>
              <th className="py-3 px-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {auditLogs.map((a) => (
              <tr key={a.id}>
                <td className="py-2.5 px-4 text-[#64746B] whitespace-nowrap">{a.timestamp}</td>
                <td className="py-2.5 px-4 font-semibold text-[#183A37]">{a.actorName}</td>
                <td className="py-2.5 px-4 font-mono text-[12px] text-[#315C50]">{a.action}</td>
                <td className="py-2.5 px-4 text-[#183A37]">{a.target}</td>
                <td className="py-2.5 px-4 text-[#64746B]">{a.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Preserved exports for compatibility
export const AdminAllBookingsPage: React.FC = () => {
  const { bookings } = useCampusData();
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const visible = bookings.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-5">
      <h1 className="text-[22px] font-bold text-[#183A37]">All Campus Bookings</h1>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[680px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4">Ref</th>
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Date &amp; Time</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {visible.map((b) => (
              <tr key={b.id}>
                <td className="py-2.5 px-4 font-mono text-[12px] text-[#315C50]">{b.id}</td>
                <td className="py-2.5 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                <td className="py-2.5 px-4 text-[#64746B]">{b.venueName}</td>
                <td className="py-2.5 px-4">{formatReadableDate(b.date)} · {b.startTime}–{b.endTime}</td>
                <td className="py-2.5 px-4">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        page={page}
        totalPages={Math.max(1, Math.ceil(bookings.length / pageSize))}
        onPageChange={setPage}
      />
    </div>
  );
};

export const AdminUserVerificationPage: React.FC = AdminStudentManagementPage;
