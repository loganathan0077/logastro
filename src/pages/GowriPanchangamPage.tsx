import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import type { DayPart, Language } from '../types/panchapakshi';
import { WEEKDAY_LABELS } from '../i18n/labels';
import type { LocationConfig } from '../services/locationService';
import { formatTimeInZone, type SolarTimesResult } from '../services/solarService';
import {
  findNextGowriSlot,
  getGowriBadgeStyle,
  type GowriSlot,
} from '../services/gowriEngine';

interface GowriPanchangamPageProps {
  lang: Language;
  location: LocationConfig;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  solar: SolarTimesResult | null;
  gowriSlots: GowriSlot[];
  loading: boolean;
  error: string | null;
}

function shiftDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export const GowriPanchangamPage: React.FC<GowriPanchangamPageProps> = ({
  lang,
  location,
  selectedDate,
  onChangeDate,
  solar,
  gowriSlots,
  loading,
  error,
}) => {
  const [part, setPart] = useState<DayPart>('day');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const [y, m, d] = selectedDate.split('-').map(Number);
  const weekdayIdx = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
  const weekday = WEEKDAY_LABELS[weekdayIdx];
  const tz = location.timezone;

  const nextSlot = findNextGowriSlot(gowriSlots, nowMs);
  const filteredSlots = gowriSlots.filter((s) => s.part === part);

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="rounded-2xl border border-amber-500/20 bg-[#0F172A] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-amber-300">
              {lang === 'ta' ? 'கௌரி பஞ்சாங்கம்' : 'Gowri Panchangam'}
            </h2>
            <p className="text-xs text-slate-400">
              {selectedDate} • {lang === 'ta' ? weekday.ta : weekday.en}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeDate(shiftDate(selectedDate, -1))}
              className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-400"
              aria-label="Previous day"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeDate(shiftDate(selectedDate, 1))}
              className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-amber-400"
              aria-label="Next day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2.5 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <MapPin className="h-3.5 w-3.5" />
            {lang === 'ta' ? location.name_ta : location.name}
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Sunrise className="h-3.5 w-3.5 text-amber-400" />
              {formatTimeInZone(solar?.sunrise ?? null, tz, lang)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Sunset className="h-3.5 w-3.5 text-orange-400" />
              {formatTimeInZone(solar?.sunset ?? null, tz, lang)}
            </span>
          </div>
        </div>
      </header>

      {/* Day / Night Toggle */}
      <div className="flex rounded-xl border border-slate-800 bg-[#0F172A] p-1">
        {(['day', 'night'] as DayPart[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPart(p)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
              part === p ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
            }`}
          >
            {p === 'day' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>
              {p === 'day'
                ? lang === 'ta'
                  ? 'பகல் (8 பகுதிகள்)'
                  : 'Daytime (8 Slots)'
                : lang === 'ta'
                  ? 'இரவு (8 பகுதிகள்)'
                  : 'Nighttime (8 Slots)'}
            </span>
          </button>
        ))}
      </div>

      {/* Slots List */}
      {loading && (
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 text-xs text-slate-400">
          {lang === 'ta' ? 'கௌரி பஞ்சாங்கம் கணக்கிடப்படுகிறது...' : 'Calculating Gowri Panchangam...'}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/25 p-4 text-xs text-rose-300">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-2">
          {filteredSlots.map((slot) => {
            const isActive =
              nowMs >= slot.startAt.getTime() && nowMs < slot.endAt.getTime();
            const isNext =
              nextSlot?.part === slot.part && nextSlot?.slotIndex === slot.slotIndex;

            return (
              <div
                key={`${slot.part}-${slot.slotIndex}`}
                className={`rounded-2xl border p-3.5 transition-colors ${getGowriBadgeStyle(
                  slot.activityCode,
                )} ${isActive ? 'ring-2 ring-amber-400' : isNext ? 'ring-1 ring-emerald-400/60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-black/30 px-2 py-0.5 text-[11px] font-bold">
                      #{slot.slotIndex}
                    </span>
                    <span className="text-sm font-bold">
                      {lang === 'ta' ? slot.nameTa : slot.nameEn}
                    </span>
                    <span className="text-[11px] opacity-80">
                      ({lang === 'ta' ? slot.nameEn : slot.nameTa})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        {lang === 'ta' ? 'இப்போது' : 'NOW'}
                      </span>
                    )}
                    {isNext && !isActive && (
                      <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {lang === 'ta' ? 'அடுத்து' : 'NEXT'}
                      </span>
                    )}
                    <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] uppercase">
                      {slot.classification}
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-xs opacity-90">
                  <span className="font-mono">
                    {formatTimeInZone(slot.startAt, tz, lang)} –{' '}
                    {formatTimeInZone(slot.endAt, tz, lang)}
                  </span>
                </div>

                <p className="mt-1 text-[11px] opacity-80">
                  {lang === 'ta' ? slot.descriptionTa : slot.descriptionEn}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
