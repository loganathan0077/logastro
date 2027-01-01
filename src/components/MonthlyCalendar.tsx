import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTamilDate } from '../services/tamilCalendarService';
import { getLocalDateString } from '../services/solarService';
import {
  EVENT_CATEGORY_META,
  buildCellBackground,
  fetchMonthCustomEvents,
  getBuiltInEventsForDate,
  getCellCategoryColours,
  type CalendarEventCategory,
  type CalendarEventItem,
} from '../services/calendarEventsService';

interface MonthlyCalendarProps {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  latitude: number;
  longitude: number;
  timezone: string;
}

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  selectedDate,
  onSelectDate,
  latitude,
  longitude,
  timezone,
}) => {
  const [viewYear, setViewYear] = useState<number>(() => Number(selectedDate.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(() => Number(selectedDate.slice(5, 7)) - 1);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [yearInput, setYearInput] = useState<string>(() => selectedDate.slice(0, 4));
  const [activeCategory, setActiveCategory] = useState<CalendarEventCategory | 'all'>('all');
  const [customEvents, setCustomEvents] = useState<CalendarEventItem[]>([]);

  useEffect(() => {
    let active = true;
    fetchMonthCustomEvents(viewYear, viewMonth).then((rows) => {
      if (active) setCustomEvents(rows);
    });
    return () => {
      active = false;
    };
  }, [viewYear, viewMonth]);

  const todayStr = getLocalDateString(new Date(), timezone);

  const monthLabel = new Date(Date.UTC(viewYear, viewMonth, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const cells = useMemo(() => {
    const firstDayOfWeek = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const result: Array<{
      dateStr: string;
      dayNum: number;
      tamilLabel: string;
      cellBg?: string;
      cellTextClass: string;
      tamilTextClass: string;
    } | null> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      result.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const tamil = getTamilDate(dateStr, latitude, longitude);
      const dayEvents = [
        ...getBuiltInEventsForDate(dateStr, latitude, longitude),
        ...customEvents.filter((e) => e.eventDate === dateStr),
      ].filter((e) => activeCategory === 'all' || e.category === activeCategory);

      const dayOfWeek = new Date(Date.UTC(viewYear, viewMonth, d)).getUTCDay();
      const colours = getCellCategoryColours(dayOfWeek, dayEvents);
      const cellBg = buildCellBackground(colours);
      const isPureYellow = colours.length === 1 && colours[0] === '#EAB308';

      const cellTextClass =
        colours.length === 0
          ? 'text-slate-200'
          : isPureYellow
            ? 'text-[#070B19]'
            : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]';
      const tamilTextClass =
        colours.length === 0
          ? 'text-amber-300/90'
          : isPureYellow
            ? 'text-[#070B19]/85'
            : 'text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]';

      result.push({
        dateStr,
        dayNum: d,
        tamilLabel: `${tamil.tamilMonth} ${tamil.tamilDay}`,
        cellBg,
        cellTextClass,
        tamilTextClass,
      });
    }

    return result;
  }, [viewYear, viewMonth, latitude, longitude, customEvents, activeCategory]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-[#0F172A] p-4 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => {
            setYearInput(String(viewYear));
            setPickerOpen((prev) => !prev);
          }}
          className="flex items-center gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-base font-bold text-amber-300 hover:bg-amber-500/20"
        >
          <span>{monthLabel}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${pickerOpen ? 'rotate-180' : ''}`} />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-400"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-400"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Month & Year Picker */}
      {pickerOpen && (
        <div className="mb-3 rounded-xl border border-amber-500/30 bg-slate-900/90 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const y = Math.max(1900, viewYear - 1);
                setViewYear(y);
                setYearInput(String(y));
              }}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-amber-400"
            >
              -1
            </button>
            <input
              type="number"
              min={1900}
              max={2100}
              value={yearInput}
              onChange={(e) => {
                setYearInput(e.target.value);
                const parsed = Number(e.target.value);
                if (Number.isInteger(parsed) && parsed >= 1900 && parsed <= 2100) {
                  setViewYear(parsed);
                }
              }}
              aria-label="Select year"
              className="w-24 rounded-lg border border-amber-500/40 bg-slate-950 px-2 py-1 text-center font-mono text-sm font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const y = Math.min(2100, viewYear + 1);
                setViewYear(y);
                setYearInput(String(y));
              }}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-amber-400"
            >
              +1
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {[
              'ஜனவரி',
              'பிப்ரவரி',
              'மார்ச்',
              'ஏப்ரல்',
              'மே',
              'ஜூன்',
              'ஜூலை',
              'ஆகஸ்ட்',
              'செப்டம்பர்',
              'அக்டோபர்',
              'நவம்பர்',
              'டிசம்பர்',
            ].map((mName, idx) => (
              <button
                key={mName}
                type="button"
                onClick={() => {
                  setViewMonth(idx);
                  setPickerOpen(false);
                }}
                className={`rounded-lg border py-1.5 font-semibold transition-colors ${
                  viewMonth === idx
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-amber-500/40'
                }`}
              >
                {mName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 text-[10px]">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`shrink-0 rounded-full border px-2.5 py-1 font-medium ${activeCategory === 'all'
            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
            : 'border-slate-800 bg-slate-900 text-slate-400'
            }`}
        >
          All
        </button>
        {(Object.keys(EVENT_CATEGORY_META) as CalendarEventCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`shrink-0 rounded-full border px-2.5 py-1 font-medium ${activeCategory === cat
              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
          >
            {EVENT_CATEGORY_META[cat].ta}
          </button>
        ))}
      </div>

      {/* Weekday Headings */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 mb-1.5">
        {WEEKDAYS_EN.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Date Cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-12" />;
          }
          const isSelected = cell.dateStr === selectedDate;
          const isToday = cell.dateStr === todayStr;

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => onSelectDate(cell.dateStr)}
              style={cell.cellBg ? { background: cell.cellBg } : undefined}
              className={`flex h-12 flex-col items-center justify-center rounded-xl border text-center transition-colors ${
                cell.cellBg ? 'border-transparent' : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
              } ${cell.cellTextClass} ${
                isSelected
                  ? 'ring-2 ring-amber-300'
                  : isToday
                    ? 'ring-2 ring-emerald-400'
                    : ''
              }`}
            >
              <span className="text-sm font-bold leading-none">{cell.dayNum}</span>
              <span className={`mt-1 text-[9px] leading-none truncate max-w-full px-0.5 ${cell.tamilTextClass}`}>
                {cell.tamilLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact 4-Colour Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[10px] text-slate-300">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: '#DC2626' }} />
          ஞாயிறு / விடுமுறை
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: '#EAB308' }} />
          பண்டிகை / நிகழ்வுகள்
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: '#2563EB' }} />
          நினைவு நாட்கள்
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: '#A855F7' }} />
          அமாவாசை / பௌர்ணமி
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: '#16A34A' }} />
          முகூர்த்த நாட்கள்
        </span>
      </div>
    </div>
  );
};
