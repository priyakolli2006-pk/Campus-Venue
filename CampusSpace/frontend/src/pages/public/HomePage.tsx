import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { useCampusData } from '@/context/CampusDataContext';
import { useAuth } from '@/context/AuthContext';
import { shouldUseFirebase } from '@/services/firebase';
import { campusApi, extractCallableError } from '@/services/campusApi';
import { VenueCard } from '@/components/shared/VenueCard';
import { MotionReveal } from '@/components/common/MotionReveal';
import { Button } from '@/components/ui/Button';
import { computeVenueAvailability, formatReadableDate, toIsoDateLocal } from '@/utils/availability';
import type { VenueCategory } from '@/types';

const HERO_FEATURES = [
  { icon: <Clock className="w-4 h-4 text-[#315C50]" />, label: 'Real-Time Availability' },
  { icon: <ShieldCheck className="w-4 h-4 text-[#315C50]" />, label: 'No Double Booking' },
  { icon: <Zap className="w-4 h-4 text-[#315C50]" />, label: 'Quick & Easy Booking' },
  { icon: <Users className="w-4 h-4 text-[#315C50]" />, label: 'For Students & Staff' },
];

const CATEGORIES: ('All' | VenueCategory)[] = [
  'All',
  'Seminar Hall',
  'Auditorium',
  'Conference Room',
  'Meeting Room',
  'Laboratory',
  'Sports Facility',
];

const PLATFORM_FEATURES = [
  {
    num: '01',
    title: 'Real-Time Availability & Conflict Prevention',
    description:
      'Live time-slot calculation across venue operating hours, approved reservations, and maintenance blocks prevents overlapping bookings.',
  },
  {
    num: '02',
    title: 'Role-Based Booking Approvals',
    description:
      'Structured Student, Faculty, Admin, and Super Admin workflows keep departmental coordination transparent from request to confirmation.',
  },
  {
    num: '03',
    title: 'Equipment & Maintenance Tracking',
    description:
      'Report projector, audio, or electrical faults directly during events and block affected venues automatically until resolved.',
  },
  {
    num: '04',
    title: 'Utilization & Schedule Governance',
    description:
      'Track venue usage, peak booking hours, and department requests from centralized administrative dashboards.',
  },
];

export const HomePage: React.FC = () => {
  const location = useLocation();
  const { venues, bookings } = useCampusData();
  const { currentUser } = useAuth();
  const todayIso = toIsoDateLocal(new Date());

  // Venues section filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | VenueCategory>('All');
  const [selectedDate, setSelectedDate] = useState(todayIso);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);

  // Smooth scroll when navigated to /#section
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${id}`);
    }
  };

  const filteredVenues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return venues
      .map((venue) => ({
        venue,
        availability: computeVenueAvailability(venue, bookings, selectedDate),
      }))
      .filter(({ venue }) => {
        const matchQ =
          !q ||
          venue.name.toLowerCase().includes(q) ||
          venue.code.toLowerCase().includes(q) ||
          venue.building.toLowerCase().includes(q) ||
          venue.equipment.some((e) => e.toLowerCase().includes(q));
        const matchCat = category === 'All' || venue.category === category;
        return matchQ && matchCat;
      });
  }, [venues, bookings, selectedDate, search, category]);

  const bookPath = currentUser
    ? currentUser.role === 'student' || currentUser.role === 'faculty'
      ? `/${currentUser.role}/book`
      : `/${currentUser.role}/venues`
    : '/login';

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactSubmitting) return;
    if (
      !contactName.trim() ||
      !contactEmail.trim() ||
      !contactSubject.trim() ||
      !contactMessage.trim()
    ) {
      setContactError('Please complete all required fields.');
      return;
    }
    setContactError('');
    if (shouldUseFirebase()) {
      setContactSubmitting(true);
      try {
        await campusApi.submitContactInquiry({
          name: contactName.trim(),
          email: contactEmail.trim(),
          subject: contactSubject.trim(),
          message: contactMessage.trim(),
        });
        setContactSubmitted(true);
      } catch (err) {
        setContactError(extractCallableError(err));
      } finally {
        setContactSubmitting(false);
      }
      return;
    }
    setContactSubmitted(true);
  };

  return (
    <div className="bg-[#F8F5EF] text-[#183A37]">
      {/* 1. HOME — Hero Section + Horizontal Feature Strip */}
      <section id="home" className="scroll-mt-16 bg-[#FFFFFF] border-b border-[#E2E5DC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-stretch lg:h-[340px]">
            {/* Left Side (45%) */}
            <div className="lg:w-[45%] py-8 lg:py-0 lg:pr-8 flex flex-col justify-center">
              <h1 className="cs-hero-heading text-[32px] sm:text-[38px] lg:text-[40px] font-bold text-[#183A37] leading-[1.12] tracking-[-0.02em]">
                Smart Campus
                <br />
                Venue Booking System
              </h1>
              <p className="cs-hero-subtitle mt-2.5 text-[15px] font-semibold text-[#315C50]">
                Find. Book. Manage.
              </p>
              <p className="cs-hero-desc mt-1.5 text-[14.5px] text-[#64746B]">
                Reserve campus venues with ease.
              </p>
              <div className="cs-hero-cta mt-5">
                <a
                  href="#venues"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('venues');
                  }}
                  className="group inline-flex items-center gap-2 h-10 px-5 rounded-[6px] bg-[#183A37] hover:bg-[#315C50] text-[#FFFFFF] text-[14px] font-semibold transition-colors"
                >
                  <span>Explore Venues</span>
                  <ArrowRight className="w-4 h-4 cs-arrow-shift" />
                </a>
              </div>
            </div>

            {/* Right Side (55%) */}
            <div className="cs-hero-mask lg:w-[55%] h-[220px] sm:h-[270px] lg:h-full overflow-hidden rounded-tl-[88px] lg:rounded-tl-[140px]">
              <img
                src="/images/campus-hero.jpg"
                alt="University campus architecture"
                className="cs-hero-img-settle w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Horizontal Feature Strip */}
        <div className="border-t border-[#E2E5DC]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E2E5DC]">
              {HERO_FEATURES.map((item, idx) => (
                <MotionReveal
                  key={item.label}
                  variant="fade-up"
                  delayMs={idx * 75}
                  className="py-3.5 px-3 flex items-center justify-center gap-2.5 text-[13.5px] font-medium text-[#183A37]"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. VENUES — Campus Venue Listing */}
      <section id="venues" className="scroll-mt-16 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12 border-b border-[#E2E5DC]">
        <MotionReveal variant="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[26px] sm:text-[28px] font-bold text-[#183A37]">
              Available Venues
            </h2>
            <p className="text-[13.5px] text-[#64746B] mt-1">
              Showing {filteredVenues.length} of {venues.length} campus spaces for{' '}
              <strong className="text-[#183A37]">{formatReadableDate(selectedDate)}</strong> (Demonstration data)
            </p>
          </div>

          <Link
            to={bookPath}
            className="group inline-flex items-center gap-2 h-10 px-4 rounded-[6px] bg-[#183A37] hover:bg-[#315C50] text-[#FFFFFF] text-[13.5px] font-semibold transition-colors self-start md:self-auto"
          >
            <CalendarDays className="w-4 h-4 text-[#D8C3A5]" />
            <span>Book Your Space Today</span>
            <ArrowRight className="w-4 h-4 cs-arrow-shift" />
          </Link>
        </MotionReveal>

        {/* Compact Filter Bar */}
        <MotionReveal variant="fade" delayMs={60}>
          <div className="bg-[#FFFFFF] border border-[#E2E5DC] rounded-[8px] p-3 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64746B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search venue, block, or equipment"
                aria-label="Search venues"
                className="w-full h-10 pl-9 pr-3 rounded-[6px] bg-[#F8F5EF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
              />
            </div>

            <div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'All' | VenueCategory)}
                aria-label="Filter by category"
                className="w-full h-10 px-3 rounded-[6px] bg-[#F8F5EF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Calendar className="w-4 h-4 text-[#315C50] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                min={todayIso}
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                aria-label="Select date"
                className="w-full h-10 pl-9 pr-3 rounded-[6px] bg-[#F8F5EF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
              />
            </div>
          </div>
        </MotionReveal>

        {/* Venue Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredVenues.map(({ venue, availability }, idx) => (
            <MotionReveal
              key={venue.id}
              variant="fade-up"
              delayMs={Math.min(idx, 5) * 60}
              className="h-full"
            >
              <VenueCard
                venue={venue}
                availability={availability}
                selectedDate={selectedDate}
                detailsPath={`/venues/${venue.id}`}
                bookPath={bookPath}
                bookLabel={currentUser ? 'Book Venue' : 'Login to Book'}
              />
            </MotionReveal>
          ))}
        </div>

        <p className="mt-5 text-[12px] text-[#64746B]">
          Facility photographs are demonstration reference images until verified college imagery is uploaded.
        </p>
      </section>

      {/* 3. FEATURES — Platform Functionality */}
      <section id="features" className="scroll-mt-16 bg-[#FFFFFF] border-b border-[#E2E5DC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12">
          <MotionReveal variant="fade-up" className="max-w-2xl mb-8">
            <h2 className="text-[26px] sm:text-[28px] font-bold text-[#183A37]">
              Platform Features
            </h2>
            <p className="text-[14.5px] text-[#64746B] mt-1.5">
              Built to manage campus spaces before, during, and after every event.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 border-t border-[#E2E5DC] pt-8">
            {PLATFORM_FEATURES.map((feat, idx) => (
              <MotionReveal
                key={feat.num}
                variant={idx % 2 === 0 ? 'slide-right' : 'slide-left'}
                delayMs={idx * 65}
              >
                <div className="flex items-start gap-4">
                  <span className="text-[13px] font-bold text-[#315C50] bg-[#E8EDE4] px-2.5 py-1 rounded-[4px] shrink-0">
                    {feat.num}
                  </span>
                  <div>
                    <h3 className="text-[16px] font-bold text-[#183A37]">{feat.title}</h3>
                    <p className="text-[13.5px] text-[#64746B] leading-relaxed mt-1">
                      {feat.description}
                    </p>
                  </div>
                </div>
              </MotionReveal>
            ))}
          </div>

          <MotionReveal
            variant="fade"
            delayMs={180}
            className="mt-8 pt-6 border-t border-[#E2E5DC] flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2 text-[13.5px] text-[#315C50] font-medium">
              <Wrench className="w-4 h-4" />
              <span>Integrated Smart Instant Recovery for live event equipment issues</span>
            </div>
            <Link
              to={bookPath}
              className="group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#183A37] hover:text-[#315C50]"
            >
              <span>{currentUser ? 'Go to Portal' : 'Sign in to book'}</span>
              <ArrowRight className="w-4 h-4 cs-arrow-shift" />
            </Link>
          </MotionReveal>
        </div>
      </section>

      {/* 4. ABOUT US — CampusSpace Information */}
      <section id="about" className="scroll-mt-16 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12 border-b border-[#E2E5DC]">
        <MotionReveal variant="fade-up" className="max-w-3xl mb-8">
          <h2 className="text-[26px] sm:text-[28px] font-bold text-[#183A37]">
            About CampusSpace
          </h2>
          <p className="text-[14.5px] text-[#64746B] mt-1.5">
            Centralized campus venue availability, scheduling, and facility governance.
          </p>
        </MotionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MotionReveal variant="scale-subtle" delayMs={0}>
            <div className="h-full bg-[#FFFFFF] border border-[#E2E5DC] rounded-[8px] p-6 space-y-2.5">
              <h3 className="text-[17px] font-bold text-[#183A37]">Problem Statement</h3>
              <p className="text-[14px] text-[#64746B] leading-relaxed">
                Educational institutions manage seminar halls, auditoriums, laboratories, and sports
                facilities across multiple departments. Reliance on manual registers, phone calls, and
                spreadsheets causes double bookings, delayed approvals, and poor visibility into
                equipment readiness.
              </p>
            </div>
          </MotionReveal>

          <MotionReveal variant="scale-subtle" delayMs={90}>
            <div className="h-full bg-[#FFFFFF] border border-[#E2E5DC] rounded-[8px] p-6 space-y-2.5">
              <h3 className="text-[17px] font-bold text-[#183A37]">Mission &amp; Vision</h3>
              <p className="text-[14px] text-[#64746B] leading-relaxed">
                <strong className="text-[#183A37]">Mission:</strong> Provide a transparent,
                conflict-free venue booking and maintenance coordination platform for students,
                faculty, and administrators.
              </p>
              <p className="text-[14px] text-[#64746B] leading-relaxed">
                <strong className="text-[#183A37]">Vision:</strong> Maximize campus infrastructure
                utilization while ensuring every academic and student event runs smoothly.
              </p>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 5. CONTACT — Contact Information & Inquiry Form */}
      <section id="contact" className="scroll-mt-16 bg-[#FFFFFF] border-b border-[#E2E5DC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12">
          <MotionReveal variant="fade-up" className="mb-8">
            <h2 className="text-[26px] sm:text-[28px] font-bold text-[#183A37]">
              Contact &amp; Support
            </h2>
            <p className="text-[14.5px] text-[#64746B] mt-1.5">
              Reach the Campus Facilities Desk for scheduling policies or facility assistance.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <MotionReveal variant="slide-right" className="lg:col-span-5">
              <div className="bg-[#F8F5EF] border border-[#E2E5DC] rounded-[8px] p-6 space-y-4">
                <h3 className="text-[16px] font-bold text-[#183A37]">Central Venue Office</h3>
                <p className="flex items-start gap-3 text-[13.5px] text-[#64746B]">
                  <MapPin className="w-4 h-4 text-[#315C50] mt-0.5 shrink-0" />
                  <span>Administration Wing, Ground Floor, Room 104</span>
                </p>
                <p className="flex items-center gap-3 text-[13.5px] text-[#64746B]">
                  <Mail className="w-4 h-4 text-[#315C50] shrink-0" />
                  <span>venues@campusspace.edu</span>
                </p>
                <p className="flex items-center gap-3 text-[13.5px] text-[#64746B]">
                  <Phone className="w-4 h-4 text-[#315C50] shrink-0" />
                  <span>+91 (080) 2410-8800 · Mon–Sat, 08:30–18:00</span>
                </p>
              </div>
            </MotionReveal>

            <MotionReveal variant="slide-left" delayMs={80} className="lg:col-span-7">
              {contactSubmitted ? (
                <div className="border border-[#16A34A]/30 bg-[#DCFCE7] rounded-[8px] p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-[16px] font-bold text-[#183A37]">
                        Simulated Inquiry Submitted
                      </h3>
                      <p className="text-[13.5px] text-[#183A37]/80 mt-1">
                        Thank you, {contactName}. Your message regarding &ldquo;{contactSubject}&rdquo;
                        has been recorded in this frontend demonstration.
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-4"
                        onClick={() => {
                          setContactSubmitted(false);
                          setContactName('');
                          setContactEmail('');
                          setContactSubject('');
                          setContactMessage('');
                        }}
                      >
                        Send Another Message
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleContactSubmit}
                  className="bg-[#F8F5EF] border border-[#E2E5DC] rounded-[8px] p-6 space-y-4"
                >
                  {contactError && (
                    <p className="text-[13px] text-[#DC2626] font-medium">{contactError}</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full h-10 px-3 rounded-[6px] bg-[#FFFFFF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@institution.edu"
                        className="w-full h-10 px-3 rounded-[6px] bg-[#FFFFFF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      placeholder="Booking inquiry or facility support"
                      className="w-full h-10 px-3 rounded-[6px] bg-[#FFFFFF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#183A37] mb-1">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Describe your venue or scheduling question..."
                      className="w-full p-3 rounded-[6px] bg-[#FFFFFF] border border-[#E2E5DC] text-[13.5px] text-[#183A37]"
                      required
                    />
                  </div>

                  <Button type="submit" variant="primary" size="md" disabled={contactSubmitting}>
                    {contactSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>
              )}
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* Bottom Strip */}
      <section className="bg-[#D8C3A5]/45 py-3.5 px-4 text-center">
        <p className="text-[13.5px] font-semibold tracking-wide text-[#183A37]">
          Smart Booking. A Smarter Campus.
        </p>
      </section>
    </div>
  );
};
