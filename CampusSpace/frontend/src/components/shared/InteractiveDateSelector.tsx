import React, { useEffect, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { toIsoDateLocal } from '@/utils/availability';

interface InteractiveDateSelectorProps {
  value: string;
  onChange: (nextDate: string) => void;
  disablePast?: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const InteractiveDateSelector: React.FC<InteractiveDateSelectorProps> = ({
  value,
  onChange,
  disablePast = true,
}) => {
  const today = new Date();
  const todayIso = toIsoDateLocal(today);

  const [popupOpen, setPopupOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    if (value) {
      const [y, m] = value.split('-').map(Number);
      if (y && m) return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPopupOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopupOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const sevenDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    return {
      iso: toIsoDateLocal(d),
      dayName: WEEKDAYS[d.getDay()],
      dayNum: d.getDate(),
      isToday: i === 0,
    };
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells: (null | { iso: string; day: number; isPast: boolean; isToday: boolean })[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const cellDate = new Date(year, month, d);
    const iso = toIsoDateLocal(cellDate);
    calendarCells.push({
      iso,
      day: d,
      isPast: disablePast && iso < todayIso,
      isToday: iso === todayIso,
    });
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-2">
      {/* Compact Horizontal 7-Day Date Strip (44-46px high) */}
      <div className="flex-1 grid grid-cols-7 gap-1.5">
        {sevenDays.map((d) => {
          const isSelected = value === d.iso;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => onChange(d.iso)}
              className={[
                'h-[46px] px-1 rounded-[8px] border flex flex-col items-center justify-center transition-colors cursor-pointer',
                isSelected
                  ? 'bg-[#183A37] border-[#183A37] text-white'
                  : d.isToday
                  ? 'bg-[#E8EDE4] border-[#6B9080]/40 text-[#183A37] hover:border-[#183A37]'
                  : 'bg-[#FFFEFB] border-[#E2E5DC] text-[#183A37] hover:bg-[#F8F5EF]',
              ].join(' ')}
            >
              <span
                className={[
                  'text-[10px] font-semibold uppercase leading-none',
                  isSelected ? 'text-[#D8C3A5]' : 'text-[#64746B]',
                ].join(' ')}
              >
                {d.dayName}
              </span>
              <span className="text-[13.5px] font-bold leading-tight mt-0.5">
                {d.dayNum}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Calendar Icon Button */}
      <button
        type="button"
        onClick={() => setPopupOpen((o) => !o)}
        aria-expanded={popupOpen}
        aria-label="Open full calendar"
        title="Open full calendar"
        className="h-[46px] w-[46px] shrink-0 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] hover:bg-[#E8EDE4] text-[#183A37] flex items-center justify-center cursor-pointer"
      >
        <CalendarIcon className="w-4 h-4 text-[#315C50]" />
      </button>

      {/* Full Calendar Popup */}
      {popupOpen && (
        <div className="absolute right-0 top-full mt-2 z-40 w-72 bg-[#FFFEFB] border border-[#E2E5DC] rounded-[10px] shadow-lg p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="w-7 h-7 rounded-[6px] border border-[#E2E5DC] flex items-center justify-center text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[13.5px] font-bold text-[#183A37]">{monthLabel}</span>
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="w-7 h-7 rounded-[6px] border border-[#E2E5DC] flex items-center justify-center text-[#183A37] hover:bg-[#E8EDE4] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] font-semibold text-[#64746B] mb-1">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <span key={`empty-${idx}`} />;
              const isSelected = value === cell.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.isPast}
                  onClick={() => {
                    onChange(cell.iso);
                    setPopupOpen(false);
                  }}
                  className={[
                    'h-8 rounded-[6px] text-[12px] font-medium transition-colors',
                    cell.isPast
                      ? 'text-[#94A3B8] opacity-45 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#183A37] text-white font-bold cursor-pointer'
                      : cell.isToday
                      ? 'bg-[#E8EDE4] text-[#183A37] font-bold hover:bg-[#315C50] hover:text-white cursor-pointer'
                      : 'text-[#183A37] hover:bg-[#F8F5EF] cursor-pointer',
                  ].join(' ')}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 pt-2 border-t border-[#E2E5DC] flex items-center justify-between text-[12px]">
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setPopupOpen(false);
              }}
              className="font-semibold text-[#183A37] hover:underline cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setPopupOpen(false);
              }}
              className="text-[#64746B] hover:text-[#183A37] cursor-pointer"
            >
              Clear Date
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
