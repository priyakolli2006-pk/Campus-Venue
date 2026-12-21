import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-10 text-center flex flex-col items-center">
      {icon && (
        <div className="w-11 h-11 rounded-[10px] bg-[#E8EDE4] text-[#183A37] flex items-center justify-center mb-3">
          {icon}
        </div>
      )}
      <h3 className="text-[16px] font-bold text-[#183A37]">{title}</h3>
      <p className="text-[13.5px] text-[#64746B] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
