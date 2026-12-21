import React, { useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { useToast } from '@/components/common/ToastContext';
import { Button } from '@/components/ui/Button';
import { formatReadableDate } from '@/utils/availability';
import type { AttendanceStatus } from '@/types';

interface AttendanceViewProps {
  title?: string;
  isAdminView?: boolean;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  title = 'Event Attendance',
  isAdminView = false,
}) => {
  const { currentUser } = useAuth();
  const { bookings, users, attendanceRecords, saveAttendanceBatch } = useCampusData();
  const { showToast } = useToast();

  const eligibleEvents = useMemo(() => {
    return bookings
      .filter((b) => b.status === 'Approved')
      .filter((b) => isAdminView || b.department === currentUser?.department || b.requesterId === currentUser?.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [bookings, currentUser, isAdminView]);

  const [selectedBookingId, setSelectedBookingId] = useState<string>(eligibleEvents[0]?.id || '');
  const [draftMarks, setDraftMarks] = useState<Record<string, AttendanceStatus>>({});

  const selectedBooking = eligibleEvents.find((b) => b.id === selectedBookingId) || eligibleEvents[0] || null;

  const roster = useMemo(() => {
    if (!selectedBooking) return [];
    const students = users.filter(
      (u) =>
        u.role === 'student' &&
        u.active &&
        u.department === selectedBooking.department &&
        (!selectedBooking.targetYears?.length ||
          !u.academicYear ||
          selectedBooking.targetYears.includes(u.academicYear)) &&
        (!selectedBooking.targetSections?.length ||
          !u.section ||
          selectedBooking.targetSections.includes(u.section))
    );
    return students;
  }, [selectedBooking, users]);

  const savedMap = useMemo(() => {
    const map = new Map<string, { status: AttendanceStatus; finalized: boolean }>();
    if (!selectedBooking) return map;
    for (const rec of attendanceRecords) {
      if (rec.bookingId === selectedBooking.id) {
        map.set(rec.studentId, { status: rec.status, finalized: rec.finalized });
      }
    }
    return map;
  }, [attendanceRecords, selectedBooking]);

  const getStatus = (studentId: string): AttendanceStatus =>
    draftMarks[studentId] ?? savedMap.get(studentId)?.status ?? 'Not Marked';

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let unmarked = 0;
    for (const s of roster) {
      const st = getStatus(s.id);
      if (st === 'Present') present++;
      else if (st === 'Absent') absent++;
      else unmarked++;
    }
    const markedTotal = present + absent;
    const pct = markedTotal > 0 ? Math.round((present / markedTotal) * 100) : 0;
    return { expected: roster.length, present, absent, unmarked, pct };
  }, [roster, draftMarks, savedMap]);

  const canMark = currentUser && currentUser.role !== 'student';

  const markAll = (status: AttendanceStatus) => {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of roster) next[s.id] = status;
    setDraftMarks(next);
  };

  const handleSave = (finalize: boolean) => {
    if (!selectedBooking || !currentUser || !canMark) return;
    const entries = roster.map((s) => ({
      studentId: s.id,
      status: getStatus(s.id),
    }));
    const res = saveAttendanceBatch(
      selectedBooking.id,
      entries,
      finalize,
      currentUser.fullName,
      currentUser.role
    );
    if (!res.ok) {
      showToast(res.error || 'Unable to save attendance.', 'error');
      return;
    }
    setDraftMarks({});
    showToast(finalize ? 'Attendance finalized.' : 'Attendance draft saved.', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E2E5DC] pb-3.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#183A37]">{title}</h1>
          <p className="text-[13px] text-[#64746B] mt-0.5">
            {isAdminView
              ? 'Monitor finalized event attendance across all departments.'
              : 'Record and finalize attendance from confirmed student allocations.'}
          </p>
        </div>

        <select
          value={selectedBooking?.id || ''}
          onChange={(e) => {
            setSelectedBookingId(e.target.value);
            setDraftMarks({});
          }}
          aria-label="Select approved event"
          className="h-9 px-3 rounded-[4px] border border-[#E2E5DC] bg-[#FFFEFB] text-[13px] max-w-full"
        >
          {eligibleEvents.length === 0 && <option value="">No approved events available</option>}
          {eligibleEvents.map((b) => (
            <option key={b.id} value={b.id}>
              {b.eventName} · {formatReadableDate(b.date)} ({b.venueName})
            </option>
          ))}
        </select>
      </div>

      {/* Horizontal Attendance Summary Strip */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] grid grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-[#E2E5DC]">
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-[#64746B]">Expected</span>
          <span className="text-[20px] font-bold text-[#183A37] tabular-nums">{counts.expected}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-[#64746B]">Present</span>
          <span className="text-[20px] font-bold text-[#16A34A] tabular-nums">{counts.present}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-[#64746B]">Absent</span>
          <span className="text-[20px] font-bold text-[#DC2626] tabular-nums">{counts.absent}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-[#64746B]">Unmarked</span>
          <span className="text-[20px] font-bold text-[#D97706] tabular-nums">{counts.unmarked}</span>
        </div>
        <div className="px-4 py-3 flex items-baseline justify-between gap-2 col-span-2 lg:col-span-1">
          <span className="text-[12px] text-[#64746B]">Attendance %</span>
          <span className="text-[20px] font-bold text-[#315C50] tabular-nums">{counts.pct}%</span>
        </div>
      </div>

      {canMark && roster.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => markAll('Present')}>
              Mark All Present
            </Button>
            <Button variant="secondary" size="sm" onClick={() => markAll('Absent')}>
              Mark All Absent
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => handleSave(false)}>
              Save Draft
            </Button>
            <Button variant="primary" size="sm" onClick={() => handleSave(true)}>
              Finalize Attendance
            </Button>
          </div>
        </div>
      )}

      {/* Attendance Roster Table */}
      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[640px]">
          <thead className="bg-[#F8F5EF] border-b border-[#E2E5DC] text-[11.5px] uppercase tracking-wider text-[#64746B]">
            <tr>
              <th className="py-3 px-4">Institutional ID</th>
              <th className="py-3 px-4">Student Name</th>
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4">Group</th>
              <th className="py-3 px-4 text-right">Attendance Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {roster.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-[#64746B]">
                  No allocated active students found for the selected event.
                </td>
              </tr>
            ) : (
              roster.map((student) => {
                const status = getStatus(student.id);
                return (
                  <tr key={student.id}>
                    <td className="py-2.5 px-4 font-mono text-[12px] text-[#315C50]">{student.identifier}</td>
                    <td className="py-2.5 px-4 font-semibold text-[#183A37]">{student.fullName}</td>
                    <td className="py-2.5 px-4 text-[#64746B]">{student.department}</td>
                    <td className="py-2.5 px-4 text-[#64746B]">
                      {student.academicYear || '—'} · Sec {student.section || '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <select
                        value={status}
                        disabled={!canMark}
                        onChange={(e) =>
                          setDraftMarks((prev) => ({
                            ...prev,
                            [student.id]: e.target.value as AttendanceStatus,
                          }))
                        }
                        aria-label={`Attendance for ${student.fullName}`}
                        className="h-8 px-2.5 rounded-[4px] border border-[#E2E5DC] bg-[#FFFFFF] text-[12.5px] font-medium text-[#183A37]"
                      >
                        <option value="Not Marked">Not Marked</option>
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
