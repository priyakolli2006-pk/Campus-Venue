import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  Cpu,
  LayoutDashboard,
  Megaphone,
  Settings,
  User,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardLayout, type SidebarGroup } from '@/layouts/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { BookingStatusBadge } from '@/components/shared/StatusBadge';
import { DashboardHeroBanner } from '@/components/shared/DashboardHeroBanner';
import { StatCard } from '@/components/common/StatCard';
import { Pagination } from '@/components/common/Pagination';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';

const ADMIN_GROUPS: SidebarGroup[] = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ],
  },
  {
    heading: 'Venue Operations',
    items: [
      { label: 'Venue Management', to: '/admin/venues', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Booking Requests', to: '/admin/requests', icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: 'All Bookings', to: '/admin/all-bookings', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Master Calendar', to: '/admin/calendar', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Conflict Management', to: '/admin/conflicts', icon: <AlertTriangle className="w-4 h-4" /> },
      { label: 'Event Management', to: '/admin/events', icon: <CalendarCheck className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Infrastructure',
    items: [
      { label: 'Equipment Management', to: '/admin/equipment', icon: <Cpu className="w-4 h-4" /> },
      { label: 'Maintenance', to: '/admin/maintenance', icon: <Wrench className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Administration',
    items: [
      { label: 'User Management', to: '/admin/users', icon: <UserCheck className="w-4 h-4" /> },
      { label: 'Reports & Analytics', to: '/admin/analytics', icon: <BarChart3 className="w-4 h-4" /> },
      { label: 'Announcements', to: '/admin/announcements', icon: <Megaphone className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Notifications', to: '/admin/notifications', icon: <Bell className="w-4 h-4" /> },
      { label: 'Settings', to: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
      { label: 'My Profile', to: '/admin/profile', icon: <User className="w-4 h-4" /> },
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

export const AdminOverviewPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, venues, maintenanceTickets } = useCampusData();
  const pendingApproval = bookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Under Review'
  );
  const openTickets = maintenanceTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed'
  );
  const utilizationData = venues.map((v) => ({
    name: v.code,
    bookings: bookings.filter((b) => b.venueId === v.id).length,
  }));

  return (
    <div className="space-y-5">
      <DashboardHeroBanner
        welcomeText={`Admin Operations · ${currentUser?.fullName || 'Administrator'}`}
        heading="Manage Campus Spaces Efficiently"
        description="Review incoming booking requests, resolve scheduling conflicts, oversee maintenance tickets, and keep campus venues ready."
        actionLabel="Review Booking Requests"
        actionTo="/admin/requests"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Total / Available"
          value={`${venues.filter((v) => v.status === 'Available').length} / ${venues.length}`}
          accentColor="#16A34A"
          icon={<Building2 className="w-4 h-4" />}
        />
        <StatCard
          label="Pending Approvals"
          value={pendingApproval.length}
          accentColor="#D97706"
          icon={<ClipboardCheck className="w-4 h-4" />}
        />
        <StatCard
          label="Active Events"
          value={bookings.filter((b) => b.status === 'Approved').length}
          accentColor="#315C50"
          icon={<CalendarCheck className="w-4 h-4" />}
        />
        <StatCard
          label="Maintenance Issues"
          value={openTickets.length}
          accentColor="#EA580C"
          icon={<Wrench className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
          <h2 className="text-[16px] font-bold text-[#183A37] mb-4">Venue Utilization (Demo)</h2>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DC" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64746B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64746B' }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#183A37" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-4">
          <h2 className="text-[16px] font-bold text-[#183A37]">Urgent Equipment &amp; Approval Alerts</h2>
          <div className="divide-y divide-[#E2E5DC]">
            {openTickets.slice(0, 2).map((t) => (
              <div key={t.id} className="py-2.5 text-[13.5px]">
                <span className="font-bold text-[#EA580C] mr-2">[{t.priority}]</span>
                <span className="font-semibold text-[#183A37]">{t.issueTitle}</span>
                <span className="text-[#64746B]"> — {t.venueName}</span>
              </div>
            ))}
            {pendingApproval.slice(0, 3).map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-[13.5px]">
                <div>
                  <p className="font-semibold text-[#183A37]">{b.eventName}</p>
                  <p className="text-[12px] text-[#64746B]">{b.venueName} · {b.date}</p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminBookingRequestsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, adminDecideBooking } = useCampusData();
  const { showToast } = useToast();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState('');

  const queue = bookings.filter((b) => b.status === 'Pending' || b.status === 'Under Review');

  const handleDecision = (id: string, approve: boolean) => {
    setActionError('');
    if (!approve && !reasons[id]?.trim()) {
      setActionError('Please enter a rejection reason before rejecting a booking.');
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
    showToast(`Booking ${id} ${approve ? 'approved' : 'rejected'}`, approve ? 'success' : 'info');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Booking Requests</h1>
        <p className="text-[14px] text-[#64746B]">
          Review, approve, or reject requests with remarks. Overlap validation prevents double bookings.
        </p>
      </div>

      {actionError && (
        <div className="p-3 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13.5px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {queue.length === 0 ? (
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-8 text-center text-[14px] text-[#64746B]">
          All booking requests have been processed.
        </div>
      ) : (
        <div className="space-y-4">
          {queue.map((b) => (
            <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[12px] font-bold text-[#315C50]">{b.id}</span>
                  <h2 className="text-[16px] font-bold text-[#183A37]">{b.eventName}</h2>
                  <p className="text-[13px] text-[#64746B]">
                    {b.venueName} · {b.date} ({b.startTime}–{b.endTime}) · {b.expectedParticipants} participants · {b.requesterName}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </div>

              {b.facultyRecommendation && (
                <p className="text-[12.5px] bg-[#E8EDE4] px-3 py-1.5 rounded-[6px] text-[#183A37]">
                  Faculty Note: {b.facultyRecommendation}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <input
                  type="text"
                  value={reasons[b.id] || ''}
                  onChange={(e) => setReasons((p) => ({ ...p, [b.id]: e.target.value }))}
                  placeholder="Approval remarks or mandatory rejection reason..."
                  className="flex-1 h-9 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13.5px]"
                />
                <Button variant="primary" size="sm" onClick={() => handleDecision(b.id, true)}>
                  Approve Booking
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDecision(b.id, false)}>
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminAllBookingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, cancelBooking } = useCampusData();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase();
    const matchQ =
      b.eventName.toLowerCase().includes(q) ||
      b.venueName.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q);
    const matchS = statusFilter === 'All' || b.status === statusFilter;
    return matchQ && matchS;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] font-bold text-[#183A37]">All Campus Bookings</h1>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search ID, event, or venue..."
          className="flex-1 min-w-[200px] h-9 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13.5px]"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
        >
          {['All', 'Pending', 'Under Review', 'Approved', 'Rejected', 'Cancelled', 'Completed'].map((s) => (
            <option key={s} value={s}>Status: {s}</option>
          ))}
        </select>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Schedule</th>
              <th className="py-3 px-4">Organizer</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {paginated.map((b) => (
              <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#315C50]">{b.id}</td>
                <td className="py-3 px-4 font-semibold text-[#183A37]">{b.eventName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.venueName}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.date} · {b.startTime}–{b.endTime}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.requesterName}</td>
                <td className="py-3 px-4"><BookingStatusBadge status={b.status} /></td>
                <td className="py-3 px-4 text-right">
                  {b.status === 'Approved' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        cancelBooking(b.id, currentUser?.fullName || 'Admin', 'admin');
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

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export const AdminUserVerificationPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, verifyUserAccount } = useCampusData();
  const campusUsers = users.filter((u) => u.role === 'student' || u.role === 'faculty');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">User Management</h1>
        <p className="text-[14px] text-[#64746B]">
          Verify student and faculty accounts within authorized administrative scope.
        </p>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {campusUsers.map((u) => (
              <tr key={u.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#183A37]">{u.fullName}</td>
                <td className="py-3 px-4 capitalize text-[#64746B]">{u.role}</td>
                <td className="py-3 px-4 text-[#64746B]">{u.identifier}</td>
                <td className="py-3 px-4 text-[#64746B]">{u.department}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-[6px] text-[11.5px] font-semibold ${
                      u.verified ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#FEF3C7] text-[#D97706]'
                    }`}
                  >
                    {u.verified ? 'Verified' : 'Pending'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <Button
                    variant={u.verified ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() =>
                      verifyUserAccount(
                        u.id,
                        !u.verified,
                        currentUser?.fullName || 'Admin',
                        'admin'
                      )
                    }
                  >
                    {u.verified ? 'Revoke' : 'Verify Account'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
