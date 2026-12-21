import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Mic,
  Projector,
  QrCode,
  ShieldCheck,
  Users,
  Wifi,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface HeroVenue {
  id: string;
  name: string;
  block: string;
  capacity: number;
  status: 'available' | 'occupied';
  equipment: { label: string; ready: boolean }[];
  slots: string[];
  occupiedUntil?: string;
}

const HERO_VENUES: HeroVenue[] = [
  {
    id: 'seminar-a',
    name: 'Seminar Hall A',
    block: 'Academic Block II · Floor 1',
    capacity: 120,
    status: 'available',
    equipment: [
      { label: '4K Projector', ready: true },
      { label: 'Wireless Mics (2)', ready: true },
      { label: 'Campus Wi-Fi', ready: true },
    ],
    slots: ['09:30 – 11:00', '11:30 – 13:00', '14:30 – 16:00'],
  },
  {
    id: 'auditorium',
    name: 'Central Auditorium',
    block: 'Main Complex · Ground',
    capacity: 450,
    status: 'occupied',
    occupiedUntil: 'In session until 13:00',
    equipment: [
      { label: 'Stage AV Rig', ready: true },
      { label: 'Line Array Audio', ready: true },
      { label: 'Backup UPS', ready: true },
    ],
    slots: ['14:00 – 16:30', '17:00 – 19:00'],
  },
  {
    id: 'conf-204',
    name: 'Conference Room 204',
    block: 'Admin Wing · Floor 2',
    capacity: 32,
    status: 'available',
    equipment: [
      { label: 'Smart Display', ready: true },
      { label: 'Conference Mic', ready: true },
      { label: 'Campus Wi-Fi', ready: true },
    ],
    slots: ['10:00 – 11:00', '13:30 – 15:00', '16:00 – 17:30'],
  },
  {
    id: 'innovation-lab',
    name: 'Innovation Studio',
    block: 'Research Block · Floor 1',
    capacity: 60,
    status: 'occupied',
    occupiedUntil: 'Reserved until 11:30',
    equipment: [
      { label: 'Dual Projectors', ready: true },
      { label: 'Handheld Mic', ready: true },
      { label: 'High-Speed LAN', ready: true },
    ],
    slots: ['12:00 – 13:30', '15:00 – 17:00'],
  },
];

export const HeroSection: React.FC = () => {
  const [selectedVenueId, setSelectedVenueId] = useState<string>('seminar-a');
  const [selectedSlot, setSelectedSlot] = useState<string>('11:30 – 13:00');
  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);

  const selectedVenue =
    HERO_VENUES.find((v) => v.id === selectedVenueId) || HERO_VENUES[0];

  const handleSelectVenue = (venue: HeroVenue) => {
    setSelectedVenueId(venue.id);
    setSelectedSlot(venue.slots[0]);
    setBookingConfirmed(false);
  };

  const handleSelectSlot = (slot: string) => {
    setSelectedSlot(slot);
    setBookingConfirmed(false);
  };

  return (
    <section className="relative overflow-hidden bg-white border-b border-[#DCE5EF]">
      {/* Subtle architectural background tint on the right half */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-y-0 right-0 w-[46%] bg-[#F1F7FC] border-l border-[#DCE5EF]"
      />

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 xl:col-span-5">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#075BCB] mb-4">
              SMART CAMPUS MANAGEMENT
            </p>

            <h1 className="text-[36px] sm:text-[44px] lg:text-[48px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#082B59] mb-5">
              Every space. Every event. Seamlessly managed.
            </h1>

            <p className="text-[16px] sm:text-[17px] leading-[1.65] text-[#526477] mb-8 max-w-[520px]">
              Discover, book and manage campus venues with intelligent scheduling,
              equipment readiness and instant recovery — all in one centralized
              platform.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 mb-10">
              <Link to="/venues">
                <Button variant="primary" size="lg">
                  <span>Explore Venues</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="secondary" size="lg">
                  Explore Features
                </Button>
              </Link>
            </div>

            {/* Feature Highlights */}
            <div className="pt-7 border-t border-[#DCE5EF] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-[6px] bg-[#F1F7FC] border border-[#DCE5EF] flex items-center justify-center shrink-0">
                  <CalendarCheck2 className="w-4 h-4 text-[#075BCB]" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-semibold text-[#082B59] leading-tight">
                  Conflict-Free Booking
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-[6px] bg-[#F1F7FC] border border-[#DCE5EF] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#16875D]" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-semibold text-[#082B59] leading-tight">
                  Smart Instant Recovery
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-[6px] bg-[#F1F7FC] border border-[#DCE5EF] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-[#075BCB]" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-semibold text-[#082B59] leading-tight">
                  Centralized Management
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Product Visualization */}
          <div className="lg:col-span-7 xl:col-span-7">
            <div className="bg-white border border-[#DCE5EF] rounded-[12px] shadow-[0_18px_42px_rgba(8,43,89,0.10)] overflow-hidden">
              {/* Simulated App Header Bar */}
              <div className="px-4 sm:px-5 py-3 bg-[#F1F7FC] border-b border-[#DCE5EF] flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16875D]" />
                  <span className="text-[12.5px] font-semibold text-[#082B59]">
                    Live Campus Floor Plan
                  </span>
                  <span className="text-[12px] text-[#526477] hidden sm:inline">
                    · Click a venue to inspect availability
                  </span>
                </div>

                <div className="flex items-center gap-4 text-[11.5px] font-medium text-[#526477]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#16875D]" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#94A3B8]" />
                    Occupied
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#075BCB]" />
                    Selected
                  </span>
                </div>
              </div>

              {/* Split Interactive Floor Plan + Booking Preview */}
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Architectural 3D-Perspective Floor Plan */}
                <div className="md:col-span-7 p-4 sm:p-5 bg-[#F8FBFE] border-b md:border-b-0 md:border-r border-[#DCE5EF] flex flex-col justify-between">
                  <div className="relative w-full">
                    <svg
                      viewBox="0 0 460 320"
                      className="w-full h-auto select-none"
                      role="img"
                      aria-label="Interactive Campus Venue Floor Plan"
                    >
                      {/* Architectural blueprint grid */}
                      <defs>
                        <pattern
                          id="blueprint-grid"
                          width="20"
                          height="20"
                          patternUnits="userSpaceOnUse"
                        >
                          <path
                            d="M 20 0 L 0 0 0 20"
                            fill="none"
                            stroke="#DCE5EF"
                            strokeWidth="0.7"
                          />
                        </pattern>
                      </defs>
                      <rect width="460" height="320" rx="8" fill="#F1F7FC" />
                      <rect width="460" height="320" rx="8" fill="url(#blueprint-grid)" />

                      {/* Central Campus Corridor */}
                      <path
                        d="M 30 155 L 430 155 L 430 182 L 30 182 Z"
                        fill="#FFFFFF"
                        stroke="#DCE5EF"
                        strokeWidth="1.2"
                      />
                      <text
                        x="230"
                        y="172"
                        textAnchor="middle"
                        fill="#526477"
                        fontSize="10"
                        fontWeight="600"
                        letterSpacing="1.2"
                      >
                        MAIN ACADEMIC CONCOURSE
                      </text>

                      {/* Room 1: Seminar Hall A (Top Left) — 3D Extruded Block */}
                      <g
                        onClick={() => handleSelectVenue(HERO_VENUES[0])}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label="Select Seminar Hall A, Available, Capacity 120"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectVenue(HERO_VENUES[0]);
                          }
                        }}
                      >
                        {/* 3D Side/Bottom Extrusion */}
                        <polygon
                          points="34,132 214,132 222,140 42,140"
                          fill={selectedVenueId === 'seminar-a' ? '#064AA8' : '#116B4A'}
                        />
                        <polygon
                          points="214,28 222,36 222,140 214,132"
                          fill={selectedVenueId === 'seminar-a' ? '#082B59' : '#0E583D'}
                        />
                        {/* Top Roof/Floor Surface */}
                        <rect
                          x="34"
                          y="28"
                          width="180"
                          height="104"
                          rx="4"
                          fill={selectedVenueId === 'seminar-a' ? '#075BCB' : '#FFFFFF'}
                          stroke={selectedVenueId === 'seminar-a' ? '#082B59' : '#16875D'}
                          strokeWidth="2"
                        />
                        {/* Architectural seating rows */}
                        <g opacity={selectedVenueId === 'seminar-a' ? 0.35 : 0.25}>
                          <rect x="52" y="72" width="144" height="6" rx="1" fill={selectedVenueId === 'seminar-a' ? '#FFFFFF' : '#082B59'} />
                          <rect x="52" y="84" width="144" height="6" rx="1" fill={selectedVenueId === 'seminar-a' ? '#FFFFFF' : '#082B59'} />
                          <rect x="52" y="96" width="144" height="6" rx="1" fill={selectedVenueId === 'seminar-a' ? '#FFFFFF' : '#082B59'} />
                        </g>
                        <text
                          x="48"
                          y="50"
                          fill={selectedVenueId === 'seminar-a' ? '#FFFFFF' : '#082B59'}
                          fontSize="13"
                          fontWeight="700"
                        >
                          Seminar Hall A
                        </text>
                        <text
                          x="48"
                          y="64"
                          fill={selectedVenueId === 'seminar-a' ? '#E2EEFF' : '#526477'}
                          fontSize="10.5"
                          fontWeight="500"
                        >
                          120 Seats · Projector + Audio
                        </text>
                        <rect
                          x="48"
                          y="108"
                          width="64"
                          height="16"
                          rx="3"
                          fill={selectedVenueId === 'seminar-a' ? '#FFFFFF' : '#EAF7F2'}
                        />
                        <text
                          x="80"
                          y="119"
                          textAnchor="middle"
                          fill={selectedVenueId === 'seminar-a' ? '#075BCB' : '#16875D'}
                          fontSize="9.5"
                          fontWeight="700"
                        >
                          AVAILABLE
                        </text>
                      </g>

                      {/* Room 2: Central Auditorium (Top Right) — Occupied */}
                      <g
                        onClick={() => handleSelectVenue(HERO_VENUES[1])}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label="Select Central Auditorium, Occupied, Capacity 450"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectVenue(HERO_VENUES[1]);
                          }
                        }}
                      >
                        <polygon
                          points="246,132 420,132 428,140 254,140"
                          fill={selectedVenueId === 'auditorium' ? '#064AA8' : '#94A3B8'}
                        />
                        <polygon
                          points="420,28 428,36 428,140 420,132"
                          fill={selectedVenueId === 'auditorium' ? '#082B59' : '#64748B'}
                        />
                        <rect
                          x="246"
                          y="28"
                          width="174"
                          height="104"
                          rx="4"
                          fill={selectedVenueId === 'auditorium' ? '#075BCB' : '#FFFFFF'}
                          stroke={selectedVenueId === 'auditorium' ? '#082B59' : '#CBD5E1'}
                          strokeWidth="2"
                        />
                        {/* Stage arc */}
                        <path
                          d="M 285 110 Q 333 88 381 110"
                          fill="none"
                          stroke={selectedVenueId === 'auditorium' ? '#FFFFFF' : '#94A3B8'}
                          strokeWidth="2"
                          opacity="0.6"
                        />
                        <text
                          x="260"
                          y="50"
                          fill={selectedVenueId === 'auditorium' ? '#FFFFFF' : '#082B59'}
                          fontSize="12.5"
                          fontWeight="700"
                        >
                          Central Auditorium
                        </text>
                        <text
                          x="260"
                          y="64"
                          fill={selectedVenueId === 'auditorium' ? '#E2EEFF' : '#526477'}
                          fontSize="10.5"
                        >
                          450 Seats · Full Stage
                        </text>
                        <rect
                          x="260"
                          y="108"
                          width="62"
                          height="16"
                          rx="3"
                          fill={selectedVenueId === 'auditorium' ? '#FFFFFF' : '#F1F5F9'}
                        />
                        <text
                          x="291"
                          y="119"
                          textAnchor="middle"
                          fill={selectedVenueId === 'auditorium' ? '#082B59' : '#526477'}
                          fontSize="9.5"
                          fontWeight="700"
                        >
                          OCCUPIED
                        </text>
                      </g>

                      {/* Room 3: Conference Room 204 (Bottom Left) — Available */}
                      <g
                        onClick={() => handleSelectVenue(HERO_VENUES[2])}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label="Select Conference Room 204, Available, Capacity 32"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectVenue(HERO_VENUES[2]);
                          }
                        }}
                      >
                        <polygon
                          points="34,284 214,284 222,292 42,292"
                          fill={selectedVenueId === 'conf-204' ? '#064AA8' : '#116B4A'}
                        />
                        <polygon
                          points="214,196 222,204 222,292 214,284"
                          fill={selectedVenueId === 'conf-204' ? '#082B59' : '#0E583D'}
                        />
                        <rect
                          x="34"
                          y="196"
                          width="180"
                          height="88"
                          rx="4"
                          fill={selectedVenueId === 'conf-204' ? '#075BCB' : '#FFFFFF'}
                          stroke={selectedVenueId === 'conf-204' ? '#082B59' : '#16875D'}
                          strokeWidth="2"
                        />
                        <text
                          x="48"
                          y="218"
                          fill={selectedVenueId === 'conf-204' ? '#FFFFFF' : '#082B59'}
                          fontSize="12.5"
                          fontWeight="700"
                        >
                          Conference Room 204
                        </text>
                        <text
                          x="48"
                          y="233"
                          fill={selectedVenueId === 'conf-204' ? '#E2EEFF' : '#526477'}
                          fontSize="10.5"
                        >
                          32 Seats · Smart Display
                        </text>
                        <rect
                          x="48"
                          y="258"
                          width="64"
                          height="16"
                          rx="3"
                          fill={selectedVenueId === 'conf-204' ? '#FFFFFF' : '#EAF7F2'}
                        />
                        <text
                          x="80"
                          y="269"
                          textAnchor="middle"
                          fill={selectedVenueId === 'conf-204' ? '#075BCB' : '#16875D'}
                          fontSize="9.5"
                          fontWeight="700"
                        >
                          AVAILABLE
                        </text>
                      </g>

                      {/* Room 4: Innovation Studio (Bottom Right) — Occupied */}
                      <g
                        onClick={() => handleSelectVenue(HERO_VENUES[3])}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label="Select Innovation Studio, Occupied, Capacity 60"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectVenue(HERO_VENUES[3]);
                          }
                        }}
                      >
                        <polygon
                          points="246,284 420,284 428,292 254,292"
                          fill={selectedVenueId === 'innovation-lab' ? '#064AA8' : '#94A3B8'}
                        />
                        <polygon
                          points="420,196 428,204 428,292 420,284"
                          fill={selectedVenueId === 'innovation-lab' ? '#082B59' : '#64748B'}
                        />
                        <rect
                          x="246"
                          y="196"
                          width="174"
                          height="88"
                          rx="4"
                          fill={selectedVenueId === 'innovation-lab' ? '#075BCB' : '#FFFFFF'}
                          stroke={selectedVenueId === 'innovation-lab' ? '#082B59' : '#CBD5E1'}
                          strokeWidth="2"
                        />
                        <text
                          x="260"
                          y="218"
                          fill={selectedVenueId === 'innovation-lab' ? '#FFFFFF' : '#082B59'}
                          fontSize="12.5"
                          fontWeight="700"
                        >
                          Innovation Studio
                        </text>
                        <text
                          x="260"
                          y="233"
                          fill={selectedVenueId === 'innovation-lab' ? '#E2EEFF' : '#526477'}
                          fontSize="10.5"
                        >
                          60 Seats · Dual Projectors
                        </text>
                        <rect
                          x="260"
                          y="258"
                          width="62"
                          height="16"
                          rx="3"
                          fill={selectedVenueId === 'innovation-lab' ? '#FFFFFF' : '#F1F5F9'}
                        />
                        <text
                          x="291"
                          y="269"
                          textAnchor="middle"
                          fill={selectedVenueId === 'innovation-lab' ? '#082B59' : '#526477'}
                          fontSize="9.5"
                          fontWeight="700"
                        >
                          OCCUPIED
                        </text>
                      </g>
                    </svg>
                  </div>

                  {/* Floor Plan Footer Note */}
                  <div className="mt-3 pt-3 border-t border-[#DCE5EF] flex items-center justify-between text-[11.5px] text-[#526477]">
                    <span>Academic Block II · Interactive Map</span>
                    <span className="font-medium text-[#075BCB]">
                      Real-time conflict lock active
                    </span>
                  </div>
                </div>

                {/* Realistic CampusSpace Venue & Booking Preview Panel */}
                <div className="md:col-span-5 p-4 sm:p-5 bg-white flex flex-col justify-between gap-4">
                  <div>
                    {/* Venue Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#526477]">
                          {selectedVenue.block}
                        </p>
                        <h2 className="text-[17px] font-bold text-[#082B59] mt-0.5">
                          {selectedVenue.name}
                        </h2>
                      </div>
                      <span
                        className={[
                          'px-2 py-0.5 rounded-[4px] text-[11px] font-bold uppercase tracking-wide shrink-0',
                          selectedVenue.status === 'available'
                            ? 'bg-[#EAF7F2] text-[#16875D]'
                            : 'bg-[#FEF5E7] text-[#E68A19]',
                        ].join(' ')}
                      >
                        {selectedVenue.status === 'available' ? 'Ready' : 'Occupied'}
                      </span>
                    </div>

                    {/* Capacity */}
                    <div className="flex items-center gap-2 text-[13px] text-[#082B59] font-medium mb-3.5 pb-3 border-b border-[#DCE5EF]">
                      <Users className="w-4 h-4 text-[#075BCB]" aria-hidden="true" />
                      <span>Capacity: {selectedVenue.capacity} Participants</span>
                    </div>

                    {/* Equipment Availability */}
                    <div className="mb-4">
                      <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#526477] mb-2">
                        Equipment Readiness
                      </p>
                      <div className="space-y-1.5">
                        {selectedVenue.equipment.map((eq, idx) => (
                          <div
                            key={eq.label}
                            className="flex items-center justify-between text-[12.5px] bg-[#F1F7FC] px-2.5 py-1.5 rounded-[5px]"
                          >
                            <span className="inline-flex items-center gap-2 text-[#082B59] font-medium">
                              {idx === 0 && <Projector className="w-3.5 h-3.5 text-[#075BCB]" />}
                              {idx === 1 && <Mic className="w-3.5 h-3.5 text-[#075BCB]" />}
                              {idx === 2 && <Wifi className="w-3.5 h-3.5 text-[#075BCB]" />}
                              {eq.label}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16875D]">
                              <Check className="w-3 h-3" />
                              Verified
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Available Time Slots */}
                    <div>
                      <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#526477] mb-2">
                        {selectedVenue.status === 'occupied' && selectedVenue.occupiedUntil
                          ? `Next Open Slots (${selectedVenue.occupiedUntil})`
                          : 'Available Time Slots Today'}
                      </p>
                      <div className="grid grid-cols-1 gap-1.5">
                        {selectedVenue.slots.map((slot) => {
                          const isSelected = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => handleSelectSlot(slot)}
                              className={[
                                'flex items-center justify-between px-3 py-2 rounded-[6px] border text-[12.5px] font-medium transition-colors cursor-pointer',
                                isSelected
                                  ? 'border-[#075BCB] bg-[#F1F7FC] text-[#075BCB]'
                                  : 'border-[#DCE5EF] bg-white text-[#082B59] hover:border-[#075BCB]/60',
                              ].join(' ')}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5" />
                                {slot}
                              </span>
                              <span className="text-[11px] font-semibold">
                                {isSelected ? 'Selected' : 'Select'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Booking Confirmation Preview */}
                  {bookingConfirmed ? (
                    <div className="p-3 rounded-[8px] bg-[#EAF7F2] border border-[#16875D]/30">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#16875D] mt-0.5 shrink-0" />
                        <div className="text-[12px] leading-snug">
                          <p className="font-bold text-[#082B59]">
                            Booking Preview Confirmed
                          </p>
                          <p className="text-[#526477] mt-0.5">
                            {selectedVenue.name} · {selectedSlot}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[#16875D] font-semibold mt-1">
                            <QrCode className="w-3.5 h-3.5" />
                            QR Check-In Pass Ready
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      fullWidth
                      onClick={() => setBookingConfirmed(true)}
                    >
                      Preview Booking Confirmation
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
