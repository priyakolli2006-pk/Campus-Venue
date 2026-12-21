import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import type { UserRole } from '@/types';

const ROLES: { role: UserRole; label: string }[] = [
  { role: 'student', label: 'Student' },
  { role: 'faculty', label: 'Faculty' },
  { role: 'admin', label: 'Admin' },
  { role: 'superadmin', label: 'Super Admin' },
];

interface LoginPageProps {
  initialRole?: UserRole;
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialRole }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole || 'student');
  const [identifier, setIdentifier] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const { departments } = useCampusData();
  const navigate = useNavigate();

  const clearFormFields = () => {
    setIdentifier('');
    setDepartment('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setError('');
  };

  useEffect(() => {
    if (initialRole && initialRole !== selectedRole) {
      setSelectedRole(initialRole);
      clearFormFields();
    }
  }, [initialRole]);

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    clearFormFields();
    navigate(`/login/${role}`, { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const result = login({
        role: selectedRole,
        identifier,
        department,
        email,
        password,
        rememberMe,
      });

      setLoading(false);
      if (!result.ok || !result.user) {
        setError(result.error || 'Invalid credentials.');
        return;
      }

      navigate(`/${result.user.role}`, { replace: true });
    }, 200);
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col justify-center items-center px-4 py-6">
      <div className="w-full max-w-[440px] space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64746B] hover:text-[#183A37]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Website</span>
        </Link>

        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 sm:p-7 shadow-[0_2px_12px_rgba(24,58,55,0.05)] space-y-5">
          <div className="space-y-1.5">
            <Logo size={28} />
            <h1 className="text-[22px] font-bold text-[#183A37] pt-2">Welcome back</h1>
            <p className="text-[13px] text-[#64746B]">
              Sign in with your institutional credentials.
            </p>
          </div>

          {/* Compact Role Selector */}
          <div
            role="tablist"
            aria-label="Select portal role"
            className="grid grid-cols-4 gap-1 p-1 rounded-[8px] bg-[#F8F5EF] border border-[#E2E5DC]"
          >
            {ROLES.map((r) => {
              const active = selectedRole === r.role;
              return (
                <button
                  key={r.role}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRoleChange(r.role)}
                  className={[
                    'py-2 px-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer truncate',
                    active
                      ? 'bg-[#183A37] text-white'
                      : 'text-[#64746B] hover:text-[#183A37]',
                  ].join(' ')}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13px] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" autoComplete="off">
            {(selectedRole === 'student' || selectedRole === 'faculty') && (
              <>
                <div>
                  <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                    {selectedRole === 'student' ? 'Student ID' : 'Faculty ID'}
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={selectedRole === 'student' ? 'Enter Student ID' : 'Enter Faculty ID'}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {(selectedRole === 'admin' || selectedRole === 'superadmin') && (
              <>
                <div>
                  <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                    {selectedRole === 'superadmin' ? 'Authorized College Email' : 'College Email'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institution.edu"
                    className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                    {selectedRole === 'superadmin' ? 'Administrator ID' : 'Employee ID'}
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      selectedRole === 'superadmin' ? 'Enter Administrator ID' : 'Enter Employee ID'
                    }
                    className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-10 pl-3 pr-10 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746B] hover:text-[#183A37] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px] pt-0.5">
              <label className="inline-flex items-center gap-2 text-[#64746B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E2E5DC] accent-[#183A37]"
                />
                <span>Remember Me</span>
              </label>
              <Link to="/forgot-password" className="text-[#315C50] font-medium hover:underline">
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
