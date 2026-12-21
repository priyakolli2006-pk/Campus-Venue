export interface CampusBookVenue {
  id: string;
  name: string;
  capacity: number;
  status: 'Available' | 'Booked';
  building: string;
  equipment: string[];
  image: string;
  description: string;
}

export interface CampusBookBooking {
  id: string;
  venueName: string;
  eventName: string;
  date: string;
  time: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export interface CampusBookEvent {
  id: string;
  eventName: string;
  venueName: string;
  date: string;
  time: string;
  organizer: string;
}

export interface CampusBookNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

export const CAMPUSBOOK_VENUES: CampusBookVenue[] = [
  {
    id: 'cb-auditorium',
    name: 'Main Auditorium',
    capacity: 500,
    status: 'Available',
    building: 'Centennial Academic Block',
    equipment: ['Dual 4K Projectors', 'Acoustic Array Audio', 'Stage Lighting'],
    image: '/images/main-auditorium.jpg',
    description: 'Flagship tiered auditorium suited for convocations, symposia, and keynote lectures.',
  },
  {
    id: 'cb-seminar',
    name: 'Seminar Hall',
    capacity: 120,
    status: 'Available',
    building: 'East Humanities Wing',
    equipment: ['Laser Projector', 'Wireless Microphones', 'Lecture Capture'],
    image: '/images/seminar-hall.jpg',
    description: 'Daylit seminar hall with tiered seating and integrated presentation audio-visuals.',
  },
  {
    id: 'cb-conference',
    name: 'Conference Room',
    capacity: 40,
    status: 'Booked',
    building: 'Chancellor Administration Hall',
    equipment: ['75" 4K Display', 'Video Conferencing Bar', 'Glass Whiteboard'],
    image: '/images/conference-room.jpg',
    description: 'Executive boardroom designed for faculty councils, committees, and thesis defenses.',
  },
  {
    id: 'cb-lab',
    name: 'Computer Lab',
    capacity: 60,
    status: 'Available',
    building: 'School of Computing · Floor 2',
    equipment: ['60 Workstations', 'Dual Ceiling Projectors', 'Gigabit LAN'],
    image: '/images/computer-lab.jpg',
    description: 'High-density computing laboratory equipped for workshops and coding assessments.',
  },
];

export const CAMPUSBOOK_BOOKINGS: CampusBookBooking[] = [
  {
    id: 'CB-2041',
    venueName: 'Main Auditorium',
    eventName: 'Annual Research Colloquium',
    date: 'Dec 23, 2026',
    time: '09:30 – 12:30',
    status: 'Approved',
  },
  {
    id: 'CB-2042',
    venueName: 'Seminar Hall',
    eventName: 'Sustainable Architecture Talk',
    date: 'Dec 24, 2026',
    time: '14:00 – 16:00',
    status: 'Pending',
  },
  {
    id: 'CB-2043',
    venueName: 'Computer Lab',
    eventName: 'Applied Systems Workshop',
    date: 'Dec 26, 2026',
    time: '10:00 – 13:00',
    status: 'Approved',
  },
  {
    id: 'CB-2044',
    venueName: 'Conference Room',
    eventName: 'Student Council Review',
    date: 'Dec 27, 2026',
    time: '11:00 – 12:30',
    status: 'Rejected',
  },
];

export const CAMPUSBOOK_UPCOMING_EVENTS: CampusBookEvent[] = [
  {
    id: 'EV-1',
    eventName: 'Annual Research Colloquium',
    venueName: 'Main Auditorium',
    date: 'Dec 23, 2026',
    time: '09:30 AM',
    organizer: 'Office of Academic Affairs',
  },
  {
    id: 'EV-2',
    eventName: 'Applied Systems Workshop',
    venueName: 'Computer Lab',
    date: 'Dec 26, 2026',
    time: '10:00 AM',
    organizer: 'Dept. of Computer Science',
  },
  {
    id: 'EV-3',
    eventName: 'Winter Literature Seminar',
    venueName: 'Seminar Hall',
    date: 'Dec 28, 2026',
    time: '02:00 PM',
    organizer: 'Humanities Society',
  },
  {
    id: 'EV-4',
    eventName: 'Faculty Senate Briefing',
    venueName: 'Conference Room',
    date: 'Dec 30, 2026',
    time: '11:00 AM',
    organizer: 'University Registrar',
  },
];

export const CAMPUSBOOK_NOTIFICATIONS: CampusBookNotification[] = [
  {
    id: 'CBN-1',
    title: 'Booking Approved',
    detail: 'Main Auditorium confirmed for Annual Research Colloquium (CB-2041).',
    time: '1 hour ago',
    unread: true,
  },
  {
    id: 'CBN-2',
    title: 'Request Under Review',
    detail: 'Seminar Hall booking CB-2042 is awaiting coordinator confirmation.',
    time: '3 hours ago',
    unread: true,
  },
  {
    id: 'CBN-3',
    title: 'Schedule Reminder',
    detail: 'Computer Lab workshop begins Dec 26 at 10:00 AM.',
    time: 'Yesterday',
    unread: false,
  },
];
