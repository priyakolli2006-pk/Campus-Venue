import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

const TEAM_MEMBERS = [
  { name: 'Priya Sharma', role: 'System Architecture & Full-Stack Lead', dept: 'Computer Science & Engineering' },
  { name: 'Aarav Mehta', role: 'Frontend & Calendar Engineering', dept: 'Computer Science & Engineering' },
  { name: 'Neha Nair', role: 'UI/UX Design & Accessibility', dept: 'Design & Human-Computer Interaction' },
  { name: 'Rohan Kulkarni', role: 'Workflow & Security Modeling', dept: 'Information Technology' },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#F8F5EF]">
      <section className="bg-[#FFFEFB] border-b border-[#E2E5DC] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-2">
            ABOUT CAMPUSSPACE
          </p>
          <h1 className="text-[32px] sm:text-[40px] font-extrabold text-[#183A37] max-w-3xl leading-tight">
            Centralized campus venue availability, scheduling, and facility governance.
          </h1>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-3">
              <h2 className="text-[20px] font-bold text-[#183A37]">Problem Statement</h2>
              <p className="text-[14.5px] text-[#64746B] leading-relaxed">
                Educational institutions manage seminar halls, auditoriums, laboratories, and
                sports facilities across multiple departments. Reliance on manual registers,
                phone calls, and spreadsheets causes double bookings, delayed approvals, and
                poor visibility into equipment readiness.
              </p>
            </div>
            <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-3">
              <h2 className="text-[20px] font-bold text-[#183A37]">Mission &amp; Vision</h2>
              <p className="text-[14.5px] text-[#64746B] leading-relaxed">
                <strong className="text-[#183A37]">Mission:</strong> Provide a transparent, conflict-free venue booking and
                maintenance coordination platform for students, faculty, and administrators.
              </p>
              <p className="text-[14.5px] text-[#64746B] leading-relaxed">
                <strong className="text-[#183A37]">Vision:</strong> Maximize campus infrastructure utilization while ensuring
                every academic and student event runs without venue or equipment surprises.
              </p>
            </div>
          </div>

          <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6">
            <h2 className="text-[20px] font-bold text-[#183A37] mb-4">Project Team (Editable Demo Profiles)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {TEAM_MEMBERS.map((m) => (
                <div key={m.name} className="border border-[#E2E5DC] rounded-[10px] p-4 bg-[#F8F5EF]">
                  <p className="text-[15px] font-bold text-[#183A37]">{m.name}</p>
                  <p className="text-[13px] font-medium text-[#315C50] mt-0.5">{m.role}</p>
                  <p className="text-[12px] text-[#64746B] mt-1">{m.dept}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/venues">
              <Button variant="primary" size="md">Explore Campus Venues</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
