import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-8 text-center">
        <div className="w-12 h-12 rounded-[10px] bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-[22px] font-bold text-[#183A37]">Unauthorized Access</h1>
        <p className="text-[14px] text-[#64746B] mt-2 mb-6">
          Your current account role does not have permission to access this portal section.
        </p>
        <Link to="/login">
          <Button variant="primary">Return to Login</Button>
        </Link>
      </div>
    </div>
  );
};
