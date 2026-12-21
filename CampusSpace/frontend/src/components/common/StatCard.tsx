import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  accentColor?: string;
  icon?: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helper,
  accentColor = '#183A37',
  icon,
}) => {
  return (
    <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[11px] px-4 py-3.5 min-h-[92px] shadow-[0_1px_3px_rgba(24,58,55,0.04)] flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#64746B] truncate">
          {label}
        </p>
        <p
          className="text-[22px] sm:text-[24px] font-bold mt-0.5 leading-tight"
          style={{ color: accentColor }}
        >
          {value}
        </p>
        {helper && <p className="text-[11.5px] text-[#64746B] mt-0.5 truncate">{helper}</p>}
      </div>
      {icon && (
        <div className="w-9 h-9 rounded-[8px] bg-[#E8EDE4] text-[#183A37] flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}
    </div>
  );
};
