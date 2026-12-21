import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';

export const SuperAdminLoginPage: React.FC = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challengeId, setChallengeId] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (isAuthenticated && currentUser?.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await fetch('/api/dev-auth/superadmin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        challengeId?: string;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.challengeId) {
        setError(data.error || 'Unable to verify Super Admin credentials.');
        return;
      }
      setChallengeId(data.challengeId);
      setStep('otp');
      setInfo(data.message || 'Verification code sent to your institutional email.');
    } catch {
      setError('Authentication server is unreachable. Start the backend dev auth server.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/dev-auth/superadmin/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ challengeId, otp: otp.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Invalid verification code.');
        return;
      }
      window.location.assign('/superadmin');
    } catch {
      setError('Authentication server is unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col justify-center items-center px-4 py-6">
      <div className="w-full max-w-[420px] space-y-4">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64746B] hover:text-[#183A37]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Standard Login</span>
        </Link>

        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[8px] p-6 sm:p-7 space-y-5">
          <div className="space-y-2">
            <Logo size={28} />
            <div className="flex items-center gap-2 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#315C50]" />
              <h1 className="text-[20px] font-bold text-[#183A37]">Super Admin Sign in</h1>
            </div>
            <p className="text-[12.5px] text-[#64746B]">
              Authorized institutional email and two-step email OTP verification required.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-[6px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[12.5px] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="p-3 rounded-[6px] bg-[#E8EDE4] border border-[#6B9080]/40 text-[#183A37] text-[12.5px]">
              {info}
            </div>
          )}

          {step === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4" autoComplete="off">
              <div>
                <label
                  htmlFor="superadmin-email"
                  className="block text-[13px] font-semibold text-[#183A37] mb-1"
                >
                  Institutional Email
                </label>
                <input
                  id="superadmin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@institution.edu"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="superadmin-password"
                  className="block text-[13px] font-semibold text-[#183A37] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="superadmin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-10 pl-3 pr-10 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px] text-[#183A37]"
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

              <div className="flex items-center justify-end text-[13px]">
                <Link to="/forgot-password" className="text-[#315C50] font-medium hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
                {loading ? 'Verifying...' : 'Continue to OTP Verification'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4" autoComplete="off">
              <div>
                <label
                  htmlFor="superadmin-otp"
                  className="block text-[13px] font-semibold text-[#183A37] mb-1"
                >
                  6-Digit Email OTP
                </label>
                <input
                  id="superadmin-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB] text-[16px] tracking-[0.25em] text-center text-[#183A37]"
                  required
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
                {loading ? 'Verifying OTP...' : 'Verify & Sign In'}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setOtp('');
                  setChallengeId('');
                  navigate('/login/superadmin', { replace: true });
                }}
                className="w-full text-center text-[12.5px] text-[#64746B] hover:text-[#183A37] cursor-pointer"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
