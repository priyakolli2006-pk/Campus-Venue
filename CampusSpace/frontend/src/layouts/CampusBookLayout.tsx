import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import {
  CAMPUSBOOK_NOTIFICATIONS,
  type CampusBookNotification,
} from '@/data/campusBookData';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/campusbook', icon: <LayoutDashboard className="w-[18px] h-[18px]" />, end: true },
  { label: 'Explore Venues', to: '/campusbook/venues', icon: <Compass className="w-[18px] h-[18px]" /> },
  { label: 'My Bookings', to: '/campusbook/bookings', icon: <ListChecks className="w-[18px] h-[18px]" /> },
  { label: 'Campus Calendar', to: '/campusbook/calendar', icon: <CalendarDays className="w-[18px] h-[18px]" /> },
  { label: 'Notifications', to: '/campusbook/notifications', icon: <Bell className="w-[18px] h-[18px]" /> },
  { label: 'My Profile', to: '/campusbook/profile', icon: <User className="w-[18px] h-[18px]" /> },
  { label: 'Settings', to: '/campusbook/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
];

export const CampusBookLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<CampusBookNotification[]>(
    CAMPUSBOOK_NOTIFICATIONS
  );

  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/campusbook/venues${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const renderLinks = (isMobile = false) => (
    <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto" aria-label="CampusBook Navigation">
      {SIDEBAR_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            [
              'flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] text-[14px] font-medium transition-all duration-200',
              isActive
                ? 'bg-[#315C50] text-white shadow-xs'
                : 'text-white/80 hover:bg-[#315C50]/55 hover:text-white',
              collapsed && !isMobile ? 'justify-center px-2' : '',
            ].join(' ')
          }
          title={collapsed && !isMobile ? item.label : undefined}
        >
          <span className="shrink-0 text-[#D8C3A5]">{item.icon}</span>
          {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#26332F] flex">
      {/* Desktop Forest Green Sidebar */}
      <aside
        className={[
          'hidden lg:flex flex-col bg-[#183A37] text-white sticky top-0 h-screen transition-all duration-200 shrink-0',
          collapsed ? 'w-[78px]' : 'w-[258px]',
        ].join(' ')}
      >
        <div className="h-[72px] px-4 border-b border-white/10 flex items-center justify-between">
          {!collapsed && (
            <Link to="/campusbook" className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-[10px] bg-[#315C50] border border-[#D8C3A5]/40 flex items-center justify-center text-[#D8C3A5] font-bold text-[16px]">
                CB
              </span>
              <div>
                <span className="block text-[17px] font-bold tracking-tight text-white leading-none">
                  CampusBook
                </span>
                <span className="block text-[10.5px] text-[#D8C3A5] mt-0.5 tracking-wider uppercase">
                  University Venues
                </span>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-[8px] bg-[#315C50]/60 hover:bg-[#315C50] text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderLinks(false)}

        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className={[
              'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] text-[14px] font-medium text-white/85 hover:bg-[#C75C5C]/25 hover:text-white transition-colors cursor-pointer',
              collapsed ? 'justify-center px-2' : '',
            ].join(' ')}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-[18px] h-[18px] text-[#D8C3A5] shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#183A37]/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-[268px] bg-[#183A37] text-white h-full flex flex-col">
            <div className="h-[72px] px-4 border-b border-white/10 flex items-center justify-between">
              <span className="text-[18px] font-bold text-white">CampusBook</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-8 h-8 rounded-[8px] bg-[#315C50] flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderLinks(true)}
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] text-[14px] font-medium text-white/85 hover:bg-[#315C50]"
              >
                <LogOut className="w-[18px] h-[18px] text-[#D8C3A5]" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-[72px] bg-white/95 border-b border-[#D8C3A5]/45 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-[10px] bg-[#F8F5EF] text-[#183A37] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[15px] sm:text-[16px] font-semibold text-[#26332F] truncate">
                Welcome back, Student!
              </p>
              <p className="text-[12px] text-[#75817B] hidden sm:block">{currentDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:block relative">
              <Search className="w-4 h-4 text-[#75817B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search venues, halls, labs..."
                className="h-10 w-56 lg:w-72 pl-10 pr-4 rounded-[12px] bg-[#F8F5EF] border border-[#D8C3A5]/50 text-[13.5px] text-[#26332F] placeholder:text-[#75817B] focus:outline-none focus:border-[#315C50]"
              />
            </form>

            {/* Notification Bell + Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-[12px] bg-[#F8F5EF] hover:bg-[#D8C3A5]/25 text-[#183A37] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#D6A34A] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-[14px] shadow-[0_12px_32px_rgba(24,58,55,0.12)] border border-[#D8C3A5]/40 overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#F8F5EF] flex items-center justify-between">
                    <span className="text-[13.5px] font-semibold text-[#26332F]">
                      Notifications ({unreadCount})
                    </span>
                    <Link
                      to="/campusbook/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="text-[12px] font-medium text-[#315C50] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="divide-y divide-[#F8F5EF]">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markRead(n.id)}
                        className="w-full text-left px-4 py-3 hover:bg-[#F8F5EF]/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#26332F]">{n.title}</span>
                          {n.unread && <span className="w-2 h-2 rounded-full bg-[#3F8F68]" />}
                        </div>
                        <p className="text-[12px] text-[#75817B] mt-0.5">{n.detail}</p>
                        <p className="text-[11px] text-[#6B9080] mt-1">{n.time}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar + Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2.5 h-10 pl-1.5 pr-3 rounded-[12px] bg-[#F8F5EF] hover:bg-[#D8C3A5]/25 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-[9px] bg-[#183A37] text-[#D8C3A5] text-[12px] font-bold flex items-center justify-center">
                  AS
                </span>
                <span className="hidden sm:inline text-[13.5px] font-medium text-[#26332F]">
                  Aarav Sharma
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#75817B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-[14px] shadow-[0_12px_32px_rgba(24,58,55,0.12)] border border-[#D8C3A5]/40 py-1.5 z-40">
                  <Link
                    to="/campusbook/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#26332F] hover:bg-[#F8F5EF]"
                  >
                    <User className="w-4 h-4 text-[#315C50]" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/campusbook/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#26332F] hover:bg-[#F8F5EF]"
                  >
                    <Settings className="w-4 h-4 text-[#315C50]" />
                    <span>Settings</span>
                  </Link>
                  <div className="my-1 border-t border-[#F8F5EF]" />
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#C75C5C] hover:bg-[#F8F5EF] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
