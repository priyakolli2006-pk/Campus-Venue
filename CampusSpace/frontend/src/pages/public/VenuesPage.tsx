import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Search, Users, Wrench } from 'lucide-react';
import { useCampusData } from '@/context/CampusDataContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { VenueStatusBadge } from '@/components/shared/StatusBadge';
import { VenueImage } from '@/components/shared/VenueImage';
import type { VenueCategory, VenueStatus } from '@/types';

const CATEGORIES: ('All' | VenueCategory)[] = [
  'All',
  'Seminar Hall',
  'Auditorium',
  'Conference Room',
  'Meeting Room',
  'Laboratory',
  'Sports Facility',
];

const STATUSES: ('All' | VenueStatus)[] = ['All', 'Available', 'Occupied', 'Maintenance'];

export const VenuesPage: React.FC = () => {
  const { venues, hasTimeConflict } = useCampusData();
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | VenueCategory>('All');
  const [status, setStatus] = useState<'All' | VenueStatus>('All');
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [checkDate, setCheckDate] = useState('');
  const [checkStart, setCheckStart] = useState('10:00');
  const [checkEnd, setCheckEnd] = useState('12:00');

  const filtered = useMemo(() => {
    return venues.filter((v) => {
      const q = search.toLowerCase();
      const matchesSearch =
        v.name.toLowerCase().includes(q) ||
        v.building.toLowerCase().includes(q) ||
        v.equipment.some((e) => e.toLowerCase().includes(q));
      const matchesCategory = category === 'All' || v.category === category;
      const matchesStatus = status === 'All' || v.status === status;
      const matchesCap = v.capacity >= minCapacity;
      return matchesSearch && matchesCategory && matchesStatus && matchesCap;
    });
  }, [venues, search, category, status, minCapacity]);

  return (
    <div className="bg-[#F8F5EF] min-h-[calc(100vh-72px)]">
      <div className="bg-[#FFFEFB] border-b border-[#E2E5DC] py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-2">
            CAMPUS INFRASTRUCTURE DIRECTORY
          </p>
          <h1 className="text-[32px] sm:text-[38px] font-extrabold text-[#183A37]">
            Explore Campus Venues
          </h1>
          <p className="mt-2 text-[15.5px] text-[#64746B] max-w-2xl">
            Filter by venue category, seating capacity, availability status, or check a specific
            date and time slot.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Search & Filters */}
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for venues..."
              className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | VenueCategory)}
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>Category: {c}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'All' | VenueStatus)}
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>Status: {s}</option>
            ))}
          </select>

          <select
            value={minCapacity}
            onChange={(e) => setMinCapacity(Number(e.target.value))}
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[13.5px] bg-[#FFFEFB]"
          >
            <option value={0}>Any Capacity</option>
            <option value={30}>30+ Seats</option>
            <option value={60}>60+ Seats</option>
            <option value={120}>120+ Seats</option>
            <option value={250}>250+ Seats</option>
          </select>

          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#315C50] shrink-0" />
            <input
              type="date"
              value={checkDate}
              onChange={(e) => setCheckDate(e.target.value)}
              aria-label="Check availability date"
              className="w-full h-10 px-2 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13px]"
            />
          </div>
        </div>

        {checkDate && (
          <div className="bg-[#E8EDE4] border border-[#315C50]/25 rounded-[8px] px-4 py-2.5 flex flex-wrap items-center gap-3 text-[13px] text-[#183A37]">
            <Clock className="w-4 h-4 text-[#315C50]" />
            <span>Checking slot conflicts on <strong>{checkDate}</strong>:</span>
            <input
              type="time"
              value={checkStart}
              onChange={(e) => setCheckStart(e.target.value)}
              className="h-8 px-2 rounded border border-[#E2E5DC] bg-white"
            />
            <span>to</span>
            <input
              type="time"
              value={checkEnd}
              onChange={(e) => setCheckEnd(e.target.value)}
              className="h-8 px-2 rounded border border-[#E2E5DC] bg-white"
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="border border-[#E2E5DC] rounded-[12px] p-10 text-center bg-[#FFFEFB]">
            <p className="text-[16px] font-semibold text-[#183A37]">
              No venues match your current filters.
            </p>
            <p className="text-[14px] text-[#64746B] mt-1">
              Try clearing your search query or adjusting the capacity filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((venue) => {
              const slotConflict = checkDate
                ? hasTimeConflict(venue.id, checkDate, checkStart, checkEnd)
                : undefined;

              return (
                <article
                  key={venue.id}
                  className="group border border-[#E2E5DC] rounded-[12px] bg-[#FFFEFB] overflow-hidden flex flex-col justify-between shadow-[0_2px_10px_rgba(24,58,55,0.04)] hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div>
                    <div className="relative">
                      <VenueImage
                        src={venue.imageUrl}
                        alt={`${venue.name} — ${venue.category} at ${venue.building}`}
                        venueName={venue.name}
                        category={venue.category}
                      />
                      <div className="absolute top-3 right-3">
                        <VenueStatusBadge status={venue.status} />
                      </div>
                    </div>

                    <div className="p-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B9080]">
                        {venue.code} · {venue.category}
                      </span>
                      <h2 className="text-[19px] font-bold text-[#183A37] mt-0.5 mb-3">
                        {venue.name}
                      </h2>

                      <div className="space-y-1.5 text-[13.5px] text-[#64746B] mb-4">
                        <p className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#315C50] shrink-0" />
                          <span>{venue.building} · {venue.floor}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#315C50] shrink-0" />
                          <span>Capacity: {venue.capacity} Participants</span>
                        </p>
                      </div>

                      {slotConflict && (
                        <div className="mb-3 p-2 rounded-[6px] bg-[#FEE2E2] text-[#DC2626] text-[12px] font-medium">
                          Booked {checkStart}–{checkEnd}: {slotConflict.eventName}
                        </div>
                      )}

                      {venue.status === 'Maintenance' && venue.maintenanceNote && (
                        <div className="mb-3 p-2.5 rounded-[6px] bg-[#FFEDD5] text-[#EA580C] text-[12.5px] flex items-start gap-2">
                          <Wrench className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{venue.maintenanceNote}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {venue.equipment.slice(0, 3).map((eq) => (
                          <span
                            key={eq}
                            className="px-2 py-0.5 rounded-[6px] bg-[#F8F5EF] border border-[#E2E5DC] text-[12px] text-[#183A37]"
                          >
                            {eq}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 grid grid-cols-2 gap-2.5">
                    <Link to={`/venues/${venue.id}`}>
                      <Button variant="secondary" size="sm" fullWidth>
                        View Details
                      </Button>
                    </Link>
                    <Link
                      to={
                        currentUser
                          ? currentUser.role === 'student' || currentUser.role === 'faculty'
                            ? `/${currentUser.role}/book?venueId=${venue.id}`
                            : `/${currentUser.role}/venues`
                          : '/login'
                      }
                    >
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        disabled={venue.status === 'Maintenance'}
                      >
                        {currentUser ? 'Book Venue' : 'Login to Book'}
                      </Button>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
