import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-8 text-center">
        <p className="text-[13px] font-bold uppercase tracking-wider text-[#315C50] mb-1">
          404 · Page Not Found
        </p>
        <h1 className="text-[24px] font-bold text-[#183A37]">Page Could Not Be Found</h1>
        <p className="text-[14px] text-[#64746B] mt-2 mb-6">
          The requested route does not exist or may have been moved.
        </p>
        <Link to="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
};
