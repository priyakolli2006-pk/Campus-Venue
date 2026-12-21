import React, { useState } from 'react';
import { Download } from 'lucide-react';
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
import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/common/StatCard';

export const AnalyticsView: React.FC<{ title?: string }> = ({
  title = 'Reports & Utilization Analytics',
}) => {
  const { venues, bookings, maintenanceTickets } = useCampusData();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredBookings = bookings.filter((b) => {
    if (fromDate && b.date < fromDate) return false;
    if (toDate && b.date > toDate) return false;
    return true;
  });

  const approvedCount = filteredBookings.filter(
    (b) => b.status === 'Approved' || b.status === 'Completed'
  ).length;
  const rejectedCount = filteredBookings.filter(
    (b) => b.status === 'Rejected' || b.status === 'Cancelled'
  ).length;

  const venueChartData = venues.map((v) => ({
    name: v.name.length > 15 ? v.name.slice(0, 14) + '…' : v.name,
    bookings: filteredBookings.filter((b) => b.venueId === v.id).length,
  }));

  const deptCounts = filteredBookings.reduce<Record<string, number>>((acc, b) => {
    const short = b.department.split(' ')[0];
    acc[short] = (acc[short] || 0) + 1;
    return acc;
  }, {});
  const deptChartData = Object.entries(deptCounts).map(([dept, count]) => ({
    dept,
    requests: count,
  }));

  const exportCsv = () => {
    const headers = ['Booking ID', 'Event', 'Venue', 'Department', 'Date', 'Start', 'End', 'Status'];
    const rows = filteredBookings.map((b) => [
      b.id,
      `"${b.eventName.replace(/"/g, '""')}"`,
      `"${b.venueName}"`,
      `"${b.department}"`,
      b.date,
      b.startTime,
      b.endTime,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusspace-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">{title}</h1>
          <p className="text-[14px] text-[#64746B] mt-1">
            Venue utilization, departmental demand, and maintenance resolution (demonstration data).
          </p>
        </div>

        <Button variant="primary" size="md" onClick={exportCsv}>
          <Download className="w-4 h-4 text-[#D8C3A5]" />
          <span>Export CSV Report</span>
        </Button>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[10px] p-4 flex flex-wrap items-center gap-3 text-[13.5px]">
        <span className="font-semibold text-[#183A37]">Date Range:</span>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="h-9 px-2.5 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB]"
        />
        <span className="text-[#64746B]">to</span>
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="h-9 px-2.5 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB]"
        />
        {(fromDate || toDate) && (
          <button
            type="button"
            onClick={() => {
              setFromDate('');
              setToDate('');
            }}
            className="text-[#315C50] font-medium hover:underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Bookings" value={filteredBookings.length} />
        <StatCard label="Approved / Completed" value={approvedCount} accentColor="#16A34A" />
        <StatCard label="Rejected / Cancelled" value={rejectedCount} accentColor="#D97706" />
        <StatCard
          label="Open Maintenance"
          value={maintenanceTickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length}
          accentColor="#EA580C"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
          <h2 className="text-[16px] font-bold text-[#183A37] mb-4">Bookings per Venue</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={venueChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DC" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64746B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64746B' }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#183A37" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5">
          <h2 className="text-[16px] font-bold text-[#183A37] mb-4">
            Department-Wise Bookings
          </h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DC" />
                <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#64746B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64746B' }} />
                <Tooltip />
                <Bar dataKey="requests" fill="#315C50" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
