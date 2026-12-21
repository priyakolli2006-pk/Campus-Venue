import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { BookingStatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/Button';

export const ConflictsView: React.FC = () => {
  const { currentUser } = useAuth();
  const { bookings, hasTimeConflict, adminDecideBooking } = useCampusData();

  const conflictingPairs = bookings
    .filter((b) => b.status === 'Pending' || b.status === 'Under Review')
    .map((pending) => {
      const conflict = hasTimeConflict(
        pending.venueId,
        pending.date,
        pending.startTime,
        pending.endTime,
        pending.id
      );
      return conflict ? { pending, conflict } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Scheduling Conflicts</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Detect and resolve overlapping booking requests before double bookings occur.
        </p>
      </div>

      {conflictingPairs.length === 0 ? (
        <div className="bg-[#DCFCE7] border border-[#16A34A]/30 rounded-[10px] p-6 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
          <p className="text-[14.5px] font-semibold text-[#183A37]">
            No active scheduling conflicts detected across campus venues.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {conflictingPairs.map(({ pending, conflict }) => (
            <div
              key={pending.id}
              className="bg-[#FFFEFB] border border-[#D97706]/40 rounded-[12px] p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#D97706] font-bold text-[13px] uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Time Overlap Detected — {pending.venueName} ({pending.date})</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-[8px] bg-[#E8EDE4] border border-[#E2E5DC]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[12px] font-bold text-[#183A37]">
                      Confirmed Booking ({conflict.id})
                    </span>
                    <BookingStatusBadge status={conflict.status} />
                  </div>
                  <p className="text-[14px] font-bold text-[#183A37]">{conflict.eventName}</p>
                  <p className="text-[12.5px] text-[#64746B]">
                    {conflict.startTime} – {conflict.endTime} · {conflict.department}
                  </p>
                </div>

                <div className="p-3.5 rounded-[8px] bg-[#FEF3C7]/60 border border-[#D97706]/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[12px] font-bold text-[#183A37]">
                      Incoming Request ({pending.id})
                    </span>
                    <BookingStatusBadge status={pending.status} />
                  </div>
                  <p className="text-[14px] font-bold text-[#183A37]">{pending.eventName}</p>
                  <p className="text-[12.5px] text-[#64746B]">
                    {pending.startTime} – {pending.endTime} · Requested by {pending.requesterName}
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    adminDecideBooking(
                      pending.id,
                      false,
                      currentUser?.fullName || 'Admin',
                      currentUser?.role || 'admin',
                      `Declined due to scheduling conflict with ${conflict.id} (${conflict.eventName}).`
                    )
                  }
                >
                  Decline Conflicting Request
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
