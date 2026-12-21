import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Clock, MapPin, ShieldAlert, Users, Wrench } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import { useCampusData } from '@/context/CampusDataContext';
import { useAuth } from '@/context/AuthContext';
import { VenueImage } from '@/components/shared/VenueImage';
import { InteractiveDateSelector } from '@/components/shared/InteractiveDateSelector';
import { Button } from '@/components/ui/Button';
import { computeVenueAvailability, formatReadableDate, toIsoDateLocal } from '@/utils/availability';

export const VenueDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { venues, bookings } = useCampusData();
  const { currentUser } = useAuth();

  const [selectedDate, setSelectedDate] = useState<string>(() => toIsoDateLocal(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null);

  const venue = venues.find((v) => v.id === id);

  const availability = useMemo(() => {
    if (!venue) return null;
    return computeVenueAvailability(venue, bookings, selectedDate);
  }, [venue, bookings, selectedDate]);

  if (!venue || !availability) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center">
        <h1 className="text-[24px] font-bold text-[#183A37]">Venue Not Found</h1>
        <p className="text-[#64746B] mt-2">The requested campus venue could not be located.</p>
        <Link to="/venues" className="inline-block mt-4">
          <Button variant="primary">Back to Venues</Button>
        </Link>
      </div>
    );
  }

  const venueEvents = bookings
    .filter((b) => b.venueId === venue.id && b.status !== 'Cancelled' && b.status !== 'Rejected')
    .map((b) => ({
      id: b.id,
      title: `${b.eventName} (${b.status})`,
      start: `${b.date}T${b.startTime}:00`,
      end: `${b.date}T${b.endTime}:00`,
      backgroundColor: b.status === 'Approved' ? '#183A37' : '#D97706',
      borderColor: b.status === 'Approved' ? '#183A37' : '#D97706',
    }));

  const bookingQuery = `venueId=${venue.id}${selectedDate ? `&date=${selectedDate}` : ''}${
    selectedSlot ? `&start=${selectedSlot.startTime}&end=${selectedSlot.endTime}` : ''
  }`;

  const targetBookUrl = currentUser
    ? currentUser.role === 'student' || currentUser.role === 'faculty'
      ? `/${currentUser.role}/book?${bookingQuery}`
      : `/${currentUser.role}/venues`
    : '/login';

  return (
    <div className="bg-[#F8F5EF] min-h-[calc(100vh-72px)] py-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          to="/venues"
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#183A37] hover:text-[#315C50]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Venues
        </Link>

        {/* Header Card */}
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 flex items-center bg-[#E8EDE4]">
            <VenueImage
              src={venue.imageUrl}
              alt={`${venue.name} — ${venue.category} at ${venue.building}`}
              venueName={venue.name}
              category={venue.category}
              showReferenceLabel={true}
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#315C50]">
                  {venue.code} · {venue.category}
                </span>
                {availability.effectiveStatus === 'available' && (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#16A34A]">
                    <span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Ready to book
                  </span>
                )}
                {availability.effectiveStatus === 'reserved' && (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#D97706]">
                    <span className="w-2 h-2 rounded-full bg-[#D97706]" /> Currently reserved
                  </span>
                )}
                {availability.effectiveStatus === 'maintenance' && (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#EA580C]">
                    <Wrench className="w-3.5 h-3.5" /> Temporarily unavailable
                  </span>
                )}
              </div>
              <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#183A37]">
                {venue.name}
              </h1>
              <div className="mt-3 flex flex-wrap gap-5 text-[14px] text-[#64746B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#315C50]" />
                  {venue.building}, {venue.floor} ({venue.location})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#315C50]" />
                  {venue.capacity} Participants
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#315C50]" />
                  Hours: {venue.operatingHours}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#315C50]" />
                  {venue.departmentOwner}
                </span>
              </div>
            </div>

            <div>
              <Link to={targetBookUrl}>
                <Button
                  variant="primary"
                  size="lg"
                  disabled={availability.effectiveStatus === 'maintenance'}
                >
                  {availability.effectiveStatus === 'maintenance'
                    ? 'Temporarily Unavailable'
                    : selectedSlot
                    ? `Book ${selectedSlot.startTime} – ${selectedSlot.endTime}`
                    : currentUser
                    ? 'Book This Venue'
                    : 'Login Required to Book'}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive Date & Time-Slot Availability */}
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[18px] font-bold text-[#183A37]">
              Date &amp; Time-Slot Availability (Demonstration Data)
            </h2>
            {availability.nextAvailableSlot && (
              <span className="text-[13px] font-medium text-[#315C50]">
                Next available: <strong>{availability.nextAvailableSlot.label}</strong>
              </span>
            )}
          </div>

          <InteractiveDateSelector
            value={selectedDate}
            onChange={(d) => {
              setSelectedDate(d);
              setSelectedSlot(null);
            }}
          />

          {selectedDate && (
            <div className="space-y-2.5 pt-2">
              <p className="text-[13px] font-semibold text-[#183A37]">
                Time Slots for {formatReadableDate(selectedDate)}:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {availability.slots.map((slot) => {
                  const isPicked =
                    selectedSlot?.startTime === slot.startTime &&
                    selectedSlot?.endTime === slot.endTime;
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      disabled={slot.state !== 'available'}
                      onClick={() =>
                        setSelectedSlot({ startTime: slot.startTime, endTime: slot.endTime })
                      }
                      className={[
                        'p-3 rounded-[8px] border text-left transition-colors',
                        slot.state === 'maintenance'
                          ? 'bg-[#FFEDD5]/60 border-[#EA580C]/30 text-[#EA580C] cursor-not-allowed'
                          : slot.state === 'reserved' || slot.state === 'past'
                          ? 'bg-[#F8F5EF] border-[#E2E5DC] text-[#94A3B8] cursor-not-allowed'
                          : isPicked
                          ? 'bg-[#183A37] border-[#183A37] text-white cursor-pointer'
                          : 'bg-[#F8F5EF] border-[#E2E5DC] text-[#183A37] hover:border-[#315C50] cursor-pointer',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold">{slot.label}</span>
                        <span className="text-[11px] font-semibold uppercase">
                          {slot.state === 'available'
                            ? isPicked
                              ? 'Selected'
                              : 'Available'
                            : slot.state}
                        </span>
                      </div>
                      {slot.bookingTitle && (
                        <p className="text-[11.5px] mt-1 truncate">{slot.bookingTitle}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <h2 className="text-[16px] font-bold text-[#183A37] mb-3">Facilities</h2>
            <ul className="space-y-2 text-[14px] text-[#64746B]">
              {venue.facilities.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <h2 className="text-[16px] font-bold text-[#183A37] mb-3">Available Equipment</h2>
            <div className="space-y-1.5 text-[14px] text-[#64746B]">
              {venue.equipment.map((eq) => (
                <p key={eq}>• {eq}</p>
              ))}
            </div>
          </div>

          <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <h2 className="text-[16px] font-bold text-[#183A37] mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#315C50]" />
              Venue Rules
            </h2>
            <ul className="space-y-2 text-[13.5px] text-[#64746B]">
              {venue.rules.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
          <h2 className="text-[18px] font-bold text-[#183A37] mb-4">
            Venue Availability Calendar
          </h2>
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek',
            }}
            events={venueEvents}
            height="auto"
          />
        </div>
      </div>
    </div>
  );
};
