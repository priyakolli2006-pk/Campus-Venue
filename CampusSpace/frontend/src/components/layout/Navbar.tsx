import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Venues', path: '/venues' },
  { label: 'Features', path: '/features' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFEFB] border-b border-[#E2E5DC]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
        <Link to="/" aria-label="CampusSpace Home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Public Navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                [
                  'px-3.5 py-2 text-[14px] font-medium rounded-[8px] transition-colors',
                  isActive
                    ? 'text-[#183A37] bg-[#E8EDE4] font-semibold'
                    : 'text-[#64746B] hover:text-[#183A37] hover:bg-[#F8F5EF]',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {currentUser ? (
            <Link to={`/${currentUser.role}`}>
              <Button variant="primary" size="md">
                Open {currentUser.role === 'superadmin' ? 'Super Admin' : currentUser.role} Portal
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button variant="primary" size="md">
                Login
              </Button>
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[8px] border border-[#E2E5DC] text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#FFFEFB] border-t border-[#E2E5DC] px-4 py-4 space-y-1.5 shadow-md">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                [
                  'block px-3 py-2.5 rounded-[8px] text-[14.5px] font-medium',
                  isActive
                    ? 'bg-[#E8EDE4] text-[#183A37] font-semibold'
                    : 'text-[#64746B] hover:bg-[#F8F5EF] hover:text-[#183A37]',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[#E2E5DC]">
            {currentUser ? (
              <Link to={`/${currentUser.role}`}>
                <Button variant="primary" size="md" fullWidth>
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button variant="primary" size="md" fullWidth>
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
