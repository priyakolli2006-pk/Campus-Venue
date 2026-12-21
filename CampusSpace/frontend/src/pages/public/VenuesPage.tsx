import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useCampusData } from '@/context/CampusDataContext';
import { useAuth } from '@/context/AuthContext';
import { InteractiveDateSelector } from '@/components/shared/InteractiveDateSelector';
import { VenueCard } from '@/components/shared/VenueCard';
import { computeVenueAvailability, formatReadableDate, toIsoDateLocal } from '@/utils/availability';
import type { VenueCategory } from '@/types';

const CATEGORIES: ('All' | VenueCategory)[] = [
  'All',
  'Seminar Hall',
  'Auditorium',
  'Conference Room',
  'Meeting Room',
  'Laboratory',
  'Sports Facility',
];

export const VenuesPage: React.FC = () => {
  const { venues, bookings } = useCampusData();
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const search = searchParams.get('q') || '';
  const building = searchParams.get('building') || 'All';
  const category = (searchParams.get('category') as 'All' | VenueCategory) || 'All';
  const minCapacity = Number(searchParams.get('minCapacity') || 0);
  const selectedDate = searchParams.get('date') ?? toIsoDateLocal(new Date());
  const startTime = searchParams.get('start') || '';
  const endTime = searchParams.get('end') || '';
  const statusFilter = searchParams.get('status') || 'All';

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'All' || val === '0') {
      if (key === 'date' && val === '') {
        next.set('date', '');
      } else {
        next.delete(key);
      }
    } else {
      next.set(key, val);
    }
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => setSearchParams({}, { replace: true });

  const buildings = useMemo(
    () => ['All', ...Array.from(new Set(venues.map((v) => v.building)))],
    [venues]
  );

  const venuesWithAvailability = useMemo(() => {
    return venues
      .map((v) => ({
        venue: v,
        availability: computeVenueAvailability(v, bookings, selectedDate, startTime, endTime),
      }))
      .filter(({ venue, availability }) => {
        const q = search.toLowerCase();
        const matchQ =
          !q ||
          venue.name.toLowerCase().includes(q) ||
          venue.code.toLowerCase().includes(q) ||
          venue.building.toLowerCase().includes(q) ||
          venue.equipment.some((e) => e.toLowerCase().includes(q));
        const matchBld = building === 'All' || venue.building === building;
        const matchCat = category === 'All' || venue.category === category;
        const matchCap = venue.capacity >= minCapacity;
        const matchStat =
          statusFilter === 'All' || availability.effectiveStatus === statusFilter;
        return matchQ && matchBld && matchCat && matchCap && matchStat;
      });
  }, [venues, bookings, selectedDate, startTime, endTime, search, building, category, minCapacity, statusFilter]);

  const bookPath = currentUser
    ? currentUser.role === 'student' || currentUser.role === 'faculty'
      ? `/${currentUser.role}/book`
      : `/${currentUser.role}/venues`
    : '/login';

  return (
    <div className="bg-[#F8F5EF] min-h-[calc(100vh-72px)] py-6 sm:py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Clean Compact Heading + Result Count */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-[26px] font-bold text-[#183A37]">Explore Venues</h1>
          <p className="text-[12.5px] text-[#64746B]">
            Showing <strong className="text-[#183A37]">{venuesWithAvailability.length}</strong> of{' '}
            {venues.length} venues · {formatReadableDate(selectedDate)} (Demonstration data)
          </p>
        </div>

        {/* Single-Row Filter Toolbar + Compact 7-Day Strip */}
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[11px] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[190px]">
              <Search className="w-4 h-4 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Search for venues..."
                className="w-full h-[38px] pl-9 pr-3 rounded-[8px] border border-[#E2E5DC] bg-[#F8F5EF] text-[13.5px] text-[#183A37]"
              />
            </div>

            <select
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
              aria-label="Category"
              className="h-[38px] px-3 rounded-[8px] border border-[#E2E5DC] text-[13px] bg-[#FFFEFB]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>

            <select
              value={minCapacity}
              onChange={(e) => updateParam('minCapacity', e.target.value)}
              aria-label="Capacity"
              className="h-[38px] px-3 rounded-[8px] border border-[#E2E5DC] text-[13px] bg-[#FFFEFB]"
            >
              <option value={0}>Any Capacity</option>
              <option value={30}>30+ Seats</option>
              <option value={60}>60+ Seats</option>
              <option value={120}>120+ Seats</option>
              <option value={250}>250+ Seats</option>
            </select>

            <button
              type="button"
              onClick={() => setShowMoreFilters((s) => !s)}
              className={[
                'h-[38px] px-3 rounded-[8px] border text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer',
                showMoreFilters
                  ? 'bg-[#E8EDE4] border-[#315C50] text-[#183A37]'
                  : 'bg-[#FFFEFB] border-[#E2E5DC] text-[#64746B] hover:text-[#183A37]',
              ].join(' ')}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>More Filters</span>
            </button>

            <button
              type="button"
              onClick={clearFilters}
              title="Clear Filters"
              aria-label="Clear Filters"
              className="h-[38px] w-[38px] rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] hover:bg-[#E8EDE4] text-[#64746B] hover:text-[#183A37] flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Expandable Secondary Filters (Block, Time Window, Status) */}
          {showMoreFilters && (
            <div className="pt-2.5 border-t border-[#E2E5DC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <select
                value={building}
                onChange={(e) => updateParam('building', e.target.value)}
                aria-label="College Block"
                className="h-[38px] px-3 rounded-[8px] border border-[#E2E5DC] text-[13px] bg-[#FFFEFB]"
              >
                {buildings.map((b) => (
                  <option key={b} value={b}>{b === 'All' ? 'All Blocks' : b}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => updateParam('status', e.target.value)}
                aria-label="Availability Status"
                className="h-[38px] px-3 rounded-[8px] border border-[#E2E5DC] text-[13px] bg-[#FFFEFB]"
              >
                <option value="All">All Statuses</option>
                <option value="available">Ready to book</option>
                <option value="reserved">Currently reserved</option>
                <option value="maintenance">Under maintenance</option>
              </select>

              <input
                type="time"
                value={startTime}
                onChange={(e) => updateParam('start', e.target.value)}
                aria-label="Start Time"
                className="h-[38px] px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13px]"
              />

              <input
                type="time"
                value={endTime}
                onChange={(e) => updateParam('end', e.target.value)}
                aria-label="End Time"
                className="h-[38px] px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13px]"
              />
            </div>
          )}

          <InteractiveDateSelector
            value={selectedDate}
            onChange={(d) => updateParam('date', d)}
          />
        </div>

        {/* 3-Column x 2-Row Balanced Venue Grid */}
        {venuesWithAvailability.length === 0 ? (
          <div className="border border-[#E2E5DC] rounded-[11px] p-10 text-center bg-[#FFFEFB]">
            <p className="text-[15px] font-semibold text-[#183A37]">
              No venues match your current filters.
            </p>
            <p className="text-[13px] text-[#64746B] mt-1">
              Try clearing your filters or selecting another date.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venuesWithAvailability.map(({ venue, availability }) => (
              <VenueCard
                key={venue.id}
                venue={venue}
                availability={availability}
                selectedDate={selectedDate}
                detailsPath={`/venues/${venue.id}`}
                bookPath={bookPath}
                bookLabel={currentUser ? 'Book Venue' : 'Login to Book'}
              />
            ))}
          </div>
        )}

        {/* Single Subtle Reference-Image Disclosure Below Grid */}
        <p className="text-[11.5px] text-[#64746B] text-center pt-1">
          Venue photographs are reference images for demonstration until verified campus facility imagery is uploaded.
        </p>
      </div>
    </div>
  );
};
