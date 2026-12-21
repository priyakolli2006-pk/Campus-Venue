import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Users, Wrench } from 'lucide-react';
import { useCampusData } from '@/context/CampusDataContext';
import { VenueStatusBadge } from '@/components/shared/StatusBadge';
import { VenueImage } from '@/components/shared/VenueImage';
import { Button } from '@/components/ui/Button';
import type { VenueCategory, VenueStatus } from '@/types';

interface VenueExplorerViewProps {
  bookPath?: string;
}

export const VenueExplorerView: React.FC<VenueExplorerViewProps> = ({ bookPath }) => {
  const { venues } = useCampusData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | VenueCategory>('All');
  const [status, setStatus] = useState<'All' | VenueStatus>('All');

  const filtered = useMemo(() => {
    return venues.filter((v) => {
      const q = search.toLowerCase();
      const matchQ =
        v.name.toLowerCase().includes(q) ||
        v.building.toLowerCase().includes(q) ||
        v.equipment.some((e) => e.toLowerCase().includes(q));
      const matchCat = category === 'All' || v.category === category;
      const matchStat = status === 'All' || v.status === status;
      return matchQ && matchCat && matchStat;
    });
  }, [venues, search, category, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Explore Campus Venues</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Inspect live venue availability, seating capacity, and installed equipment.
        </p>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[10px] p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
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
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
        >
          {['All', 'Seminar Hall', 'Auditorium', 'Conference Room', 'Meeting Room', 'Laboratory', 'Sports Facility'].map((c) => (
            <option key={c} value={c}>Category: {c}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'All' | VenueStatus)}
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
        >
          {['All', 'Available', 'Occupied', 'Maintenance'].map((s) => (
            <option key={s} value={s}>Status: {s}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((venue) => (
          <div
            key={venue.id}
            className="group bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-hidden flex flex-col justify-between shadow-[0_2px_8px_rgba(24,58,55,0.04)]"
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
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B9080]">
                  {venue.category}
                </p>
                <h2 className="text-[17px] font-bold text-[#183A37] mb-3">{venue.name}</h2>

                <div className="space-y-1.5 text-[13px] text-[#64746B] mb-3">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#315C50]" />
                    {venue.building} · {venue.floor}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#315C50]" />
                    Capacity: {venue.capacity} Seats
                  </p>
                </div>

                {venue.status === 'Maintenance' && venue.maintenanceNote && (
                  <p className="mb-3 p-2 rounded-[6px] bg-[#FFEDD5] text-[#EA580C] text-[12px] flex items-start gap-1.5">
                    <Wrench className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>{venue.maintenanceNote}</span>
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {venue.equipment.slice(0, 3).map((eq) => (
                    <span
                      key={eq}
                      className="px-2 py-0.5 rounded-[4px] bg-[#F8F5EF] border border-[#E2E5DC] text-[11.5px] text-[#183A37]"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {bookPath && (
              <div className="px-5 pb-5">
                <Button
                  variant={venue.status === 'Maintenance' ? 'secondary' : 'primary'}
                  size="sm"
                  fullWidth
                  disabled={venue.status === 'Maintenance'}
                  onClick={() => navigate(`${bookPath}?venueId=${venue.id}`)}
                >
                  {venue.status === 'Maintenance' ? 'Blocked for Maintenance' : 'Book Venue'}
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
