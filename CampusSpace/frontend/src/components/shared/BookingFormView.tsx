import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { Button } from '@/components/ui/Button';
import { VenueImage } from '@/components/shared/VenueImage';

interface BookingFormViewProps {
  successRedirectPath: string;
}

const EVENT_TYPES = [
  'Technical Workshop',
  'Seminar / Conclave',
  'Departmental Meeting',
  'Student Club Event',
  'Hackathon',
  'Sports Event',
  'Academic Review',
];

export const BookingFormView: React.FC<BookingFormViewProps> = ({
  successRedirectPath,
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { venues, departments, hasTimeConflict, submitBookingRequestAsync } = useCampusData();

  const initialVenue =
    searchParams.get('venueId') ||
    venues.find((v) => v.status !== 'Maintenance')?.id ||
    venues[0]?.id ||
    '';

  const [venueId, setVenueId] = useState(initialVenue);
  const [eventName, setEventName] = useState('');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [department, setDepartment] = useState(
    currentUser?.department || departments[0]?.name || ''
  );
  const [date, setDate] = useState(() => {
    const paramDate = searchParams.get('date');
    if (paramDate) return paramDate;
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState(searchParams.get('start') || '10:00');
  const [endTime, setEndTime] = useState(searchParams.get('end') || '12:00');
  const [expectedParticipants, setExpectedParticipants] = useState<number>(50);
  const [purpose, setPurpose] = useState('');
  const [requiredEquipment, setRequiredEquipment] = useState<string[]>([]);
  const [facultyCoordinator, setFacultyCoordinator] = useState('Dr. Priya Iyer');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [error, setError] = useState('');
  const [successId, setSuccessId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedVenue = useMemo(
    () => venues.find((v) => v.id === venueId),
    [venues, venueId]
  );

  const liveConflict = useMemo(() => {
    if (!venueId || !date || !startTime || !endTime || startTime >= endTime) return undefined;
    return hasTimeConflict(venueId, date, startTime, endTime);
  }, [venueId, date, startTime, endTime, hasTimeConflict]);

  const capacityExceeded =
    selectedVenue !== undefined && expectedParticipants > selectedVenue.capacity;
  const venueUnderMaintenance = selectedVenue?.status === 'Maintenance';

  const toggleEquipment = (item: string) => {
    setRequiredEquipment((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!currentUser) return;
    if (currentUser.role === 'student') {
      setError('Student accounts are view-only and cannot create bookings.');
      return;
    }
    if (!eventName.trim() || !purpose.trim()) {
      setError('Event Name and Purpose of Booking are required.');
      return;
    }

    setSubmitting(true);
    const res = await submitBookingRequestAsync({
      venueId,
      eventName: eventName.trim(),
      eventType,
      department,
      date,
      startTime,
      endTime,
      expectedParticipants,
      purpose: purpose.trim(),
      requiredEquipment,
      facultyCoordinator: undefined,
      additionalRequirements: additionalRequirements.trim() || undefined,
      requesterId: currentUser.id,
      requesterName: currentUser.fullName,
      requesterRole: 'faculty',
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not submit booking request.');
      return;
    }
    setSuccessId(res.booking?.id || 'Submitted');
  };

  if (successId) {
    return (
      <div className="bg-[#FFFEFB] border border-[#16A34A]/30 rounded-[12px] p-8 max-w-2xl">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-[20px] font-bold text-[#183A37]">
              Booking Request Submitted ({successId})
            </h2>
            <p className="text-[14px] text-[#64746B] mt-1">
              Your request for <strong>{selectedVenue?.name}</strong> on {date} ({startTime}–
              {endTime}) has entered the approval workflow.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="primary" size="md" onClick={() => navigate(successRedirectPath)}>
                View My Bookings
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSuccessId('');
                  setEventName('');
                  setPurpose('');
                }}
              >
                Submit Another Request
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">New Venue Booking Request</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Complete all event details. Capacity, maintenance status, and overlapping time slots
          are validated automatically.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-5"
      >
        {selectedVenue && (
          <div className="bg-[#F8F5EF] border border-[#E2E5DC] rounded-[10px] p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-4 rounded-[8px] overflow-hidden">
              <VenueImage
                src={selectedVenue.imageUrl}
                alt={`${selectedVenue.name} — ${selectedVenue.category}`}
                venueName={selectedVenue.name}
                category={selectedVenue.category}
              />
            </div>
            <div className="sm:col-span-8">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#315C50]">
                Selected Venue Preview · {selectedVenue.category}
              </p>
              <h2 className="text-[17px] font-bold text-[#183A37]">{selectedVenue.name}</h2>
              <p className="text-[13px] text-[#64746B] mt-0.5">
                {selectedVenue.building} · {selectedVenue.floor} · Max Capacity: {selectedVenue.capacity} Seats
              </p>
            </div>
          </div>
        )}
        {(error || venueUnderMaintenance || capacityExceeded || liveConflict) && (
          <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13.5px] space-y-1">
            {error && (
              <p className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </p>
            )}
            {venueUnderMaintenance && (
              <p className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {selectedVenue?.name} is currently blocked for maintenance.
              </p>
            )}
            {capacityExceeded && (
              <p className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Expected participants ({expectedParticipants}) exceed {selectedVenue?.name} max
                capacity ({selectedVenue?.capacity}).
              </p>
            )}
            {liveConflict && (
              <p className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Overlap detected with approved event &ldquo;{liveConflict.eventName}&rdquo; (
                {liveConflict.startTime}–{liveConflict.endTime}).
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Venue Name *</label>
            <select
              value={venueId}
              onChange={(e) => {
                setVenueId(e.target.value);
                setRequiredEquipment([]);
              }}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
              required
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.capacity} Seats ({v.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Event Name *</label>
            <input
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
              placeholder="e.g., Cloud Systems Symposium"
              required
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Event Type *</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Department *</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Event Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">Start Time *</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                required
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#183A37] mb-1">End Time *</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
              Expected Participants *
            </label>
            <input
              type="number"
              min={1}
              value={expectedParticipants}
              onChange={(e) => setExpectedParticipants(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
              required
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
              Faculty Coordinator (if applicable)
            </label>
            <input
              type="text"
              value={facultyCoordinator}
              onChange={(e) => setFacultyCoordinator(e.target.value)}
              className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#183A37] mb-1.5">
            Required Equipment ({selectedVenue?.name})
          </label>
          <div className="flex flex-wrap gap-2.5">
            {(selectedVenue?.equipment || []).map((item) => {
              const checked = requiredEquipment.includes(item);
              return (
                <label
                  key={item}
                  className={[
                    'inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] border text-[13px] cursor-pointer',
                    checked
                      ? 'border-[#183A37] bg-[#E8EDE4] text-[#183A37] font-semibold'
                      : 'border-[#E2E5DC] bg-[#FFFEFB] text-[#183A37]',
                  ].join(' ')}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleEquipment(item)}
                    className="accent-[#183A37]"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
            Purpose of Booking *
          </label>
          <textarea
            rows={3}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full p-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            placeholder="Outline the academic or institutional objective of this event..."
            required
          />
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
            Additional Requirements
          </label>
          <input
            type="text"
            value={additionalRequirements}
            onChange={(e) => setAdditionalRequirements(e.target.value)}
            className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            placeholder="Seating arrangement, recording setup, or special access notes"
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting || venueUnderMaintenance || capacityExceeded || Boolean(liveConflict)}
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </div>
  );
};
