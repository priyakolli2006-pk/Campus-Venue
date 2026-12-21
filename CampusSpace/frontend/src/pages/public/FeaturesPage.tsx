import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCampusData } from '@/context/CampusDataContext';
import { InteractiveDateSelector } from '@/components/shared/InteractiveDateSelector';
import { Button } from '@/components/ui/Button';
import { computeVenueAvailability, formatReadableDate, toIsoDateLocal } from '@/utils/availability';

const STUDENT_FLOW = [
  { step: '01', label: 'Student Request', note: 'Validated against capacity & maintenance' },
  { step: '02', label: 'Faculty Review', note: 'Coordinator endorsement' },
  { step: '03', label: 'Admin Approval', note: 'Atomic overlap check' },
  { step: '04', label: 'Confirmation', note: 'Calendar updated & user notified' },
];

const FACULTY_FLOW = [
  { step: '01', label: 'Faculty Request', note: 'Direct departmental submission' },
  { step: '02', label: 'Admin Approval', note: 'Schedule & equipment check' },
  { step: '03', label: 'Confirmation', note: 'Calendar updated & user notified' },
];

const MAINTENANCE_STEPS = [
  {
    stage: 'Equipment Failure',
    detail: 'Projector thermal shutoff, microphone dropout, PA audio fault, or electrical trip occurs.',
  },
  {
    stage: 'Issue Reported',
    detail: 'Organizer logs venue, equipment type, and priority directly from their dashboard.',
  },
  {
    stage: 'Admin Notified',
    detail: 'Alert appears immediately in the Admin Operations queue with venue impact.',
  },
  {
    stage: 'Assigned',
    detail: 'Technician dispatched; critical issues allow temporary venue blocking.',
  },
  {
    stage: 'Resolved',
    detail: 'Equipment verified operational, venue restored, and reporter notified.',
  },
];

export const FeaturesPage: React.FC = () => {
  const { venues, bookings, maintenanceTickets } = useCampusData();
  const [previewDate, setPreviewDate] = useState<string>(() => toIsoDateLocal(new Date()));
  const [resolvedSlot, setResolvedSlot] = useState<string | null>(null);

  const seminarVenue = venues[0];
  const seminarAvailability = useMemo(() => {
    if (!seminarVenue) return null;
    return computeVenueAvailability(seminarVenue, bookings, previewDate);
  }, [seminarVenue, bookings, previewDate]);

  // Analytics derived directly from existing demo data
  const venueUtilizationData = useMemo(
    () =>
      venues.map((v) => ({
        name: v.code,
        bookings: bookings.filter((b) => b.venueId === v.id).length,
      })),
    [venues, bookings]
  );

  const deptBookingsData = useMemo(() => {
    const counts = bookings.reduce<Record<string, number>>((acc, b) => {
      const code = b.department.split(' ')[0];
      acc[code] = (acc[code] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([dept, count]) => ({ dept, count }));
  }, [bookings]);

  const peakHoursData = useMemo(() => {
    const buckets: Record<string, number> = {
      '08–11': 0,
      '11–14': 0,
      '14–17': 0,
      '17–20': 0,
    };
    bookings.forEach((b) => {
      const hour = Number(b.startTime.split(':')[0] || 10);
      if (hour < 11) buckets['08–11'] += 1;
      else if (hour < 14) buckets['11–14'] += 1;
      else if (hour < 17) buckets['14–17'] += 1;
      else buckets['17–20'] += 1;
    });
    return Object.entries(buckets).map(([window, count]) => ({ window, count }));
  }, [bookings]);

  return (
    <div className="bg-[#F8F5EF] text-[#183A37]">
      {/* Section 01 — Editorial Introduction */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-12 pb-10 border-b border-[#E2E5DC]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-3xl"
        >
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-3">
            CAMPUSSPACE PLATFORM
          </p>
          <h1 className="text-[36px] sm:text-[46px] lg:text-[52px] font-extrabold text-[#183A37] leading-[1.08] tracking-[-0.025em]">
            Less coordination. More possibilities.
          </h1>
          <p className="mt-4 text-[17px] sm:text-[18px] text-[#64746B] leading-relaxed">
            Everything your campus needs to manage spaces, schedules and events.
          </p>
        </motion.div>
      </section>

      {/* Section 02 — Real-Time Venue Availability (5:7 Asymmetric) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16 border-b border-[#E2E5DC]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5 space-y-4"
          >
            <span className="text-[12px] font-bold tracking-[0.14em] text-[#6B9080]">01</span>
            <h2 className="text-[30px] sm:text-[34px] font-bold text-[#183A37] leading-tight">
              Know what&apos;s available.
            </h2>
            <p className="text-[15px] text-[#64746B] leading-relaxed">
              Inspect room capacities, installed projectors and audio hardware, and live
              time-slot availability across every academic block before submitting a request.
            </p>
            <div className="pt-1">
              <Link
                to="/venues"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#183A37] hover:text-[#315C50] border-b border-[#183A37] pb-0.5 transition-colors"
              >
                <span>Explore Venues</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 relative"
          >
            <div className="overflow-hidden rounded-[12px] border border-[#E2E5DC] bg-[#FFFEFB]">
              <img
                src="/campus/venues/seminar-hall.webp"
                alt="Seminar Hall A interior"
                className="w-full aspect-video object-cover"
              />
              {seminarVenue && seminarAvailability && (
                <div className="p-4 sm:p-5 border-t border-[#E2E5DC] bg-[#FFFEFB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#64746B]">
                      {seminarVenue.code} · {seminarVenue.building} · Demonstration Data
                    </p>
                    <p className="text-[16px] font-bold text-[#183A37]">{seminarVenue.name}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#16A34A]">
                      <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                      {seminarAvailability.availableCount} open slots today
                    </span>
                    {seminarAvailability.nextAvailableSlot && (
                      <span className="text-[12px] px-2.5 py-1 rounded-[6px] bg-[#F8F5EF] border border-[#E2E5DC] text-[#183A37]">
                        Next: {seminarAvailability.nextAvailableSlot.label}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 03 — Booking and Approval Workflow (Full-Width Forest Green) */}
      <section className="bg-[#183A37] text-[#F8F5EF] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <span className="text-[12px] font-bold tracking-[0.14em] text-[#D8C3A5]">02</span>
              <h2 className="text-[30px] sm:text-[36px] font-bold text-white mt-1 leading-tight">
                From request to reservation.
              </h2>
            </div>
            <p className="lg:col-span-5 text-[14.5px] text-[#F8F5EF]/80 leading-relaxed">
              Centralized booking management routes requests automatically based on role,
              updates the master calendar on approval, and notifies every stakeholder.
            </p>
          </div>

          {/* Student Pipeline */}
          <div className="space-y-3 pt-2 border-t border-white/15">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#D8C3A5]">
              Student Workflow
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
              {STUDENT_FLOW.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.08 }}
                  className="relative"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-7 h-7 rounded-full border border-[#D8C3A5] text-[#D8C3A5] text-[12px] font-bold flex items-center justify-center shrink-0">
                      {item.step}
                    </span>
                    {idx < STUDENT_FLOW.length - 1 && (
                      <div className="hidden sm:block flex-1 h-px bg-[#D8C3A5]/45" />
                    )}
                  </div>
                  <p className="text-[16px] font-bold text-white">{item.label}</p>
                  <p className="text-[13px] text-[#F8F5EF]/75 mt-0.5">{item.note}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Faculty Pipeline */}
          <div className="space-y-3 pt-6 border-t border-white/15">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#D8C3A5]">
              Faculty Workflow
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {FACULTY_FLOW.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.08 }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-7 h-7 rounded-full bg-[#315C50] border border-[#D8C3A5]/70 text-[#D8C3A5] text-[12px] font-bold flex items-center justify-center shrink-0">
                      {item.step}
                    </span>
                    {idx < FACULTY_FLOW.length - 1 && (
                      <div className="hidden sm:block flex-1 h-px bg-[#D8C3A5]/45" />
                    )}
                  </div>
                  <p className="text-[16px] font-bold text-white">{item.label}</p>
                  <p className="text-[13px] text-[#F8F5EF]/75 mt-0.5">{item.note}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 04 — Smart Scheduling and Conflict Detection (Reversed 7:5) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16 border-b border-[#E2E5DC]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 7: Interactive Miniature Calendar + Conflict Demo */}
          <div className="lg:col-span-7 order-2 lg:order-1 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#315C50]">
                Interactive Schedule &amp; Conflict Check · Demonstration Data
              </span>
              <span className="text-[12px] text-[#64746B]">
                {formatReadableDate(previewDate)}
              </span>
            </div>

            <InteractiveDateSelector value={previewDate} onChange={setPreviewDate} />

            <div className="pt-2 border-t border-[#E2E5DC] space-y-2.5">
              <div className="flex items-center justify-between p-3 rounded-[8px] bg-[#E8EDE4] text-[13px]">
                <div>
                  <p className="font-bold text-[#183A37]">
                    Approved: Departmental Accreditation Review
                  </p>
                  <p className="text-[#64746B]">Seminar Hall A · 11:00 – 13:00</p>
                </div>
                <span className="text-[11.5px] font-semibold text-[#16A34A]">Confirmed</span>
              </div>

              {!resolvedSlot ? (
                <div className="p-3 rounded-[8px] bg-[#FEE2E2]/70 border border-[#DC2626]/30 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#DC2626]">
                      <AlertTriangle className="w-4 h-4" />
                      Conflict Detected: 11:30 – 13:30 overlaps existing booking
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[12.5px] text-[#183A37]">
                      Suggested open slot: <strong>14:00 – 16:00</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setResolvedSlot('14:00 – 16:00')}
                      className="px-3 py-1.5 rounded-[6px] bg-[#183A37] hover:bg-[#315C50] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      Apply 14:00 – 16:00
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-[8px] bg-[#DCFCE7]/70 border border-[#16A34A]/30 flex items-center justify-between gap-2 text-[13px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" />
                    Rescheduled to {resolvedSlot} — zero overlap
                  </span>
                  <button
                    type="button"
                    onClick={() => setResolvedSlot(null)}
                    className="text-[12px] text-[#64746B] hover:underline cursor-pointer"
                  >
                    Reset demo
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right 5: Editorial Copy */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
            <span className="text-[12px] font-bold tracking-[0.14em] text-[#6B9080]">03</span>
            <h2 className="text-[30px] sm:text-[34px] font-bold text-[#183A37] leading-tight">
              Never double-book again.
            </h2>
            <p className="text-[15px] text-[#64746B] leading-relaxed">
              CampusSpace checks venue operating hours, maintenance blocks, and existing
              reservations before a request can be submitted or approved—surfacing open
              alternative slots immediately.
            </p>
          </div>
        </div>
      </section>

      {/* Section 05 — Equipment Failure and Maintenance (Vertical Timeline + Preview) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16 border-b border-[#E2E5DC]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-[12px] font-bold tracking-[0.14em] text-[#6B9080]">04</span>
              <h2 className="text-[30px] sm:text-[34px] font-bold text-[#183A37] mt-1 leading-tight">
                Keep every event running.
              </h2>
              <p className="mt-2 text-[15px] text-[#64746B] leading-relaxed">
                When a projector, microphone, sound system, or electrical circuit fails,
                structured ticket routing keeps organizers informed and protects upcoming events.
              </p>
            </div>

            {/* Vertical Architectural Timeline */}
            <div className="relative pl-6 border-l border-[#6B9080]/50 space-y-5">
              {MAINTENANCE_STEPS.map((m) => (
                <div key={m.stage} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1 w-2.5 h-2.5 rounded-full bg-[#183A37] ring-4 ring-[#F8F5EF]"
                  />
                  <h3 className="text-[15px] font-bold text-[#183A37]">{m.stage}</h3>
                  <p className="text-[13.5px] text-[#64746B] mt-0.5">{m.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="overflow-hidden rounded-[12px] border border-[#E2E5DC] bg-[#FFFEFB]">
              <img
                src="/campus/venues/auditorium.webp"
                alt="Central Auditorium AV and stage systems"
                className="w-full aspect-video object-cover"
              />
              <div className="p-5 space-y-3 border-t border-[#E2E5DC]">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#315C50]">
                    Active Maintenance Queue · Demonstration Data
                  </span>
                  <Wrench className="w-4 h-4 text-[#EA580C]" />
                </div>
                <div className="divide-y divide-[#E2E5DC]">
                  {maintenanceTickets.slice(0, 2).map((t) => (
                    <div key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                      <div>
                        <p className="font-bold text-[#183A37]">{t.issueTitle}</p>
                        <p className="text-[#64746B]">
                          {t.venueName} · {t.equipmentName}
                        </p>
                      </div>
                      <span className="text-[11.5px] font-semibold text-[#EA580C] shrink-0">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 06 — Campus Analytics (Wide Editorial Composition) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[12px] font-bold tracking-[0.14em] text-[#6B9080]">05</span>
            <h2 className="text-[30px] sm:text-[34px] font-bold text-[#183A37] mt-1 leading-tight">
              Understand how your campus works.
            </h2>
          </div>
          <p className="text-[13px] text-[#64746B] inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#315C50]" />
            Derived from active demonstration records
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <h3 className="text-[15px] font-bold text-[#183A37] mb-3">
              Venue Utilization (Bookings per Space)
            </h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={venueUtilizationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DC" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64746B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64746B' }} />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#183A37" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <h3 className="text-[15px] font-bold text-[#183A37] mb-3">
              Department-Wise Bookings
            </h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptBookingsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DC" />
                  <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#64746B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64746B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#315C50" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-3 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
            <h3 className="text-[15px] font-bold text-[#183A37] mb-3">
              Peak Booking Hours
            </h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHoursData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DC" />
                  <XAxis dataKey="window" tick={{ fontSize: 11, fill: '#64746B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64746B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6B9080" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Section 07 — Final CTA */}
      <section className="bg-[#183A37] text-[#F8F5EF] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-[28px] sm:text-[34px] font-bold text-white">
              Your campus. Better connected.
            </h2>
            <p className="text-[15px] text-[#F8F5EF]/80 mt-1">
              Explore live venue availability or sign in to your institutional portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/venues">
              <Button
                variant="secondary"
                size="lg"
                className="bg-[#D8C3A5] text-[#183A37] border-transparent hover:bg-white"
              >
                Explore Venues
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="secondary"
                size="lg"
                className="bg-transparent text-white border-white/30 hover:bg-[#315C50]"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
