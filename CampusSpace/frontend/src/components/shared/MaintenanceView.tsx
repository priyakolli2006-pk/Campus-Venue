import React, { useState } from 'react';
import { CheckCircle2, Paperclip, Wrench } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { MaintenanceStatusBadge } from '@/components/shared/StatusBadge';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';
import type { MaintenanceStatus, MaintenanceTicket } from '@/types';

interface MaintenanceViewProps {
  title: string;
  canManageTickets?: boolean;
}

const ALL_STATUSES: MaintenanceStatus[] = [
  'Reported',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
];

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  title,
  canManageTickets = false,
}) => {
  const { currentUser } = useAuth();
  const { venues, maintenanceTickets, reportMaintenance, updateMaintenanceStatus, updateVenue } =
    useCampusData();
  const { showToast } = useToast();

  const [venueId, setVenueId] = useState(venues[0]?.id || '');
  const [equipmentName, setEquipmentName] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('Medium');
  const [attachmentName, setAttachmentName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    const venue = venues.find((v) => v.id === venueId);
    if (!venue || !issueTitle.trim() || !currentUser) return;
    reportMaintenance({
      venueId: venue.id,
      venueName: venue.name,
      equipmentName: equipmentName.trim() || 'General Facility',
      issueTitle: issueTitle.trim(),
      description: description.trim(),
      priority,
      reportedBy: currentUser.fullName,
      reportedRole: currentUser.role,
      attachmentName: attachmentName || undefined,
    });
    setIssueTitle('');
    setEquipmentName('');
    setDescription('');
    setAttachmentName('');
    setSubmitted(true);
    showToast('Maintenance ticket reported', 'success');
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">{title}</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          {canManageTickets
            ? 'Assign technicians, update repair progress, and block affected venues during critical failures.'
            : 'Report projector, audio, electrical, or facility issues directly to campus maintenance.'}
        </p>
      </div>

      {!canManageTickets && currentUser?.role !== 'student' && (
        <form
          onSubmit={handleReport}
          className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-4 max-w-3xl"
        >
          <h2 className="text-[16px] font-bold text-[#183A37]">Submit Equipment / Facility Issue</h2>
          {submitted && (
            <p className="p-2.5 rounded-[8px] bg-[#DCFCE7] text-[#16A34A] text-[13px] flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Issue ticket generated and routed to Campus Maintenance.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={venueId}
              onChange={(e) => setVenueId(e.target.value)}
              className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={equipmentName}
              onChange={(e) => setEquipmentName(e.target.value)}
              placeholder="Equipment Type (e.g. Projector)"
              className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as MaintenanceTicket['priority'])}
              className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
              <option value="Critical">Critical Priority</option>
            </select>
          </div>
          <input
            type="text"
            value={issueTitle}
            onChange={(e) => setIssueTitle(e.target.value)}
            placeholder="Issue Summary *"
            className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            required
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the malfunction or safety concern..."
            className="w-full p-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-[13px] text-[#64746B] cursor-pointer">
              <Paperclip className="w-4 h-4 text-[#315C50]" />
              <span>{attachmentName || 'Attach optional image (simulated)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
              />
            </label>
            <Button type="submit" variant="primary" size="md">
              Submit Issue Ticket
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {maintenanceTickets.map((t) => (
          <div
            key={t.id}
            className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-bold text-[#315C50]">{t.id}</span>
                <h3 className="text-[15px] font-bold text-[#183A37]">{t.issueTitle}</h3>
                <span className="px-2 py-0.5 rounded-[6px] bg-[#E8EDE4] text-[11px] font-semibold text-[#183A37]">
                  {t.priority}
                </span>
                <MaintenanceStatusBadge status={t.status} />
              </div>
              <p className="text-[13px] text-[#64746B]">
                <Wrench className="w-3.5 h-3.5 inline mr-1 text-[#315C50]" />
                {t.venueName} · {t.equipmentName} — Reported by {t.reportedBy} ({t.createdAt})
                {t.assignedTo ? ` · Assigned: ${t.assignedTo}` : ''}
              </p>
              {t.description && <p className="text-[13px] text-[#64746B]">{t.description}</p>}
              {t.attachmentName && (
                <p className="text-[12px] text-[#315C50]">Attachment: {t.attachmentName}</p>
              )}
            </div>

            {canManageTickets && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={t.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as MaintenanceStatus;
                    updateMaintenanceStatus(
                      t.id,
                      nextStatus,
                      nextStatus === 'Assigned' || nextStatus === 'In Progress'
                        ? t.assignedTo || 'Campus AV & Facilities Team'
                        : t.assignedTo
                    );
                    showToast(`Ticket ${t.id} updated to ${nextStatus}`, 'info');
                  }}
                  className="h-9 px-2.5 rounded-[6px] border border-[#E2E5DC] text-[12.5px] bg-[#FFFEFB]"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {t.priority === 'Critical' && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      updateVenue(
                        t.venueId,
                        {
                          status: 'Maintenance',
                          maintenanceNote: `Blocked due to critical ticket ${t.id}: ${t.issueTitle}`,
                        },
                        currentUser?.fullName || 'Admin',
                        currentUser?.role || 'admin'
                      );
                      showToast(`${t.venueName} blocked for maintenance`, 'info');
                    }}
                  >
                    Block Venue
                  </Button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
