import React, { useState } from 'react';
import { Megaphone, Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';
import type { Announcement } from '@/types';

export const AnnouncementsView: React.FC = () => {
  const { currentUser } = useAuth();
  const { announcements, addAnnouncement, toggleAnnouncement } = useCampusData();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<Announcement['audience']>('All Users');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addAnnouncement({
      title: title.trim(),
      content: content.trim(),
      audience,
      authorName: currentUser?.fullName || 'Admin',
    });
    setTitle('');
    setContent('');
    showToast('Simulated announcement published', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Announcements</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Publish and manage campus-wide venue notices and maintenance advisories.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-3"
      >
        <h2 className="text-[16px] font-bold text-[#183A37]">Publish Announcement</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement Title *"
            className="md:col-span-2 h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            required
          />
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value as Announcement['audience'])}
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
          >
            <option value="All Users">All Users</option>
            <option value="Students & Faculty">Students &amp; Faculty</option>
            <option value="Admins Only">Admins Only</option>
          </select>
        </div>
        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Announcement details..."
          className="w-full p-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <Button type="submit" variant="primary" size="md">
          <Plus className="w-4 h-4 text-[#D8C3A5]" />
          <span>Publish Notice</span>
        </Button>
      </form>

      <div className="space-y-3">
        {announcements.map((a) => (
          <div
            key={a.id}
            className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#315C50]" />
                <h3 className="text-[15px] font-bold text-[#183A37]">{a.title}</h3>
                <span className="px-2 py-0.5 rounded-[6px] bg-[#E8EDE4] text-[#183A37] text-[11px] font-semibold">
                  {a.audience}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                    a.active ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#F1F5F9] text-[#64746B]'
                  }`}
                >
                  {a.active ? 'Active' : 'Archived'}
                </span>
              </div>
              <p className="text-[13.5px] text-[#64746B]">{a.content}</p>
              <p className="text-[11.5px] text-[#64746B]">
                Posted by {a.authorName} · {a.createdAt}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => toggleAnnouncement(a.id)}>
              {a.active ? 'Archive' : 'Republish'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};
