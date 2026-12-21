import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export const UnauthorizedPage: React.FC = () => {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = currentUser ? `/${currentUser.role}` : '/login';

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-8 text-center">
        <div className="w-12 h-12 rounded-[10px] bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-[22px] font-bold text-[#183A37]">Unauthorized Access</h1>
        <p className="text-[14px] text-[#64746B] mt-2 mb-6">
          {isAuthenticated && currentUser ? (
            <>
              You are currently signed in as{' '}
              <strong className="text-[#183A37]">{currentUser.fullName}</strong> (
              <span className="capitalize font-semibold text-[#315C50]">{currentUser.role}</span>),
              which does not have permission to access this portal section.
            </>
          ) : (
            'Your current account role does not have permission to access this portal section.'
          )}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {isAuthenticated && currentUser ? (
            <>
              <Link to={dashboardPath} className="w-full sm:w-auto">
                <Button variant="primary" fullWidth>
                  Return to My Dashboard
                </Button>
              </Link>
              <Button
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
              >
                Switch Account
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="primary">Return to Login</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
