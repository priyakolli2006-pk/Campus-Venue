import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';
import { MotionReveal } from '@/components/common/MotionReveal';

const FOOTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'venues', label: 'Venues' },
  { id: 'features', label: 'Features' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
  { id: 'contact', label: 'Help & Support', key: 'support' },
];

export const Footer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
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
    <footer className="bg-[#FFFEFB] border-t border-[#E2E5DC]">
      <MotionReveal
        variant="fade"
        className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Logo size={26} />
          <span className="text-[13px] text-[#64746B]">
            &copy; {new Date().getFullYear()} CampusSpace. University Venue Management.
          </span>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-5 text-[13.5px] text-[#64746B]">
          {FOOTER_LINKS.map((item) => (
            <a
              key={item.key || item.id}
              href={`#${item.id}`}
              onClick={(e) => handleLinkClick(e, item.id)}
              className="hover:text-[#183A37] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </MotionReveal>
    </footer>
  );
};
