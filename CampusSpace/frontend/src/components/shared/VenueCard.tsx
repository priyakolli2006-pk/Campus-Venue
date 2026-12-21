import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, Wrench } from 'lucide-react';
import { VenueImage } from '@/components/shared/VenueImage';
import { Button } from '@/components/ui/Button';
import type { Venue } from '@/types';
import type { VenueAvailabilitySummary } from '@/utils/availability';

interface VenueCardProps {
  venue: Venue;
  availability: VenueAvailabilitySummary;
  selectedDate?: string;
  detailsPath: string;
  bookPath?: string;
  bookLabel?: string;
}

export const VenueCard: React.FC<VenueCardProps> = ({
  venue,
  availability,
  selectedDate,
  detailsPath,
  bookPath,
  bookLabel = 'Book Venue',
}) => {
  const { effectiveStatus, upcomingAvailableSlots, nextAvailableSlot } = availability;
  const topThreeSlots = upcomingAvailableSlots.slice(0, 3);

  return (
    <article className="group h-full bg-[#FFFEFB] border border-[#E2E5DC] rounded-[11px] overflow-hidden flex flex-col justify-between shadow-[0_1px_4px_rgba(24,58,55,0.04)] hover:border-[#6B9080] md:hover:-translate-y-[3px] transition-[transform,border-color] duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div>
        {/* Clean 16:9 Photograph — no badges or overlays */}
        <VenueImage
          src={venue.imageUrl}
          alt={`${venue.name} — ${venue.category} at ${venue.building}`}
          venueName={venue.name}
          category={venue.category}
          showReferenceLabel={false}
        />

        <div className="p-4 space-y-2.5">
          {/* Category & ID */}
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#64746B]">
            <span>{venue.category}</span>
            <span className="text-[#315C50]">{venue.code}</span>
          </div>

          {/* Venue Name (18px) */}
          <h2 className="text-[18px] font-bold text-[#183A37] leading-snug">
            {venue.name}
          </h2>

          {/* Block, Floor & Capacity (13px) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#64746B]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#315C50] shrink-0" />
              {venue.building} · {venue.floor}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#315C50] shrink-0" />
              {venue.capacity} Seats
            </span>
          </div>

          {/* Short Equipment Summary (12px) */}
          <p className="text-[12px] text-[#64746B] truncate">
            {venue.equipment.slice(0, 3).join(' · ')}
          </p>

          <hr className="border-0 border-t border-[#E2E5DC]" />

          {/* Availability Status + Up to 3 Upcoming Available Time Slots */}
          <div className="space-y-2 min-h-[46px]">
            {effectiveStatus === 'available' && (
              <div className="flex items-center justify-between gap-2 text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A]">
                  <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                  Ready to book
                </span>
                {nextAvailableSlot && (
                  <span className="text-[11.5px] text-[#64746B]">
                    Next: {nextAvailableSlot.label}
                  </span>
                )}
              </div>
            )}

            {effectiveStatus === 'reserved' && (
              <div className="flex items-center justify-between gap-2 text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                  <span className="w-2 h-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                  Currently reserved
                </span>
                <span className="text-[11.5px] text-[#64746B]">No open slots</span>
              </div>
            )}

            {effectiveStatus === 'maintenance' && (
              <div className="space-y-0.5">
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#DC2626]">
                  <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Temporarily unavailable
                </span>
                {venue.maintenanceNote && (
                  <p className="text-[11.5px] text-[#64746B] truncate">
                    {venue.maintenanceNote}
                  </p>
                )}
              </div>
            )}

            {effectiveStatus !== 'maintenance' && topThreeSlots.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {topThreeSlots.map((s) => (
                  <span
                    key={s.label}
                    className="px-2 py-0.5 rounded-[4px] border border-[#E2E5DC] bg-[#F8F5EF] text-[11px] font-medium text-[#183A37]"
                  >
                    {s.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom-Aligned Actions (38px height) */}
      <div className="px-4 pb-4 pt-1 grid grid-cols-2 gap-2.5">
        <Link to={detailsPath}>
          <Button variant="secondary" size="sm" fullWidth className="h-[38px]">
            View Details
          </Button>
        </Link>

        {effectiveStatus === 'maintenance' ? (
          <Button variant="secondary" size="sm" fullWidth disabled className="h-[38px]">
            Unavailable
          </Button>
        ) : effectiveStatus === 'reserved' ? (
          <Link to={detailsPath}>
            <Button variant="secondary" size="sm" fullWidth className="h-[38px]">
              Check Slots
            </Button>
          </Link>
        ) : (
          <Link
            to={
              bookPath
                ? `${bookPath}?venueId=${venue.id}${
                    selectedDate ? `&date=${selectedDate}` : ''
                  }${
                    nextAvailableSlot
                      ? `&start=${nextAvailableSlot.startTime}&end=${nextAvailableSlot.endTime}`
                      : ''
                  }`
                : detailsPath
            }
          >
            <Button variant="primary" size="sm" fullWidth className="h-[38px]">
              {bookLabel}
            </Button>
          </Link>
        )}
      </div>
    </article>
  );
};
