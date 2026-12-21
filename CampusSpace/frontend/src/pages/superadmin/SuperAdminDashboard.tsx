import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Building,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  DatabaseBackup,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  Megaphone,
  Plus,
  Settings,
  ShieldCheck,
  User,
  Users,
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
import type { BookingStatus } from '@/types';

const SUPERADMIN_GROUPS: SidebarGroup[] = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', to: '/superadmin', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ],
  },
  {
    heading: 'Institution Management',
    items: [
      { label: 'Campus Management', to: '/superadmin/campus', icon: <Building className="w-4 h-4" /> },
      { label: 'Department Management', to: '/superadmin/departments', icon: <Building2 className="w-4 h-4" /> },
      { label: 'User Management', to: '/superadmin/users', icon: <Users className="w-4 h-4" /> },
      { label: 'Admin Management', to: '/superadmin/admins', icon: <ShieldCheck className="w-4 h-4" /> },
      { label: 'Roles & Permissions', to: '/superadmin/permissions', icon: <KeyRound className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Campus Operations',
    items: [
      { label: 'Venue Management', to: '/superadmin/venues', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Booking Management', to: '/superadmin/bookings', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Master Calendar', to: '/superadmin/calendar', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Maintenance Monitoring', to: '/superadmin/maintenance', icon: <Wrench className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'System Administration',
    items: [
      { label: 'Reports & Analytics', to: '/superadmin/analytics', icon: <BarChart3 className="w-4 h-4" /> },
      { label: 'Audit Logs', to: '/superadmin/audit-logs', icon: <FileText className="w-4 h-4" /> },
      { label: 'System Security', to: '/superadmin/security', icon: <Lock className="w-4 h-4" /> },
      { label: 'Backup & Recovery', to: '/superadmin/backup', icon: <DatabaseBackup className="w-4 h-4" /> },
      { label: 'Announcements', to: '/superadmin/announcements', icon: <Megaphone className="w-4 h-4" /> },
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Notifications', to: '/superadmin/notifications', icon: <Bell className="w-4 h-4" /> },
      { label: 'System Settings', to: '/superadmin/settings', icon: <Settings className="w-4 h-4" /> },
      { label: 'My Profile', to: '/superadmin/profile', icon: <User className="w-4 h-4" /> },
    ],
  },
];

export const SuperAdminLayout: React.FC = () => (
  <DashboardLayout
    roleLabel="Super Admin"
    sidebarGroups={SUPERADMIN_GROUPS}
    notificationsPath="/superadmin/notifications"
    profilePath="/superadmin/profile"
    venuesPath="/superadmin/venues"
  />
);

export const SuperAdminOverviewPage: React.FC = () => {
  const { users, departments, venues, bookings, maintenanceTickets, auditLogs, settings } =
    useCampusData();

  return (
    <div className="space-y-5">
      <DashboardHeroBanner
        welcomeText={`${settings.institutionName} (${settings.institutionCode})`}
        heading="Your Campus. Complete Control."
        description="Govern institutional booking policies, manage departments and administrators, review audit trails, and monitor campus-wide utilization."
        actionLabel="View Audit Logs"
        actionTo="/superadmin/audit-logs"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Total Users"
          value={users.length}
          helper={`${users.filter((u) => u.role === 'admin' && u.active).length} active admins`}
          icon={<Users className="w-4 h-4" />}
        />
        <StatCard
          label="Venues & Depts"
          value={`${venues.length} / ${departments.length}`}
          accentColor="#315C50"
          icon={<Building2 className="w-4 h-4" />}
        />
        <StatCard
          label="Total Bookings"
          value={bookings.length}
          helper={`${bookings.filter((b) => b.status === 'Pending' || b.status === 'Under Review').length} pending`}
          accentColor="#16A34A"
          icon={<ClipboardList className="w-4 h-4" />}
        />
        <StatCard
          label="Open Maintenance"
          value={maintenanceTickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length}
          helper={`${auditLogs.length} audit entries`}
          accentColor="#EA580C"
          icon={<Wrench className="w-4 h-4" />}
        />
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
        <h2 className="text-[16px] font-bold text-[#183A37] mb-3">Recent Administrative Activity</h2>
        <div className="divide-y divide-[#E2E5DC]">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
              <div>
                <span className="font-bold text-[#315C50] mr-2">{log.action}</span>
                <span className="font-semibold text-[#183A37]">{log.target}</span>
                <p className="text-[12.5px] text-[#64746B]">{log.details}</p>
              </div>
              <span className="text-[12px] text-[#64746B]">
                {log.actorName} · {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SuperAdminCampusManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { buildings, addBuilding } = useCampusData();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [floors, setFloors] = useState(3);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    addBuilding(
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        floors,
        totalVenues: 0,
        accessibilityReady: true,
      },
      currentUser?.fullName || 'Super Admin'
    );
    setName('');
    setCode('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Campus Management</h1>
        <p className="text-[14px] text-[#64746B]">
          Manage campus buildings, floor counts, and infrastructure readiness.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Building Name *"
          className="md:col-span-2 h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. AB-III) *"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={floors}
            onChange={(e) => setFloors(Number(e.target.value))}
            className="w-20 h-10 px-2 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          />
          <Button type="submit" variant="primary" size="md" className="flex-1">
            Add Building
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {buildings.map((b) => (
          <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <span className="text-[11.5px] font-bold text-[#315C50]">{b.code}</span>
            <h2 className="text-[16px] font-bold text-[#183A37] mt-0.5">{b.name}</h2>
            <p className="text-[13px] text-[#64746B] mt-1">
              {b.floors} Floors · {b.totalVenues} Venues
            </p>
            <p className="text-[12px] text-[#16A34A] font-semibold mt-2">
              {b.accessibilityReady ? 'Wheelchair Accessible' : 'Standard Access'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SuperAdminUserManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, verifyUserAccount, toggleUserActive } = useCampusData();

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] font-bold text-[#183A37]">User Management</h1>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#183A37]">{u.fullName}</td>
                <td className="py-3 px-4 capitalize text-[#315C50] font-medium">{u.role}</td>
                <td className="py-3 px-4 text-[#64746B]">{u.identifier}</td>
                <td className="py-3 px-4 text-[#64746B]">{u.department}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-[6px] text-[11.5px] font-semibold ${
                      u.active ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#FEE2E2] text-[#DC2626]'
                    }`}
                  >
                    {u.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      verifyUserAccount(
                        u.id,
                        !u.verified,
                        currentUser?.fullName || 'Super Admin',
                        'superadmin'
                      )
                    }
                  >
                    {u.verified ? 'Unverify' : 'Verify'}
                  </Button>
                  {u.role !== 'superadmin' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        toggleUserActive(u.id, currentUser?.fullName || 'Super Admin', 'superadmin')
                      }
                    >
                      {u.active ? 'Deactivate' : 'Activate'}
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

export const SuperAdminAdminManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, createAdminAccount, toggleUserActive } = useCampusData();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const admins = users.filter((u) => u.role === 'admin');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !identifier.trim()) return;
    createAdminAccount(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        identifier: identifier.trim(),
        department: 'Central Campus Administration',
      },
      currentUser?.fullName || 'Super Admin'
    );
    setFullName('');
    setEmail('');
    setIdentifier('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] font-bold text-[#183A37]">Admin Management</h1>
      <form
        onSubmit={handleCreate}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Admin Full Name *"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="College Email *"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <input
          type="text"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="Employee ID *"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <Button type="submit" variant="primary" size="md">
          <Plus className="w-4 h-4 text-[#D8C3A5]" />
          <span>Create Admin</span>
        </Button>
      </form>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Employee ID</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {admins.map((a) => (
              <tr key={a.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#183A37]">{a.fullName}</td>
                <td className="py-3 px-4 text-[#64746B]">{a.email}</td>
                <td className="py-3 px-4 text-[#64746B]">{a.identifier}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-[6px] text-[11.5px] font-semibold ${
                      a.active ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#FEE2E2] text-[#DC2626]'
                    }`}
                  >
                    {a.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      toggleUserActive(a.id, currentUser?.fullName || 'Super Admin', 'superadmin')
                    }
                  >
                    {a.active ? 'Deactivate' : 'Reactivate'}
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

export const SuperAdminPermissionsPage: React.FC = () => {
  const { permissions, togglePermission } = useCampusData();
  const cols: { key: keyof Omit<typeof permissions[0], 'role' | 'label'>; label: string }[] = [
    { key: 'canBookVenues', label: 'Book Venues' },
    { key: 'canRecommendStudentRequests', label: 'Review Student Req' },
    { key: 'canApproveBookings', label: 'Approve Bookings' },
    { key: 'canManageVenues', label: 'Manage Venues' },
    { key: 'canVerifyUsers', label: 'Verify Users' },
    { key: 'canManageAdmins', label: 'Manage Admins' },
    { key: 'canOverrideBookings', label: 'Override Bookings' },
    { key: 'canConfigureSystem', label: 'System Config' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] font-bold text-[#183A37]">Roles &amp; Permissions</h1>
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[11.5px] uppercase">
              <th className="py-3 px-4">Role</th>
              {cols.map((c) => (
                <th key={c.key} className="py-3 px-3 text-center">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {permissions.map((p) => (
              <tr key={p.role} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-bold text-[#183A37]">{p.label}</td>
                {cols.map((c) => (
                  <td key={c.key} className="py-3 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={p[c.key]}
                      disabled={p.role === 'superadmin'}
                      onChange={() => togglePermission(p.role, c.key)}
                      className="w-4 h-4 accent-[#183A37] cursor-pointer"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const SuperAdminDepartmentsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { departments, addDepartment, toggleDepartmentActive } = useCampusData();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [hodName, setHodName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    addDepartment(
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        hodName: hodName.trim() || 'TBA',
        email: `${code.toLowerCase()}@campusspace.edu`,
        activeVenues: 0,
      },
      currentUser?.fullName || 'Super Admin'
    );
    setName('');
    setCode('');
    setHodName('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] font-bold text-[#183A37]">Department Management</h1>
      <form
        onSubmit={handleAdd}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Department Name *"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. CIVIL) *"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <input
          type="text"
          value={hodName}
          onChange={(e) => setHodName(e.target.value)}
          placeholder="HOD Name"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
        />
        <Button type="submit" variant="primary" size="md">
          Add Department
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => (
          <div key={d.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 flex flex-col justify-between gap-3">
            <div>
              <span className="text-[11.5px] font-bold text-[#315C50]">{d.code}</span>
              <h2 className="text-[16px] font-bold text-[#183A37] mt-0.5">{d.name}</h2>
              <p className="text-[13px] text-[#64746B] mt-1">HOD: {d.hodName}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E2E5DC]">
              <span className={`text-[12px] font-semibold ${d.active ? 'text-[#16A34A]' : 'text-[#94A3B8]'}`}>
                {d.active ? 'Active' : 'Inactive'}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toggleDepartmentActive(d.id, currentUser?.fullName || 'Super Admin')}
              >
                {d.active ? 'Deactivate' : 'Activate'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SuperAdminAllBookingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, superAdminOverrideBooking } = useCampusData();
  const { showToast } = useToast();
  const [overrideReason, setOverrideReason] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const handleOverride = (id: string, status: BookingStatus) => {
    setError('');
    const res = superAdminOverrideBooking(
      id,
      status,
      overrideReason[id] || '',
      currentUser?.fullName || 'Super Admin'
    );
    if (!res.ok) {
      setError(res.error || 'Override failed.');
      return;
    }
    showToast(`Booking ${id} overridden to ${status}`, 'info');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Booking Management &amp; Overrides</h1>
        <p className="text-[14px] text-[#64746B]">
          Simulated administrative overrides require a mandatory reason and write to the audit log.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13.5px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[12px] font-bold text-[#315C50]">{b.id}</span>
                <h2 className="text-[15.5px] font-bold text-[#183A37]">{b.eventName}</h2>
                <p className="text-[13px] text-[#64746B]">
                  {b.venueName} · {b.date} ({b.startTime}–{b.endTime}) · {b.requesterName}
                </p>
              </div>
              <BookingStatusBadge status={b.status} />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={overrideReason[b.id] || ''}
                onChange={(e) => setOverrideReason((p) => ({ ...p, [b.id]: e.target.value }))}
                placeholder="Mandatory override reason..."
                className="flex-1 h-9 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13px]"
              />
              <Button variant="secondary" size="sm" onClick={() => handleOverride(b.id, 'Approved')}>
                Override: Approve
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleOverride(b.id, 'Rejected')}>
                Override: Reject
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SuperAdminAuditLogsPage: React.FC = () => {
  const { auditLogs } = useCampusData();
  const [query, setQuery] = useState('');
  const filtered = auditLogs.filter(
    (l) =>
      l.action.toLowerCase().includes(query.toLowerCase()) ||
      l.actorName.toLowerCase().includes(query.toLowerCase()) ||
      l.target.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-bold text-[#183A37]">Audit Logs</h1>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter logs..."
          className="h-9 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
        />
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[11.5px] uppercase">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Target</th>
              <th className="py-3 px-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 text-[#64746B] whitespace-nowrap">{l.timestamp}</td>
                <td className="py-3 px-4 font-semibold text-[#183A37]">{l.actorName} ({l.actorRole})</td>
                <td className="py-3 px-4 font-bold text-[#315C50]">{l.action}</td>
                <td className="py-3 px-4 text-[#183A37]">{l.target}</td>
                <td className="py-3 px-4 text-[#64746B]">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const SuperAdminSecurityPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { users } = useCampusData();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">System Security</h1>
        <p className="text-[14px] text-[#64746B]">
          Demonstration session status, account security posture, and RBAC enforcement readiness.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Active Accounts" value={users.filter((u) => u.active).length} accentColor="#16A34A" />
        <StatCard label="Unverified Users" value={users.filter((u) => !u.verified).length} accentColor="#D97706" />
        <StatCard label="Password Storage" value="Disabled" helper="Demo never stores passwords" />
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-3">
        <h2 className="text-[16px] font-bold text-[#183A37]">Current Demo Session</h2>
        <p className="text-[14px] text-[#64746B]">
          Signed in as <strong className="text-[#183A37]">{currentUser?.fullName}</strong> ({currentUser?.identifier}) with role <strong className="text-[#315C50]">{currentUser?.role}</strong>.
        </p>
        <p className="text-[13px] text-[#64746B]">
          In production, authentication tokens, password hashes, and role verification are enforced server-side via Node.js/Express middleware.
        </p>
      </div>
    </div>
  );
};

export const SuperAdminBackupPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { backups, createSimulatedBackup, resetDemoData } = useCampusData();
  const { showToast } = useToast();

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">Backup &amp; Recovery (Simulated)</h1>
          <p className="text-[14px] text-[#64746B]">
            Backup and restore actions are simulated in Phase 1 frontend demo mode.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              createSimulatedBackup(currentUser?.fullName || 'Super Admin');
              showToast('Simulated backup snapshot created', 'success');
            }}
          >
            Create Backup Snapshot
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              resetDemoData();
              showToast('Demo state restored to baseline', 'info');
            }}
          >
            Restore Baseline
          </Button>
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase">
              <th className="py-3 px-4">Snapshot ID</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Scope</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {backups.map((b) => (
              <tr key={b.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#315C50]">{b.id}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.createdAt}</td>
                <td className="py-3 px-4 text-[#183A37]">{b.createdBy}</td>
                <td className="py-3 px-4 text-[#64746B]">{b.scope} ({b.sizeLabel})</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded bg-[#E8EDE4] text-[#183A37] text-[11.5px] font-semibold">
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const SuperAdminSettingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { settings, updateSettings } = useCampusData();
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-[24px] font-bold text-[#183A37]">System Settings</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        }}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-4"
      >
        <div>
          <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
            Institution Name
          </label>
          <input
            type="text"
            value={settings.institutionName}
            onChange={(e) =>
              updateSettings({ institutionName: e.target.value }, currentUser?.fullName || 'Super Admin')
            }
            className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          />
        </div>

        <label className="flex items-center justify-between p-3 rounded-[8px] bg-[#F8F5EF] border border-[#E2E5DC] cursor-pointer">
          <span className="text-[13.5px] font-semibold text-[#183A37]">
            Require Faculty Review for Student Requests
          </span>
          <input
            type="checkbox"
            checked={settings.requireFacultyReviewForStudents}
            onChange={(e) =>
              updateSettings(
                { requireFacultyReviewForStudents: e.target.checked },
                currentUser?.fullName || 'Super Admin'
              )
            }
            className="w-4 h-4 accent-[#183A37]"
          />
        </label>

        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" size="md">Save Settings</Button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#16A34A]">
              <CheckCircle2 className="w-4 h-4" /> Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
