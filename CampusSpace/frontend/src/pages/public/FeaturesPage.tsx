import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  GitBranch,
  Layers,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

const FEATURE_LIST = [
  { icon: <CalendarCheck2 className="w-5 h-5 text-[#183A37]" />, title: 'Real-Time Venue Availability', desc: 'Live room status across seminar halls, auditoriums, conference rooms, labs, and sports facilities.' },
  { icon: <Layers className="w-5 h-5 text-[#183A37]" />, title: 'Centralized Booking Management', desc: 'Replace paper registers and scattered emails with one unified institutional booking workflow.' },
  { icon: <ShieldAlert className="w-5 h-5 text-[#DC2626]" />, title: 'Conflict Detection', desc: 'Automatic overlap prevention checks approved schedules, capacity limits, and maintenance blocks.' },
  { icon: <GitBranch className="w-5 h-5 text-[#315C50]" />, title: 'Role-Based Approvals', desc: 'Structured Student → Faculty Review → Admin Approval and Faculty → Admin Approval pipelines.' },
  { icon: <CalendarClock className="w-5 h-5 text-[#183A37]" />, title: 'Smart Scheduling', desc: 'Daily, weekly, and monthly FullCalendar views with automatic calendar updates upon approval.' },
  { icon: <Wrench className="w-5 h-5 text-[#EA580C]" />, title: 'Equipment Failure Reporting', desc: 'Report projector, microphone, HVAC, or electrical issues directly from any event or portal.' },
  { icon: <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />, title: 'Maintenance Management', desc: 'Track tickets from Reported through Assigned, In Progress, Resolved, and Closed.' },
  { icon: <Bell className="w-5 h-5 text-[#315C50]" />, title: 'Workflow Notifications', desc: 'Instant role-targeted alerts for approvals, rejections, reschedules, and maintenance updates.' },
  { icon: <BarChart3 className="w-5 h-5 text-[#183A37]" />, title: 'Venue Utilization Analytics', desc: 'Interactive Recharts reports with department-wise usage and CSV export.' },
];

export const FeaturesPage: React.FC = () => {
  return (
    <div className="bg-[#F8F5EF]">
      <section className="bg-[#FFFEFB] border-b border-[#E2E5DC] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-2">
            PLATFORM CAPABILITIES
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-extrabold text-[#183A37] max-w-2xl leading-tight">
            Built for reliable campus scheduling and institutional governance.
          </h1>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_LIST.map((f) => (
            <div key={f.title} className="border border-[#E2E5DC] rounded-[12px] p-6 bg-[#FFFEFB]">
              <div className="w-10 h-10 rounded-[8px] bg-[#E8EDE4] flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h2 className="text-[17px] font-bold text-[#183A37] mb-2">{f.title}</h2>
              <p className="text-[14px] text-[#64746B] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 mt-10">
          <div className="bg-[#183A37] text-white rounded-[14px] p-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-[22px] font-bold text-white">Test all workflows in CampusSpace</h2>
              <p className="text-[14px] text-white/80">Switch between Student, Faculty, Admin, and Super Admin portals.</p>
            </div>
            <Link to="/login">
              <Button variant="secondary" size="lg" className="bg-[#D8C3A5] text-[#183A37] border-transparent hover:bg-white">
                Open Role Login
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
