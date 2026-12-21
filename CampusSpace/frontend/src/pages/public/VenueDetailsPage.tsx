import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Clock, MapPin, ShieldAlert, Users } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import { useCampusData } from '@/context/CampusDataContext';
import { useAuth } from '@/context/AuthContext';
import { VenueStatusBadge } from '@/components/shared/StatusBadge';
import { VenueImage } from '@/components/shared/VenueImage';
import { Button } from '@/components/ui/Button';

export const VenueDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { venues, bookings } = useCampusData();
  const { currentUser } = useAuth();

  const venue = venues.find((v) => v.id === id);

  if (!venue) {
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
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#315C50]">
                  {venue.code} · {venue.category}
                </span>
                <VenueStatusBadge status={venue.status} />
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
              <Link
                to={
                  currentUser
                    ? currentUser.role === 'student' || currentUser.role === 'faculty'
                      ? `/${currentUser.role}/book?venueId=${venue.id}`
                      : `/${currentUser.role}/venues`
                    : '/login'
                }
              >
                <Button variant="primary" size="lg" disabled={venue.status === 'Maintenance'}>
                  {venue.status === 'Maintenance'
                    ? 'Blocked for Maintenance'
                    : currentUser
                    ? 'Book This Venue'
                    : 'Login Required to Book'}
                </Button>
              </Link>
            </div>
          </div>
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
            <div className="flex flex-wrap gap-2">
              {venue.equipment.map((eq) => (
                <span
                  key={eq}
                  className="px-2.5 py-1 rounded-[6px] bg-[#E8EDE4] text-[#183A37] text-[13px] font-medium"
                >
                  {eq}
                </span>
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
