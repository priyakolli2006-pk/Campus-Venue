import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastContext';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { AUTH_LOADING_MESSAGES, AUTH_MESSAGES } from '@/services/authMessages';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, isAuthenticated, currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (isAuthenticated && currentUser) {
    return <Navigate to={`/${currentUser.role}`} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (!identifier.trim()) {
      setError(AUTH_MESSAGES.EMPTY_EMAIL);
      showToast(AUTH_MESSAGES.EMPTY_EMAIL, 'warning');
      return;
    }
    if (!password) {
      setError(AUTH_MESSAGES.EMPTY_PASSWORD);
      showToast(AUTH_MESSAGES.EMPTY_PASSWORD, 'warning');
      return;
    }

    setLoading(true);
    const result = await login({
      identifier,
      password,
      rememberMe,
    });
    setLoading(false);

<<<<<<< Updated upstream
    if (!result.ok || !result.user) {
      const msg = result.error || AUTH_MESSAGES.UNKNOWN_ERROR;
      setError(msg);
      showToast(msg, msg.startsWith('⚠️') ? 'warning' : 'error');
      return;
    }

    showToast(result.message || AUTH_MESSAGES.LOGIN_SUCCESS, 'success');
    navigate(`/${result.user.role}`, { replace: true });
=======
    try {
      const result = await login({
        identifier,
        password,
        rememberMe,
      });

      if (!result.ok || !result.user) {
        setError(result.error || 'Invalid institutional ID or password.');
        return;
      }

      navigate(`/${result.user.role}`, { replace: true });
    } finally {
      setLoading(false);
    }
>>>>>>> Stashed changes
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col justify-center items-center px-4 py-6">
      <div className="w-full max-w-[400px] space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64746B] hover:text-[#183A37]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 sm:p-7 shadow-[0_2px_12px_rgba(24,58,55,0.05)] space-y-5">
          <div className="space-y-2">
            <Logo size={28} />
            <h1 className="text-[22px] font-bold text-[#183A37] pt-1">Sign in</h1>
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

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div>
              <label
                htmlFor="institutional-id"
                className="block text-[13px] font-semibold text-[#183A37] mb-1"
              >
                Institutional ID
              </label>
              <input
                id="institutional-id"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your institutional ID"
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[13px] font-semibold text-[#183A37] mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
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
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746B] hover:text-[#183A37] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <label className="inline-flex items-center gap-2 text-[#64746B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E2E5DC] accent-[#183A37]"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-[#315C50] font-medium hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
              {loading ? AUTH_LOADING_MESSAGES.SIGNING_IN : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
