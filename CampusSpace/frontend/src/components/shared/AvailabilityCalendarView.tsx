import React, { useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import { useCampusData } from '@/context/CampusDataContext';
import { VenueStatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/common/Modal';
import type { Booking } from '@/types';

export const AvailabilityCalendarView: React.FC<{ title?: string }> = ({
  title = 'Availability Calendar',
}) => {
  const { venues, bookings } = useCampusData();
  const [selectedVenueId, setSelectedVenueId] = useState<string>('all');
  const [inspectedBooking, setInspectedBooking] = useState<Booking | null>(null);

  const calendarEvents = useMemo(() => {
    return bookings
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
      .filter((b) => selectedVenueId === 'all' || b.venueId === selectedVenueId)
      .map((b) => ({
        id: b.id,
        title: `${b.venueName}: ${b.eventName}`,
        start: `${b.date}T${b.startTime}:00`,
        end: `${b.date}T${b.endTime}:00`,
        backgroundColor:
          b.status === 'Approved'
            ? '#183A37'
            : b.status === 'Completed'
            ? '#16A34A'
            : '#D97706',
        borderColor: 'transparent',
        extendedProps: { booking: b },
      }));
  }, [bookings, selectedVenueId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">{title}</h1>
          <p className="text-[14px] text-[#64746B] mt-1">
            Daily, weekly, and monthly campus schedule. Click any booking block to inspect details.
          </p>
        </div>

        <select
          value={selectedVenueId}
          onChange={(e) => setSelectedVenueId(e.target.value)}
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
        >
          <option value="all">All Campus Venues</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} ({v.capacity} seats)
            </option>
          ))}
        </select>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-[12.5px] font-medium text-[#183A37]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[3px] bg-[#183A37]" /> Approved / Reserved
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[3px] bg-[#D97706]" /> Pending / Under Review
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[3px] bg-[#16A34A]" /> Completed
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {venues
            .filter((v) => selectedVenueId === 'all' || v.id === selectedVenueId)
            .slice(0, 3)
            .map((v) => (
              <span
                key={v.id}
                className="inline-flex items-center gap-1.5 text-[12px] px-2.5 py-1 rounded-[6px] bg-[#F8F5EF] border border-[#E2E5DC]"
              >
                <span className="font-semibold text-[#183A37]">{v.name}</span>
                <VenueStatusBadge status={v.status} />
              </span>
            ))}
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 sm:p-5">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={calendarEvents}
          eventClick={(info) => {
            const b = info.event.extendedProps.booking as Booking | undefined;
            if (b) setInspectedBooking(b);
          }}
          height="auto"
        />
      </div>

      <Modal
        open={Boolean(inspectedBooking)}
        onClose={() => setInspectedBooking(null)}
        title={inspectedBooking ? `${inspectedBooking.id} — ${inspectedBooking.eventName}` : ''}
      >
        {inspectedBooking && (
          <div className="space-y-2.5 text-[14px] text-[#64746B]">
            <p><strong className="text-[#183A37]">Venue:</strong> {inspectedBooking.venueName}</p>
            <p><strong className="text-[#183A37]">Schedule:</strong> {inspectedBooking.date} · {inspectedBooking.startTime}–{inspectedBooking.endTime}</p>
            <p><strong className="text-[#183A37]">Department:</strong> {inspectedBooking.department}</p>
            <p><strong className="text-[#183A37]">Organizer:</strong> {inspectedBooking.requesterName} ({inspectedBooking.requesterRole})</p>
            <p><strong className="text-[#183A37]">Participants:</strong> {inspectedBooking.expectedParticipants}</p>
            <p><strong className="text-[#183A37]">Status:</strong> {inspectedBooking.status}</p>
            <p><strong className="text-[#183A37]">Purpose:</strong> {inspectedBooking.purpose}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
