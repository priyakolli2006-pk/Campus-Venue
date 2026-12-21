import React, { useState } from 'react';
import { CheckCircle2, MapPin, Search, Users } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import {
  CAMPUSBOOK_BOOKINGS,
  CAMPUSBOOK_NOTIFICATIONS,
  CAMPUSBOOK_VENUES,
  type CampusBookBooking,
  type CampusBookVenue,
} from '@/data/campusBookData';
import { Modal } from '@/components/common/Modal';

export const CampusBookVenuesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'All' | 'Available' | 'Booked'>('All');
  const [selected, setSelected] = useState<CampusBookVenue | null>(null);

  const filtered = CAMPUSBOOK_VENUES.filter((v) => {
    const matchQ =
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.building.toLowerCase().includes(search.toLowerCase());
    const matchS = status === 'All' || v.status === status;
    return matchQ && matchS;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#26332F]">Explore Campus Venues</h1>
        <p className="text-[14px] text-[#75817B] mt-1">
          Browse auditoriums, seminar halls, conference rooms, and computing labs.
        </p>
      </div>

      <div className="bg-white rounded-[14px] p-4 shadow-[0_4px_18px_rgba(24,58,55,0.05)] flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#75817B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by venue or building..."
            className="w-full h-10 pl-10 pr-4 rounded-[10px] bg-[#F8F5EF] text-[14px] text-[#26332F]"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'All' | 'Available' | 'Booked')}
          className="h-10 px-4 rounded-[10px] bg-[#F8F5EF] text-[14px] text-[#26332F]"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Booked">Booked</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((venue) => (
          <div
            key={venue.id}
            className="group bg-white rounded-[14px] overflow-hidden shadow-[0_4px_18px_rgba(24,58,55,0.05)] flex flex-col justify-between"
          >
            <div>
              <div className="h-40 overflow-hidden relative bg-[#F8F5EF]">
                <img
                  src={venue.image}
                  alt={venue.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-[8px] text-[11.5px] font-semibold ${
                    venue.status === 'Available'
                      ? 'bg-[#3F8F68] text-white'
                      : 'bg-[#D8C3A5] text-[#26332F]'
                  }`}
                >
                  {venue.status}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <h2 className="text-[16px] font-bold text-[#26332F]">{venue.name}</h2>
                <p className="text-[12.5px] text-[#75817B] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#6B9080]" />
                  {venue.building}
                </p>
                <p className="text-[12.5px] text-[#75817B] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#6B9080]" />
                  Capacity {venue.capacity}
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => setSelected(venue)}
                className="w-full py-2.5 rounded-[10px] bg-[#183A37] hover:bg-[#315C50] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || ''}>
        {selected && (
          <div className="space-y-3 text-[14px] text-[#26332F]">
            <img src={selected.image} alt={selected.name} className="w-full h-44 object-cover rounded-[10px]" />
            <p className="text-[#75817B]">{selected.description}</p>
            <p><strong>Building:</strong> {selected.building}</p>
            <p><strong>Capacity:</strong> {selected.capacity} Participants</p>
            <p><strong>Equipment:</strong> {selected.equipment.join(', ')}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const CampusBookBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<CampusBookBooking[]>(CAMPUSBOOK_BOOKINGS);
  const [venueName, setVenueName] = useState(CAMPUSBOOK_VENUES[0].name);
  const [eventName, setEventName] = useState('');
  const [date, setDate] = useState('2026-12-29');
  const [time] = useState('10:00 – 12:00');
  const [submitted, setSubmitted] = useState(false);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventName.trim()) return;
    const created: CampusBookBooking = {
      id: `CB-${Math.floor(2100 + Math.random() * 800)}`,
      venueName,
      eventName: eventName.trim(),
      date,
      time,
      status: 'Pending',
    };
    setBookings((prev) => [created, ...prev]);
    setEventName('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#26332F]">My Bookings</h1>
        <p className="text-[14px] text-[#75817B] mt-1">
          Submit a new booking request or track approval statuses.
        </p>
      </div>

      <form
        onSubmit={handleBook}
        className="bg-white rounded-[14px] p-5 shadow-[0_4px_18px_rgba(24,58,55,0.05)] grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <select
          value={venueName}
          onChange={(e) => setVenueName(e.target.value)}
          className="h-10 px-3 rounded-[10px] bg-[#F8F5EF] text-[14px]"
        >
          {CAMPUSBOOK_VENUES.map((v) => (
            <option key={v.id} value={v.name}>{v.name}</option>
          ))}
        </select>
        <input
          type="text"
          value={eventName}
          onChange={(e) => setEventName(e.target.value)}
          placeholder="Event Name *"
          className="md:col-span-2 h-10 px-3 rounded-[10px] bg-[#F8F5EF] text-[14px]"
          required
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-10 px-3 rounded-[10px] bg-[#F8F5EF] text-[14px]"
        />
        <button
          type="submit"
          className="h-10 rounded-[10px] bg-[#183A37] hover:bg-[#315C50] text-white text-[14px] font-semibold cursor-pointer"
        >
          Submit Request
        </button>
      </form>

      {submitted && (
        <p className="p-3 rounded-[10px] bg-[#3F8F68]/15 text-[#3F8F68] text-[13.5px] font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Booking request submitted!
        </p>
      )}

      <div className="bg-white rounded-[14px] p-5 shadow-[0_4px_18px_rgba(24,58,55,0.05)] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#F8F5EF] text-[#75817B] text-[12px] uppercase">
              <th className="py-3 pr-4">Booking ID</th>
              <th className="py-3 pr-4">Venue Name</th>
              <th className="py-3 pr-4">Event Name</th>
              <th className="py-3 pr-4">Date</th>
              <th className="py-3 pr-4">Time</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F8F5EF]">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="py-3.5 pr-4 font-semibold text-[#183A37]">{b.id}</td>
                <td className="py-3.5 pr-4 font-medium">{b.venueName}</td>
                <td className="py-3.5 pr-4">{b.eventName}</td>
                <td className="py-3.5 pr-4 text-[#75817B]">{b.date}</td>
                <td className="py-3.5 pr-4 text-[#75817B]">{b.time}</td>
                <td className="py-3.5">
                  <span
                    className={`px-2.5 py-1 rounded-[8px] text-[12px] font-semibold ${
                      b.status === 'Approved'
                        ? 'bg-[#3F8F68]/12 text-[#3F8F68]'
                        : b.status === 'Pending'
                        ? 'bg-[#D6A34A]/15 text-[#B4822B]'
                        : 'bg-[#C75C5C]/12 text-[#C75C5C]'
                    }`}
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
  );
};

export const CampusBookCalendarPage: React.FC = () => {
  const events = [
    { id: '1', title: 'Main Auditorium: Research Colloquium', start: '2026-12-23T09:30:00', end: '2026-12-23T12:30:00', backgroundColor: '#183A37', borderColor: '#183A37' },
    { id: '2', title: 'Seminar Hall: Architecture Talk', start: '2026-12-24T14:00:00', end: '2026-12-24T16:00:00', backgroundColor: '#D6A34A', borderColor: '#D6A34A' },
    { id: '3', title: 'Computer Lab: Systems Workshop', start: '2026-12-26T10:00:00', end: '2026-12-26T13:00:00', backgroundColor: '#3F8F68', borderColor: '#3F8F68' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#26332F]">Campus Calendar</h1>
        <p className="text-[14px] text-[#75817B] mt-1">
          Scheduled university events and confirmed venue reservations.
        </p>
      </div>
      <div className="bg-white rounded-[14px] p-5 shadow-[0_4px_18px_rgba(24,58,55,0.05)]">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek' }}
          events={events}
          height="auto"
        />
      </div>
    </div>
  );
};

export const CampusBookNotificationsPage: React.FC = () => {
  const [items, setItems] = useState(CAMPUSBOOK_NOTIFICATIONS);

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-[24px] font-bold text-[#26332F]">Notifications</h1>
      <div className="space-y-3">
        {items.map((n) => (
          <div
            key={n.id}
            className="bg-white rounded-[14px] p-4 shadow-[0_4px_18px_rgba(24,58,55,0.05)] flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-[15px] font-bold text-[#26332F]">{n.title}</p>
              <p className="text-[13.5px] text-[#75817B] mt-0.5">{n.detail}</p>
              <p className="text-[12px] text-[#6B9080] mt-1">{n.time}</p>
            </div>
            {n.unread && (
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))
                }
                className="px-3 py-1.5 rounded-[8px] bg-[#F8F5EF] text-[#183A37] text-[12.5px] font-semibold cursor-pointer"
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const CampusBookProfilePage: React.FC = () => {
  const [name, setName] = useState('Aarav Sharma');
  const [dept, setDept] = useState('Computer Science & Engineering');
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-[24px] font-bold text-[#26332F]">My Profile</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        }}
        className="bg-white rounded-[14px] p-6 shadow-[0_4px_18px_rgba(24,58,55,0.05)] space-y-4"
      >
        <div>
          <label className="block text-[13px] font-semibold text-[#26332F] mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-10 px-3 rounded-[10px] bg-[#F8F5EF] text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#26332F] mb-1">Department</label>
          <input
            type="text"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="w-full h-10 px-3 rounded-[10px] bg-[#F8F5EF] text-[14px]"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-[10px] bg-[#183A37] hover:bg-[#315C50] text-white text-[14px] font-semibold cursor-pointer"
          >
            Save Profile
          </button>
          {saved && <span className="text-[13px] font-semibold text-[#3F8F68]">Saved</span>}
        </div>
      </form>
    </div>
  );
};

export const CampusBookSettingsPage: React.FC = () => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [calendarSync, setCalendarSync] = useState(true);

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-[24px] font-bold text-[#26332F]">Settings</h1>
      <div className="bg-white rounded-[14px] p-6 shadow-[0_4px_18px_rgba(24,58,55,0.05)] space-y-4">
        <label className="flex items-center justify-between p-3 rounded-[10px] bg-[#F8F5EF] cursor-pointer">
          <span className="text-[14px] font-medium text-[#26332F]">Email booking notifications</span>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(e) => setEmailAlerts(e.target.checked)}
            className="w-4 h-4 accent-[#183A37]"
          />
        </label>
        <label className="flex items-center justify-between p-3 rounded-[10px] bg-[#F8F5EF] cursor-pointer">
          <span className="text-[14px] font-medium text-[#26332F]">Sync confirmed events to calendar</span>
          <input
            type="checkbox"
            checked={calendarSync}
            onChange={(e) => setCalendarSync(e.target.checked)}
            className="w-4 h-4 accent-[#183A37]"
          />
        </label>
      </div>
    </div>
  );
};
