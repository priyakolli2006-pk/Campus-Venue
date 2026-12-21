import React from 'react';
import type { BookingStatus, MaintenanceStatus, VenueStatus } from '@/types';

export const BookingStatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const styles: Record<BookingStatus, string> = {
    Pending: 'bg-[#FEF3C7] text-[#D97706] border-[#D97706]/25',
    'Under Review': 'bg-[#E8EDE4] text-[#315C50] border-[#315C50]/25',
    Approved: 'bg-[#DCFCE7] text-[#16A34A] border-[#16A34A]/25',
    Rejected: 'bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/25',
    Cancelled: 'bg-[#F1F5F9] text-[#64746B] border-[#94A3B8]/30',
    Completed: 'bg-[#E8EDE4] text-[#183A37] border-[#6B9080]/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[6px] border text-[12px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const VenueStatusBadge: React.FC<{ status: VenueStatus }> = ({ status }) => {
  const styles: Record<VenueStatus, string> = {
    Available: 'bg-[#DCFCE7] text-[#16A34A] border-[#16A34A]/25',
    Occupied: 'bg-[#E8EDE4] text-[#315C50] border-[#315C50]/25',
    Maintenance: 'bg-[#FFEDD5] text-[#EA580C] border-[#EA580C]/25',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[6px] border text-[12px] font-semibold ${styles[status]}`}
    >
      {status === 'Maintenance' ? 'Under Maintenance' : status === 'Occupied' ? 'Reserved' : status}
    </span>
  );
};

export const MaintenanceStatusBadge: React.FC<{ status: MaintenanceStatus }> = ({ status }) => {
  const styles: Record<MaintenanceStatus, string> = {
    Reported: 'bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/25',
    Assigned: 'bg-[#FEF3C7] text-[#D97706] border-[#D97706]/25',
    'In Progress': 'bg-[#E8EDE4] text-[#315C50] border-[#315C50]/25',
    Resolved: 'bg-[#DCFCE7] text-[#16A34A] border-[#16A34A]/25',
    Closed: 'bg-[#F1F5F9] text-[#64746B] border-[#94A3B8]/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[6px] border text-[12px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
};
