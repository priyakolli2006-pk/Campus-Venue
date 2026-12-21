import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#FFFEFB] border-t border-[#E2E5DC]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#E2E5DC]">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 text-[14px] text-[#64746B] max-w-md leading-relaxed">
              CampusSpace — Smart Campus Venue Availability &amp; Booking Management System.
              Centralized scheduling, approvals, and equipment governance.
            </p>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#183A37] mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-[14px] text-[#64746B]">
              <li><Link to="/venues" className="hover:text-[#183A37]">Explore Venues</Link></li>
              <li><Link to="/features" className="hover:text-[#183A37]">Features</Link></li>
              <li><Link to="/login" className="hover:text-[#183A37]">Role-Based Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#183A37] mb-3">
              Institution
            </h3>
            <ul className="space-y-2 text-[14px] text-[#64746B]">
              <li><Link to="/about" className="hover:text-[#183A37]">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#183A37]">Contact Office</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#64746B]">
          <p>&copy; {new Date().getFullYear()} CampusSpace. Smart Campus Infrastructure Platform.</p>
          <p className="text-[#315C50] font-medium">Forest Green &amp; Champagne Edition</p>
        </div>
      </div>
    </footer>
  );
};
