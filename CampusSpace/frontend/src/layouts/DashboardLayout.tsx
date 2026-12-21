import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { useToast } from '@/components/common/ToastContext';
import { Logo } from '@/components/ui/Logo';

export interface SidebarItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  end?: boolean;
}

export interface SidebarGroup {
  heading: string;
  items: SidebarItem[];
}

interface DashboardLayoutProps {
  roleLabel: string;
  sidebarGroups: SidebarGroup[];
  notificationsPath: string;
  profilePath: string;
  venuesPath: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  roleLabel,
  sidebarGroups,
  notificationsPath,
  profilePath,
  venuesPath,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { currentUser, logout, usingFirebase } = useAuth();
  const { notifications, markNotificationRead, resetDemoData } = useCampusData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const roleNotifications = notifications.filter(
    (n) => currentUser && n.targetRoles.includes(currentUser.role)
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const segments = location.pathname.split('/').filter(Boolean);
  const activeLabel =
    sidebarGroups
      .flatMap((g) => g.items)
      .find((i) => i.to === location.pathname)?.label ||
    (segments.length > 1 ? segments[segments.length - 1].replace(/-/g, ' ') : 'Dashboard');

  const handleLogout = async () => {
    const res = await logout();
    if (res.ok) {
      showToast(res.message || '✅ You have logged out successfully.', 'success');
    } else if (res.error) {
      showToast(res.error, 'error');
    }
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`${venuesPath}?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const initials = (currentUser?.fullName || 'CS')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const renderGroups = (isDrawer = false) => {
    const showLabels = isDrawer || !collapsed;
    return (
      <nav
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden cs-no-scrollbar px-3 py-3 space-y-4"
        aria-label={`${roleLabel} Sidebar`}
      >
        {sidebarGroups.map((group) => (
          <div key={group.heading}>
            {showLabels && (
              <p className="px-3 mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#D8C3A5]/80">
                {group.heading}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => isDrawer && setMobileOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-3 px-3 min-h-[44px] py-2 rounded-[8px] text-[14px] font-medium transition-colors',
                      isActive
                        ? 'bg-[#315C50] text-[#F8F5EF]'
                        : 'text-[#F8F5EF] hover:bg-[#315C50]',
                      !showLabels ? 'justify-center px-2' : '',
                    ].join(' ')
                  }
                  title={!showLabels ? item.label : undefined}
                >
                  <span className="shrink-0 text-[#D8C3A5] [&_svg]:w-5 [&_svg]:h-5">
                    {item.icon}
                  </span>
                  {showLabels && (
                    <span className="leading-snug">{item.label}</span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex overflow-x-hidden">
      {/* Persistent Desktop/Laptop Sidebar (>=1024px): 250px expanded by default */}
      <aside
        className={[
          'hidden lg:flex flex-col bg-[#183A37] text-[#F8F5EF] sticky top-0 h-screen overflow-hidden transition-all duration-200 shrink-0',
          collapsed ? 'w-[76px]' : 'w-[250px]',
        ].join(' ')}
      >
        <div className="shrink-0 h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2">
          {!collapsed && <Logo size={26} lightText />}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-[8px] border border-white/15 flex items-center justify-center text-[#D8C3A5] hover:text-white hover:bg-[#315C50] cursor-pointer shrink-0 mx-auto lg:mx-0"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {!collapsed && (
          <div className="px-4 py-2 bg-[#315C50]/45 border-b border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#D8C3A5]">
              {roleLabel} Portal
            </p>
          </div>
        )}

        {renderGroups(false)}

        <div className="shrink-0 p-3 border-t border-white/10 space-y-1.5">
          {!collapsed && (
            <div className="px-2 py-1.5 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[8px] bg-[#315C50] border border-[#D8C3A5]/40 text-[#D8C3A5] text-[12px] font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#F8F5EF] truncate">{currentUser?.fullName}</p>
                <p className="text-[11px] text-[#D8C3A5]/85 truncate">{currentUser?.identifier}</p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className={[
              'w-full flex items-center gap-3 px-3 min-h-[44px] rounded-[8px] text-[14px] font-medium text-[#FCA5A5] hover:bg-[#315C50] transition-colors cursor-pointer',
              collapsed ? 'justify-center px-2' : '',
            ].join(' ')}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Hamburger-Controlled Drawer (<1024px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#183A37]/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-[250px] bg-[#183A37] text-[#F8F5EF] h-full flex flex-col">
            <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
              <Logo size={26} lightText />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="w-8 h-8 rounded-[8px] border border-white/15 flex items-center justify-center text-[#D8C3A5] hover:bg-[#315C50]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 py-2 bg-[#315C50]/45 border-b border-white/10">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#D8C3A5]">
                {roleLabel} Portal
              </p>
            </div>
            {renderGroups(true)}
            <div className="shrink-0 p-3 border-t border-white/10 space-y-1.5">
              <div className="px-2 py-1.5 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[8px] bg-[#315C50] border border-[#D8C3A5]/40 text-[#D8C3A5] text-[12px] font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#F8F5EF] truncate">{currentUser?.fullName}</p>
                  <p className="text-[11px] text-[#D8C3A5]/85 truncate">{currentUser?.identifier}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 min-h-[44px] rounded-[8px] text-[14px] font-medium text-[#FCA5A5] hover:bg-[#315C50]"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-[#FFFEFB] border-b border-[#E2E5DC] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden w-9 h-9 rounded-[8px] border border-[#E2E5DC] flex items-center justify-center text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] truncate">
              <Link to={`/${currentUser?.role}`} className="text-[#64746B] hover:text-[#183A37] font-medium">
                {roleLabel}
              </Link>
              <span className="text-[#6B9080]">/</span>
              <span className="font-semibold text-[#183A37] capitalize truncate">{activeLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearch} className="hidden sm:block relative">
              <Search className="w-3.5 h-3.5 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for venues..."
                className="h-8 w-44 lg:w-56 pl-8 pr-3 rounded-[8px] border border-[#E2E5DC] bg-[#F8F5EF] text-[12.5px] text-[#183A37]"
              />
            </form>

            <span className="hidden xl:inline-block text-[12px] font-medium text-[#64746B]">
              {todayFormatted}
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative w-8 h-8 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] flex items-center justify-center text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9.5px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[10px] shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#E2E5DC] bg-[#F8F5EF] flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#183A37]">Notifications</span>
                    <Link
                      to={notificationsPath}
                      onClick={() => setNotifOpen(false)}
                      className="text-[12px] font-semibold text-[#315C50] hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#E2E5DC]">
                    {roleNotifications.slice(0, 4).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#F8F5EF] cursor-pointer"
                      >
                        <p className="text-[12.5px] font-semibold text-[#183A37]">{n.title}</p>
                        <p className="text-[12px] text-[#64746B] line-clamp-2">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 h-8 pl-1.5 pr-2 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] hover:bg-[#E8EDE4] cursor-pointer"
              >
                <span className="w-6 h-6 rounded-[6px] bg-[#183A37] text-[#D8C3A5] text-[10.5px] font-bold flex items-center justify-center">
                  {initials}
                </span>
                <span className="hidden sm:inline text-[12.5px] font-semibold text-[#183A37]">
                  {currentUser?.fullName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64746B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[10px] shadow-lg z-40 py-1.5">
                  <Link
                    to={profilePath}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-[13px] text-[#183A37] hover:bg-[#E8EDE4]"
                  >
                    <User className="w-4 h-4 text-[#315C50]" />
                    <span>My Profile</span>
                  </Link>
                  {!usingFirebase && (
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setProfileOpen(false);
                        showToast('Demo data reset to initial state', 'info');
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-[#315C50]" />
                      <span>Reset Demo Data</span>
                    </button>
                  )}
                  <div className="my-1 border-t border-[#E2E5DC]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-6 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
