import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useCampusData } from '@/context/CampusDataContext';
import { VenueStatusBadge } from '@/components/shared/StatusBadge';
import { VenueImage } from '@/components/shared/VenueImage';

export const HomePage: React.FC = () => {
  const { venues, bookings, departments } = useCampusData();
  const featuredVenues = venues.slice(0, 3);

  return (
    <div className="bg-[#F8F5EF]">
      {/* Architectural Warm Ivory Hero Section */}
      <section className="relative overflow-hidden bg-[#F8F5EF] border-b border-[#E2E5DC]">
        {/* Muted sage & champagne organic background shapes */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full bg-[#E8EDE4] opacity-80"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -bottom-20 right-[18%] w-[260px] h-[260px] rounded-full bg-[#D8C3A5]/35"
        />

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6"
          >
            <p className="inline-block px-3 py-1 rounded-[6px] bg-[#E8EDE4] text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-4">
              SMART CAMPUS VENUE MANAGEMENT
            </p>
            <h1 className="text-[36px] sm:text-[46px] font-extrabold text-[#183A37] leading-[1.1] mb-5">
              Smarter Spaces. Better Campus Experiences.
            </h1>
            <p className="text-[16px] sm:text-[17px] text-[#64746B] leading-relaxed mb-8 max-w-xl">
              Discover real-time venue availability, prevent double bookings, streamline
              multi-stage approvals, and coordinate equipment maintenance across every
              seminar hall, auditorium, lab, and sports facility.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <Link to="/venues">
                <Button variant="primary" size="lg">
                  <span>Explore Venues</span>
                  <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="secondary" size="lg">
                  Learn More
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Blended Architectural Campus Photography */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[28px] bg-[#D8C3A5]/30 -rotate-2"
              />
              <img
                src="/images/campus-hero.jpg"
                alt="Modern university campus architecture with green landscaping"
                className="relative w-full h-[320px] sm:h-[380px] object-cover rounded-[24px] shadow-[0_18px_40px_rgba(24,58,55,0.14)]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Demonstration Campus Infrastructure Statistics */}
      <section className="py-10 bg-[#183A37] text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#D8C3A5]">
              DEMONSTRATION INFRASTRUCTURE METRICS
            </p>
            <span className="text-[12px] text-white/75">
              Live values from the active frontend demo dataset
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-[28px] font-bold text-white">{venues.length}</p>
              <p className="text-[13px] text-white/80">Managed Campus Venues</p>
            </div>
            <div>
              <p className="text-[28px] font-bold text-[#D8C3A5]">{departments.length}</p>
              <p className="text-[13px] text-white/80">Connected Departments</p>
            </div>
            <div>
              <p className="text-[28px] font-bold text-white">{bookings.length}</p>
              <p className="text-[13px] text-white/80">Tracked Demo Bookings</p>
            </div>
            <div>
              <p className="text-[28px] font-bold text-[#D8C3A5]">4 Roles</p>
              <p className="text-[13px] text-white/80">Student · Faculty · Admin · Super Admin</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Venues */}
      <section className="py-16 bg-[#F8F5EF] border-b border-[#E2E5DC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-1">
                FEATURED FACILITIES
              </p>
              <h2 className="text-[28px] font-bold text-[#183A37]">
                Explore Campus Venues
              </h2>
            </div>
            <Link to="/venues" className="text-[14px] font-semibold text-[#183A37] hover:text-[#315C50]">
              View All Venues &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredVenues.map((v) => (
              <div
                key={v.id}
                className="group bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-hidden flex flex-col justify-between shadow-[0_2px_10px_rgba(24,58,55,0.04)]"
              >
                <div>
                  <div className="relative">
                    <VenueImage
                      src={v.imageUrl}
                      alt={`${v.name} — ${v.category} at ${v.building}`}
                      venueName={v.name}
                      category={v.category}
                    />
                    <div className="absolute top-3 right-3">
                      <VenueStatusBadge status={v.status} />
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B9080]">
                      {v.category}
                    </p>
                    <h3 className="text-[18px] font-bold text-[#183A37] mt-0.5 mb-3">{v.name}</h3>
                    <div className="space-y-1 text-[13.5px] text-[#64746B]">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#315C50]" />
                        {v.building} · {v.floor}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#315C50]" />
                        Capacity: {v.capacity} Seats
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <Link to={`/venues/${v.id}`}>
                    <Button variant="secondary" size="sm" fullWidth>
                      View Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How CampusSpace Works + Equipment Failure Reporting */}
      <section className="py-16 bg-[#FFFEFB] border-b border-[#E2E5DC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-[#F8F5EF] border border-[#E2E5DC] rounded-[12px] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[#315C50] text-[12px] font-bold uppercase tracking-wider mb-2">
              <CalendarCheck2 className="w-4 h-4" />
              <span>How CampusSpace Works</span>
            </div>
            <h2 className="text-[22px] font-bold text-[#183A37] mb-4">
              Structured Booking &amp; Approval Workflow
            </h2>
            <ol className="space-y-3 text-[14px] text-[#64746B]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                <span><strong className="text-[#183A37]">Discover &amp; Check:</strong> Filter venues by capacity, equipment, and live calendar availability.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                <span><strong className="text-[#183A37]">Validate &amp; Submit:</strong> Automatic conflict detection prevents overlapping bookings.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                <span><strong className="text-[#183A37]">Review &amp; Confirm:</strong> Faculty review (for students) and Admin approval update the master calendar.</span>
              </li>
            </ol>
          </div>

          <div className="bg-[#F8F5EF] border border-[#E2E5DC] rounded-[12px] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[#EA580C] text-[12px] font-bold uppercase tracking-wider mb-2">
              <Wrench className="w-4 h-4" />
              <span>Equipment Failure &amp; Maintenance</span>
            </div>
            <h2 className="text-[22px] font-bold text-[#183A37] mb-4">
              Rapid Issue Reporting &amp; Venue Protection
            </h2>
            <p className="text-[14px] text-[#64746B] leading-relaxed mb-4">
              Students and faculty can report projector, audio, HVAC, or electrical failures
              directly from their portal. Admins assign technicians, track progress from
              <em> Reported</em> to <em>Resolved</em>, and block affected venues to protect upcoming events.
            </p>
            <Link to="/features">
              <Button variant="secondary" size="sm">
                Explore Maintenance Workflow
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Role-Based Access Overview + Final CTA */}
      <section className="py-16 bg-[#F8F5EF]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-2">
              FOUR INDEPENDENT PORTALS
            </p>
            <h2 className="text-[28px] font-bold text-[#183A37]">
              Tailored Access for Every Campus Stakeholder
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            {[
              { title: 'Student', desc: 'Explore venues, submit requests, track approvals, and report issues.' },
              { title: 'Faculty', desc: 'Book departmental halls, review student requests, and manage events.' },
              { title: 'Admin', desc: 'Approve bookings, resolve conflicts, manage venues & maintenance.' },
              { title: 'Super Admin', desc: 'Govern policies, manage admins, audit logs, and analytics.' },
            ].map((item) => (
              <div key={item.title} className="border border-[#E2E5DC] rounded-[12px] p-5 bg-[#FFFEFB]">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="w-4 h-4 text-[#315C50]" />
                  <h3 className="text-[16px] font-bold text-[#183A37]">{item.title}</h3>
                </div>
                <p className="text-[13.5px] text-[#64746B]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#183A37] text-white rounded-[14px] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-[24px] font-bold text-white flex items-center gap-2.5">
                <Building2 className="w-6 h-6 text-[#D8C3A5]" />
                <span>Experience CampusSpace</span>
              </h2>
              <p className="text-[14.5px] text-white/80 mt-1">
                Sign in with any of the four demo roles to test end-to-end booking and maintenance workflows.
              </p>
            </div>
            <Link to="/login">
              <Button variant="secondary" size="lg" className="bg-[#D8C3A5] text-[#183A37] border-transparent hover:bg-white">
                Sign In to Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
