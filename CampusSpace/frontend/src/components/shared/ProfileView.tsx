import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';

export const ProfileView: React.FC = () => {
  const { currentUser, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [designation, setDesignation] = useState(currentUser?.designation || '');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!currentUser) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setSaved(false);
    setSaving(true);
    const res = await updateProfile({ fullName, phone, designation });
    setSaving(false);
    if (!res.ok) {
      setError(res.error || 'Could not update profile.');
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">My Profile</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Account identity and institutional contact preferences.
        </p>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E5DC]">
          <div>
            <p className="text-[16px] font-bold text-[#183A37]">{currentUser.fullName}</p>
            <p className="text-[13px] text-[#64746B]">
              {currentUser.identifier} · {currentUser.department}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#DCFCE7] text-[#16A34A] text-[12px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            {currentUser.verified ? 'Verified Account' : 'Pending Verification'}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
              Institutional Email (Read-only)
            </label>
            <input
              type="email"
              value={currentUser.email}
              disabled
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#F8F5EF] text-[#64746B] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                Designation / Year
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            {error && (
              <span className="text-[13px] font-semibold text-[#DC2626]">{error}</span>
            )}
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#16A34A]">
                <CheckCircle2 className="w-4 h-4" />
                Profile updated
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
