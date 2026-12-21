import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/context/AuthContext';

const NAV_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'venues', label: 'Venues' },
  { id: 'features', label: 'Features' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
];

function formatRoleLabel(role: string): string {
  if (role === 'superadmin') return 'Super Admin';
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  // Observe visible sections on `/` to highlight active nav item
  useEffect(() => {
    if (location.pathname !== '/') {
      if (location.pathname.startsWith('/venues')) {
        setActiveSection('venues');
      }
      return;
    }

    const sectionElements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - 72) -
              Math.abs(b.boundingClientRect.top - 72)
          );
        if (intersecting.length > 0 && intersecting[0].target.id) {
          setActiveSection(intersecting[0].target.id);
        }
      },
      {
        rootMargin: '-72px 0px -65% 0px',
        threshold: 0,
      }
    );

    sectionElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveSection(sectionId);

    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${sectionId}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#183A37] text-[#FFFFFF] border-b border-[#315C50]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <a
          href="#home"
          onClick={(e) => handleSectionClick(e, 'home')}
          aria-label="CampusSpace Home"
          className="shrink-0"
        >
          <Logo lightText />
        </a>

        <nav aria-label="Public Navigation" className="hidden md:flex items-center h-full gap-7">
          {NAV_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className={[
                  'group relative h-full inline-flex items-center text-[14px] font-medium transition-colors duration-200',
                  isActive
                    ? 'text-[#FFFFFF] font-semibold'
                    : 'text-[#F8F5EF]/80 hover:text-[#FFFFFF]',
                ].join(' ')}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={[
                    'absolute left-0 right-0 bottom-0 h-[2px] bg-[#D8C3A5] origin-left transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50',
                  ].join(' ')}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {currentUser ? (
            <Link
              to={`/${currentUser.role}`}
              className="inline-flex items-center justify-center h-9 px-4 rounded-[6px] bg-[#D8C3A5] hover:bg-[#F8F5EF] text-[#183A37] text-[13.5px] font-semibold transition-colors"
            >
              Open {formatRoleLabel(currentUser.role)} Portal
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center h-9 px-5 rounded-[6px] bg-[#FFFFFF] hover:bg-[#F8F5EF] text-[#183A37] text-[13.5px] font-semibold transition-colors"
            >
              Login
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[#315C50] text-[#FFFFFF] hover:bg-[#315C50] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden absolute left-0 right-0 top-16 bg-[#183A37] border-t border-[#315C50] px-4 py-3 space-y-1 shadow-lg">
          {NAV_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className={[
                  'block px-3 py-2 rounded-[6px] text-[14px] font-medium',
                  isActive
                    ? 'bg-[#315C50] text-[#FFFFFF] font-semibold'
                    : 'text-[#F8F5EF]/85 hover:bg-[#315C50]/60 hover:text-[#FFFFFF]',
                ].join(' ')}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-2 border-t border-[#315C50]">
            {currentUser ? (
              <Link
                to={`/${currentUser.role}`}
                className="block w-full text-center py-2 rounded-[6px] bg-[#D8C3A5] text-[#183A37] text-[14px] font-semibold"
              >
                Open {formatRoleLabel(currentUser.role)} Portal
              </Link>
            ) : (
              <Link
                to="/login"
                className="block w-full text-center py-2 rounded-[6px] bg-[#FFFFFF] text-[#183A37] text-[14px] font-semibold"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
