import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastContext';

export const ForgotPasswordPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { sendPasswordReset } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    const res = await sendPasswordReset(email, identifier);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not send reset link.');
      showToast(res.error || 'Could not send reset link.', 'error');
      return;
    }
    setSent(true);
    showToast(res.message || 'Password reset email sent.', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col">
      <div className="bg-[#FFFEFB] border-b border-[#E2E5DC] px-6 h-16 flex items-center justify-between">
        <Link to="/"><Logo /></Link>
        <Link to="/login" className="text-[13.5px] font-semibold text-[#183A37] hover:text-[#315C50]">
          Back to Login
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 sm:p-8">
          <h1 className="text-[22px] font-bold text-[#183A37] mb-1">Reset Password</h1>
          <p className="text-[13.5px] text-[#64746B] mb-5">
            Enter your institutional ID and email address to simulate a password recovery request.
          </p>
          {sent ? (
            <div className="p-4 rounded-[8px] bg-[#DCFCE7] text-[#16A34A] text-[13.5px] flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                Simulated recovery instructions sent to <strong>{email}</strong>.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-[8px] bg-[#FEE2E2] text-[#DC2626] text-[13px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div>
                <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                  Institutional ID
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="STU-2026-0412 / FAC-CSE-108"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                  required
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campusspace.edu"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                  required
                />
              </div>
              <Button type="submit" variant="primary" size="md" fullWidth disabled={loading}>
                {loading ? 'Sending...' : 'Send Recovery Link'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
