import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarClock,
  Clock,
  ClipboardList,
  MapPin,
  Users,
} from 'lucide-react';
import {
  CAMPUSBOOK_BOOKINGS,
  CAMPUSBOOK_UPCOMING_EVENTS,
  CAMPUSBOOK_VENUES,
  type CampusBookVenue,
} from '@/data/campusBookData';
import { Modal } from '@/components/common/Modal';

export const CampusBookDashboard: React.FC = () => {
  const [selectedVenue, setSelectedVenue] = useState<CampusBookVenue | null>(null);

  const stats = [
    { label: 'Total Venues', value: '24', icon: <Building2 className="w-5 h-5 text-[#183A37]" /> },
    { label: 'My Bookings', value: '12', icon: <ClipboardList className="w-5 h-5 text-[#315C50]" /> },
    { label: 'Pending Requests', value: '03', icon: <Clock className="w-5 h-5 text-[#D6A34A]" /> },
    { label: 'Upcoming Events', value: '05', icon: <CalendarCheck className="w-5 h-5 text-[#3F8F68]" /> },
  ];

  const statusBadge = (status: 'Approved' | 'Pending' | 'Rejected') => {
    if (status === 'Approved') return 'bg-[#3F8F68]/12 text-[#3F8F68]';
    if (status === 'Pending') return 'bg-[#D6A34A]/15 text-[#B4822B]';
    return 'bg-[#C75C5C]/12 text-[#C75C5C]';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* C. Welcome / Hero Section */}
      <section className="bg-white rounded-[16px] p-6 sm:p-8 shadow-[0_6px_24px_rgba(24,58,55,0.06)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-block px-3 py-1 rounded-[8px] bg-[#D8C3A5]/30 text-[#183A37] text-[12px] font-semibold tracking-wide uppercase">
            CampusBook Portal
          </span>
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#26332F] leading-tight">
            Manage Your Campus Spaces Effortlessly
          </h1>
          <p className="text-[15.5px] text-[#75817B] max-w-xl leading-relaxed">
            Discover, book and manage campus venues from one place.
          </p>
          <div className="pt-1">
            <Link
              to="/campusbook/venues"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-[#183A37] hover:bg-[#315C50] text-white text-[14.5px] font-semibold transition-colors shadow-xs"
            >
              <span>Explore Venues</span>
              <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[14px] shadow-[0_10px_28px_rgba(24,58,55,0.10)] aspect-[16/10] bg-[#F8F5EF]">
            <img
              src="/images/campus-hero.jpg"
              alt="University Campus Architecture"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* D. Statistics Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-[14px] p-5 shadow-[0_4px_18px_rgba(24,58,55,0.05)] hover:-translate-y-0.5 transition-transform duration-200 flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-[12.5px] font-medium text-[#75817B]">{s.label}</p>
              <p className="text-[28px] font-bold text-[#26332F] mt-1 leading-none">
                {s.value}
              </p>
            </div>
            <div className="w-11 h-11 rounded-[12px] bg-[#F8F5EF] flex items-center justify-center shrink-0">
              {s.icon}
            </div>
          </div>
        ))}
      </section>

      {/* E. Popular Venues Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-[#26332F]">Popular Venues</h2>
          <Link
            to="/campusbook/venues"
            className="text-[13.5px] font-semibold text-[#315C50] hover:underline"
          >
            View all venues &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {CAMPUSBOOK_VENUES.map((venue) => (
            <article
              key={venue.id}
              className="group bg-white rounded-[14px] overflow-hidden shadow-[0_4px_18px_rgba(24,58,55,0.05)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="h-40 overflow-hidden bg-[#F8F5EF] relative">
                  <img
                    src={venue.image}
                    alt={venue.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={[
                      'absolute top-3 right-3 px-2.5 py-1 rounded-[8px] text-[11.5px] font-semibold shadow-xs',
                      venue.status === 'Available'
                        ? 'bg-[#3F8F68] text-white'
                        : 'bg-[#D8C3A5] text-[#26332F]',
                    ].join(' ')}
                  >
                    {venue.status}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <h3 className="text-[16.5px] font-bold text-[#26332F]">{venue.name}</h3>
                  <p className="text-[13px] text-[#75817B] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#6B9080]" />
                    Capacity {venue.capacity}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => setSelectedVenue(venue)}
                  className="w-full py-2.5 rounded-[10px] bg-[#183A37] hover:bg-[#315C50] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* F. Recent Bookings Table + G. Upcoming Events Section */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Bookings Table */}
        <div className="xl:col-span-8 bg-white rounded-[14px] p-5 sm:p-6 shadow-[0_4px_18px_rgba(24,58,55,0.05)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-bold text-[#26332F]">Recent Bookings</h2>
            <Link
              to="/campusbook/bookings"
              className="text-[13px] font-semibold text-[#315C50] hover:underline"
            >
              Manage Bookings
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="border-b border-[#F8F5EF] text-[#75817B] text-[12px] uppercase tracking-wider">
                  <th className="py-3 pr-4">Booking ID</th>
                  <th className="py-3 pr-4">Venue Name</th>
                  <th className="py-3 pr-4">Event Name</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F5EF]">
                {CAMPUSBOOK_BOOKINGS.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F8F5EF]/50 transition-colors">
                    <td className="py-3.5 pr-4 font-semibold text-[#183A37]">{b.id}</td>
                    <td className="py-3.5 pr-4 font-medium text-[#26332F]">{b.venueName}</td>
                    <td className="py-3.5 pr-4 text-[#26332F]">{b.eventName}</td>
                    <td className="py-3.5 pr-4 text-[#75817B] whitespace-nowrap">{b.date}</td>
                    <td className="py-3.5 pr-4 text-[#75817B] whitespace-nowrap">{b.time}</td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-[8px] text-[12px] font-semibold ${statusBadge(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="xl:col-span-4 bg-white rounded-[14px] p-5 sm:p-6 shadow-[0_4px_18px_rgba(24,58,55,0.05)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-bold text-[#26332F]">Upcoming Events</h2>
            <CalendarClock className="w-4 h-4 text-[#6B9080]" />
          </div>

          <div className="space-y-3.5">
            {CAMPUSBOOK_UPCOMING_EVENTS.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 rounded-[12px] bg-[#F8F5EF] border border-[#D8C3A5]/35"
              >
                <p className="text-[14px] font-bold text-[#26332F]">{ev.eventName}</p>
                <p className="text-[12.5px] text-[#315C50] font-medium mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {ev.venueName}
                </p>
                <p className="text-[12px] text-[#75817B] mt-1">
                  {ev.date} · {ev.time}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Venue Details Modal */}
      <Modal
        open={Boolean(selectedVenue)}
        onClose={() => setSelectedVenue(null)}
        title={selectedVenue?.name || 'Venue Details'}
      >
        {selectedVenue && (
          <div className="space-y-4">
            <div className="h-48 rounded-[12px] overflow-hidden bg-[#F8F5EF]">
              <img
                src={selectedVenue.image}
                alt={selectedVenue.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-[#75817B]">
                {selectedVenue.building} · Capacity {selectedVenue.capacity}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-[8px] text-[12px] font-semibold ${
                  selectedVenue.status === 'Available'
                    ? 'bg-[#3F8F68]/15 text-[#3F8F68]'
                    : 'bg-[#D8C3A5]/45 text-[#26332F]'
                }`}
              >
                {selectedVenue.status}
              </span>
            </div>
            <p className="text-[14px] text-[#26332F] leading-relaxed">
              {selectedVenue.description}
            </p>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#75817B] mb-2">
                Included Equipment
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedVenue.equipment.map((eq) => (
                  <span
                    key={eq}
                    className="px-2.5 py-1 rounded-[8px] bg-[#F8F5EF] text-[12.5px] text-[#26332F]"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
            <Link
              to="/campusbook/bookings"
              onClick={() => setSelectedVenue(null)}
              className="block w-full text-center py-2.5 rounded-[10px] bg-[#183A37] hover:bg-[#315C50] text-white text-[14px] font-semibold transition-colors"
            >
              Request This Venue
            </Link>
          </div>
        )}
      </Modal>
    </motion.div>
  );
};
