# CampusSpace — Smart Campus Venue Availability & Booking Management System

CampusSpace is a centralized campus venue availability, scheduling, approval, equipment tracking, and facility governance platform for educational institutions.

## Current Phase
**Phase 1: Complete Frontend Development** (React, TypeScript, Vite, Tailwind CSS, React Router DOM, Framer Motion, Recharts, FullCalendar, Lucide React).

The `backend/` folder is reserved for future Node.js + Express + database implementation.

---

## Installation & Startup Commands

```bash
cd CampusSpace/frontend
npm install
npm run dev
```

Build for production & run TypeScript checks:
```bash
cd CampusSpace/frontend
npm run typecheck
npm run build
```

---

## Demo Login Credentials

All role login forms are pre-filled with demo credentials for testing:

| Role | Route | Identifier | Password |
|---|---|---|---|
| **Student** | `/login/student` | `STU-2026-0412` | `demo1234` |
| **Faculty** | `/login/faculty` | `FAC-CSE-108` | `demo1234` |
| **Admin** | `/login/admin` | `EMP-ADM-301` | `demo1234` |
| **Super Admin** | `/login/superadmin` | `SADM-001` | `demo1234` |

> **Security Note:** Demo authentication is simulated in the browser for Phase 1. Real passwords are never stored in `localStorage`. Production authentication and role-based authorization will be enforced server-side.

---

## Project Structure

```text
CampusSpace/
├── frontend/
│   ├── public/images/
│   └── src/
│       ├── components/   # common/, layout/, shared/, home/, auth/, ui/
│       ├── context/      # AuthContext, CampusDataContext
│       ├── layouts/      # PublicLayout, DashboardLayout
│       ├── pages/        # public/, auth/, student/, faculty/, admin/, superadmin/
│       ├── services/     # apiContract.ts, mockData.ts
│       ├── styles/       # tokens.css, global.css
│       ├── types/        # TypeScript domain models
│       ├── App.tsx
│       └── main.tsx
├── backend/              # Reserved for Phase 2+ Node/Express API
└── README.md
```

---

## Implemented Pages & Workflows

- **Public Website**: Home (`/`), Venues (`/venues`), Venue Details (`/venues/:id`), Features (`/features`), About Us (`/about`), Contact (`/contact`).
- **Authentication**: Role selection (`/login`), `/login/student`, `/login/faculty`, `/login/admin`, `/login/superadmin`, `/forgot-password`, `/unauthorized`, 404.
- **Student Portal (`/student/*`)**: Dashboard, Explore Venues, Availability (FullCalendar), Book Venue, My Bookings (cancel/reschedule), Campus Events, Report an Issue, Notifications, My Profile, Help & Support.
- **Faculty Portal (`/faculty/*`)**: Dashboard, Explore Venues, Availability, Book Venue, My Bookings, Student Requests (approve & forward / reject), Department Bookings, Event Management, Report an Issue, Notifications, My Profile, Help & Support.
- **Admin Portal (`/admin/*`)**: Dashboard, Venue Management, Booking Requests, All Bookings (pagination & filters), Master Calendar, Conflict Management, Event Management, Equipment Management, Maintenance, User Management, Reports & Analytics (Recharts + CSV export), Announcements, Notifications, Settings, My Profile.
- **Super Admin Portal (`/superadmin/*`)**: Dashboard, Campus Management, Department Management, User Management, Admin Management, Roles & Permissions, Venue Management, Booking Management (overrides with audit entry), Master Calendar, Maintenance Monitoring, Reports & Analytics, Audit Logs, System Security, Backup & Recovery (simulated), Announcements, Notifications, System Settings, My Profile.

---

## Known Frontend-Only Limitations (Phase 1)

- Data persists locally in browser `localStorage` (`campusspace_demo_state_v2`) and can be reset anytime via **Reset Demo Data** in the profile dropdown.
- Authentication, email notifications, CSV/report persistence, and backup snapshots are simulated in the frontend until the backend API is connected.
