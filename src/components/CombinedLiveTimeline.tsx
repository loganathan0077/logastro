import React, { useRef, useState } from 'react';
import type {
  ActivityCode,
  HoraSlot,
  Language,
  PanchapakshiSlot,
  PlanetCode,
} from '../types/panchapakshi';
import { ACTIVITY_LABELS, PLANET_LABELS } from '../i18n/labels';
import { getGowriQualityLabel, type GowriSlot } from '../services/gowriEngine';
import { getCurrentHora } from '../services/horaEngine';
import { calculateNallaNeram } from '../services/nallaNeramEngine';
import { formatTimeInZone } from '../services/solarService';

interface CombinedLiveTimelineProps {
  lang: Language;
  timezone: string;
  nowMs: number;
  sunrise: Date | null;
  sunset: Date | null;
  nextSunrise: Date | null;
  weekdayIndex?: number;
  panchapakshiSlots: PanchapakshiSlot[];
  horaSlots: HoraSlot[];
  gowriSlots: GowriSlot[];
  onInspectTimeChange?: (ms: number | null) => void;
}

const PAKSHI_QUALITY_LABELS: Record<
  ActivityCode,
  { ta: string; en: string; colorClass: string }
> = {
  arasu: { ta: 'மிகச் சிறந்தது', en: 'Excellent', colorClass: 'text-emerald-400' },
  oon: { ta: 'நல்லது', en: 'Good', colorClass: 'text-green-400' },
  nadai: { ta: 'சுபம்', en: 'Auspicious', colorClass: 'text-sky-400' },
  thuyil: { ta: 'மிதமானது', en: 'Moderate', colorClass: 'text-amber-300' },
  saavu: { ta: 'தவிர்க்கவும்', en: 'Avoid', colorClass: 'text-rose-400' },
};

const PAKSHI_COLORS: Record<ActivityCode, string> = {
  arasu: 'bg-emerald-600/85 text-white',
  oon: 'bg-amber-400/85 text-slate-950',
  nadai: 'bg-blue-600/85 text-white',
  thuyil: 'bg-rose-600/85 text-white',
  saavu: 'bg-purple-700/85 text-white',
};

const PAKSHI_SHORT_TA: Record<ActivityCode, string> = {
  arasu: 'அரசு',
  oon: 'ஊண்',
  nadai: 'நடை',
  thuyil: 'துயில்',
  saavu: 'சாவு',
};

const HORA_COLORS: Record<PlanetCode, string> = {
  sun: 'bg-orange-500/85 text-slate-950',
  venus: 'bg-pink-500/85 text-white',
  mercury: 'bg-emerald-500/85 text-slate-950',
  moon: 'bg-sky-300/85 text-slate-950',
  saturn: 'bg-indigo-700/85 text-white',
  jupiter: 'bg-amber-400/85 text-slate-950',
  mars: 'bg-red-600/85 text-white',
};

const HORA_SHORT_TA: Record<PlanetCode, string> = {
  sun: 'சூரி',
  venus: 'சுக்',
  mercury: 'புத',
  moon: 'சந்',
  saturn: 'சனி',
  jupiter: 'குரு',
  mars: 'செவ்',
};

export const GOWRI_COLORS: Record<string, string> = {
  AMIRTHAM: 'bg-emerald-600/85 text-white',
  LABAM: 'bg-amber-400/85 text-slate-950',
  DHANAM: 'bg-blue-600/85 text-white',
  UTHI: 'bg-teal-500/85 text-slate-950',
  SUGAM: 'bg-sky-400/85 text-slate-950',
  ROGAM: 'bg-rose-600/85 text-white',
  SORAM: 'bg-orange-500/85 text-slate-950',
  VISHAM: 'bg-purple-700/85 text-white',
};

export function getGowriColorClass(activityCode: string): string {
  const key = activityCode.trim().toUpperCase();
  return GOWRI_COLORS[key] ?? GOWRI_COLORS[activityCode] ?? 'bg-slate-700 text-white';
}

export function computeTimelinePercent(
  timeMs: number,
  startMs: number,
  totalMs: number,
): number {
  if (totalMs <= 0) return 0;
  return Math.max(0, Math.min(100, ((timeMs - startMs) / totalMs) * 100));
}

const RAHU_PART_BY_WEEKDAY = [8, 2, 7, 5, 6, 4, 3];
const YAMA_PART_BY_WEEKDAY = [5, 4, 3, 2, 1, 7, 6];
const GULIKAI_PART_BY_WEEKDAY = [7, 6, 5, 4, 3, 2, 1];

function parseClockOnDate(baseDate: Date, clockStr: string, timezone: string): Date | null {
  const m = clockStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const minute = parseInt(m[2], 10);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && hour !== 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;

  // Format baseDate in target timezone as YYYY-MM-DD
  const ymd = baseDate.toLocaleDateString('en-CA', { timeZone: timezone });
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  // Use Asia/Kolkata (+05:30) or compute offset from baseDate
  const tzOffsetMin = Math.round(
    (new Date(baseDate.toLocaleString('en-US', { timeZone: timezone })).getTime() -
      new Date(baseDate.toLocaleString('en-US', { timeZone: 'UTC' })).getTime()) /
      60000,
  );
  const sign = tzOffsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(tzOffsetMin);
  const offH = String(Math.floor(absMin / 60)).padStart(2, '0');
  const offM = String(absMin % 60).padStart(2, '0');
  return new Date(`${ymd}T${hh}:${mm}:00${sign}${offH}:${offM}`);
}

export interface DailyTimelineSegment {
  id: string;
  labelTa: string;
  labelTaLines: [string, string];
  labelEn: string;
  startAt: Date;
  endAt: Date;
  colorClass: string;
}

export function buildDailyTimelineSegments(
  sunrise: Date,
  sunset: Date,
  weekdayIndex: number,
  timezone: string,
): DailyTimelineSegment[] {
  const dayMs = sunset.getTime() - sunrise.getTime();
  const partMs = dayMs / 8;
  const makePart = (part: number) => ({
    startAt: new Date(sunrise.getTime() + (part - 1) * partMs),
    endAt: new Date(sunrise.getTime() + part * partMs),
  });

  const rahu = makePart(RAHU_PART_BY_WEEKDAY[weekdayIndex] ?? 8);
  const yama = makePart(YAMA_PART_BY_WEEKDAY[weekdayIndex] ?? 5);
  const gulikai = makePart(GULIKAI_PART_BY_WEEKDAY[weekdayIndex] ?? 7);

  const segments: DailyTimelineSegment[] = [
    {
      id: 'rahu',
      labelTa: 'ராகு காலம்',
      labelTaLines: ['ராகு', 'காலம்'],
      labelEn: 'Rahu',
      ...rahu,
      colorClass: 'bg-[#DC2626] text-white',
    },
    {
      id: 'yama',
      labelTa: 'எமகண்டம்',
      labelTaLines: ['எம', 'கண்டம்'],
      labelEn: 'Yama',
      ...yama,
      colorClass: 'bg-[#7C3AED] text-white',
    },
    {
      id: 'gulikai',
      labelTa: 'குளிகை',
      labelTaLines: ['குளி', 'கை'],
      labelEn: 'Gulikai',
      ...gulikai,
      colorClass: 'bg-[#0D9488] text-white',
    },
  ];

  const nn = calculateNallaNeram(weekdayIndex);
  const mStart = parseClockOnDate(sunrise, nn.morningStart, timezone);
  const mEnd = parseClockOnDate(sunrise, nn.morningEnd, timezone);
  if (mStart && mEnd) {
    segments.push({
      id: 'nalla-am',
      labelTa: 'நல்ல நேரம்',
      labelTaLines: ['நல்ல', 'நேரம்'],
      labelEn: 'Nalla',
      startAt: mStart,
      endAt: mEnd,
      colorClass: 'bg-[#EAB308] text-slate-950',
    });
  }
  if (nn.eveningStart && nn.eveningEnd) {
    const eStart = parseClockOnDate(sunrise, nn.eveningStart, timezone);
    const eEnd = parseClockOnDate(sunrise, nn.eveningEnd, timezone);
    if (eStart && eEnd) {
      segments.push({
        id: 'nalla-pm',
        labelTa: 'நல்ல நேரம்',
        labelTaLines: ['நல்ல', 'நேரம்'],
        labelEn: 'Nalla',
        startAt: eStart,
        endAt: eEnd,
        colorClass: 'bg-[#EAB308] text-slate-950',
      });
    }
  }

  return segments;
}

export const CombinedLiveTimeline: React.FC<CombinedLiveTimelineProps> = ({
  lang,
  timezone,
  nowMs,
  sunrise,
  sunset,
  nextSunrise,
  weekdayIndex,
  panchapakshiSlots,
  horaSlots,
  gowriSlots,
  onInspectTimeChange,
}) => {
  const [inspectMs, setInspectMs] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  if (!sunrise || !sunset || !nextSunrise) {
    return null;
  }

  const startMs = sunrise.getTime();
  const sunsetMs = sunset.getTime();
  const endMs = nextSunrise.getTime();
  const totalMs = endMs - startMs;
  const resolvedWeekday = weekdayIndex ?? sunrise.getDay();
  const dailySegments = buildDailyTimelineSegments(
    sunrise,
    sunset,
    resolvedWeekday,
    timezone,
  );

  if (totalMs <= 0) return null;

  const isDaytime = nowMs >= startMs && nowMs < sunsetMs;
  const nowPercent = computeTimelinePercent(nowMs, startMs, totalMs);
  const showNowMarker = nowMs >= startMs && nowMs <= endMs;
  const activeHora = getCurrentHora(nowMs, horaSlots);
  const nowLabel = new Date(nowMs).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  });

  const activeInspectMs =
    inspectMs !== null
      ? Math.max(startMs, Math.min(endMs, inspectMs))
      : Math.max(startMs, Math.min(endMs, nowMs));
  const inspectPercent = computeTimelinePercent(activeInspectMs, startMs, totalMs);
  const inspectLabel = new Date(activeInspectMs).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  });

  const inspectPakshi = panchapakshiSlots.find(
    (s) => activeInspectMs >= s.startAt.getTime() && activeInspectMs < s.endAt.getTime(),
  );
  const inspectHora = getCurrentHora(activeInspectMs, horaSlots);
  const inspectGowri = gowriSlots.find(
    (g) => activeInspectMs >= g.startAt.getTime() && activeInspectMs < g.endAt.getTime(),
  );

  const updateInspectFromClientX = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const nextMs = Math.round(startMs + ratio * totalMs);
    setInspectMs(nextMs);
    onInspectTimeChange?.(nextMs);
  };

  return (
    <section className="rounded-2xl border border-amber-500/20 bg-[#050814] p-4 shadow-xl space-y-3">
      {/* Header + Single Day/Night Indicator */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
          {lang === 'ta' ? 'ஒருங்கிணைந்த நேரக் கோடு' : 'Combined Live Timeline'}
        </h3>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200">
          {isDaytime
            ? lang === 'ta'
              ? '☀️ பகல்'
              : '☀️ Daytime'
            : lang === 'ta'
              ? '🌙 இரவு'
              : '🌙 Nighttime'}
        </span>
      </div>

      {/* Scrollable Timeline Container */}
      <div className="overflow-x-auto pb-2">
        <div className="relative min-w-[700px] pt-6 pb-2">
          {/* Shared Time Scale (aligned with flex-1 bars after w-12 + gap-2 = ml-14) */}
          <div className="mb-1 ml-14 flex justify-between text-[10px] font-mono text-slate-400">
            <span>{formatTimeInZone(sunrise, timezone, lang, false)}</span>
            <span>{formatTimeInZone(sunset, timezone, lang, false)}</span>
            <span>{formatTimeInZone(nextSunrise, timezone, lang, false)}</span>
          </div>

          {/* Rows Wrapper with Single Vertical Current-Time Line */}
          <div className="relative space-y-2">
            {/* Single Vertical White Current-Time Line & Draggable Gold Inspection Marker */}
            <div
              ref={trackRef}
              className="pointer-events-none absolute top-0 bottom-0 left-14 right-0 z-20"
            >
              {showNowMarker && (
                <div
                  className="absolute top-0 bottom-0"
                  style={{ left: `${nowPercent}%` }}
                >
                  <div className="-translate-x-1/2 -translate-y-6 rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-slate-950 shadow whitespace-nowrap">
                    {nowLabel}
                  </div>
                  <div className="absolute -top-1 -translate-x-1/2 h-2 w-2 rounded-full bg-white" />
                  <div className="h-full w-[2px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                  <div className="absolute -bottom-1 -translate-x-1/2 h-2 w-2 rounded-full bg-white" />
                </div>
              )}

              {/* Draggable Gold Inspection Time Marker */}
              <div
                role="slider"
                tabIndex={0}
                aria-label={lang === 'ta' ? 'தேர்ந்தெடுத்த நேரம்' : 'Inspection Time'}
                aria-valuemin={startMs}
                aria-valuemax={endMs}
                aria-valuenow={activeInspectMs}
                style={{ left: `${inspectPercent}%` }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setIsDragging(true);
                  updateInspectFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (!isDragging) return;
                  e.preventDefault();
                  updateInspectFromClientX(e.clientX);
                }}
                onPointerUp={() => setIsDragging(false)}
                onPointerCancel={() => setIsDragging(false)}
                className="pointer-events-auto absolute top-0 bottom-0 z-30 w-6 -ml-3 cursor-ew-resize touch-none select-none"
              >
                <div className="mx-auto -translate-y-6 w-fit rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold text-slate-950 shadow whitespace-nowrap">
                  {inspectLabel}
                </div>
                <div className="mx-auto -mt-1 h-3 w-3 rounded-full border-2 border-slate-950 bg-amber-400 shadow" />
                <div className="mx-auto h-full w-[2px] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                <div className="mx-auto -mt-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
              </div>
            </div>

            {/* ROW 1: பட்சி (Panchapakshi) */}
            <div className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-[11px] font-semibold text-amber-300">
                {lang === 'ta' ? 'பட்சி' : 'Pakshi'}
              </span>
              <div className="relative flex h-8 flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                {panchapakshiSlots.map((slot) => {
                  const left = computeTimelinePercent(slot.startAt.getTime(), startMs, totalMs);
                  const right = computeTimelinePercent(slot.endAt.getTime(), startMs, totalMs);
                  const width = Math.max(0, right - left);
                  return (
                    <div
                      key={`p-${slot.part}-${slot.slotIndex}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className={`absolute top-0 bottom-0 flex items-center justify-center border-r border-slate-950/60 text-[10px] font-semibold truncate px-0.5 ${PAKSHI_COLORS[slot.activity]}`}
                      title={`${PAKSHI_SHORT_TA[slot.activity]} (${formatTimeInZone(slot.startAt, timezone, lang, false)} - ${formatTimeInZone(slot.endAt, timezone, lang, false)})`}
                    >
                      {PAKSHI_SHORT_TA[slot.activity]}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ROW 2: ஹோரை (Hora) */}
            <div className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-[11px] font-semibold text-slate-300">
                {lang === 'ta' ? 'ஹோரை' : 'Hora'}
              </span>
              <div className="relative flex h-8 flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                {horaSlots.map((slot) => {
                  const left = computeTimelinePercent(slot.startAt.getTime(), startMs, totalMs);
                  const right = computeTimelinePercent(slot.endAt.getTime(), startMs, totalMs);
                  const width = Math.max(0, right - left);
                  const isActive =
                    activeHora?.part === slot.part && activeHora?.slotIndex === slot.slotIndex;
                  return (
                    <div
                      key={`h-${slot.part}-${slot.slotIndex}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className={`absolute top-0 bottom-0 flex items-center justify-center border-r border-slate-950/60 text-[9px] font-semibold truncate px-0.5 ${HORA_COLORS[slot.planet]} ${isActive ? 'ring-1 ring-inset ring-white/90' : ''}`}
                      title={`${HORA_SHORT_TA[slot.planet]} (${formatTimeInZone(slot.startAt, timezone, lang, false)} - ${formatTimeInZone(slot.endAt, timezone, lang, false)})`}
                    >
                      {HORA_SHORT_TA[slot.planet]}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ROW 3: கௌரி (Gowri) */}
            <div className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-[11px] font-semibold text-emerald-300">
                {lang === 'ta' ? 'கௌரி' : 'Gowri'}
              </span>
              <div className="relative flex h-8 flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                {gowriSlots.map((slot) => {
                  const left = computeTimelinePercent(slot.startAt.getTime(), startMs, totalMs);
                  const right = computeTimelinePercent(slot.endAt.getTime(), startMs, totalMs);
                  const width = Math.max(0, right - left);
                  return (
                    <div
                      key={`g-${slot.part}-${slot.slotIndex}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className={`absolute top-0 bottom-0 flex items-center justify-center border-r border-slate-950/60 text-[9px] font-semibold truncate px-0.5 ${getGowriColorClass(slot.activityCode)}`}
                      title={`${slot.nameTa} (${formatTimeInZone(slot.startAt, timezone, lang, false)} - ${formatTimeInZone(slot.endAt, timezone, lang, false)})`}
                    >
                      {slot.nameTa}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ROW 4: தினசரி (Daily Kalams & Nalla Neram) */}
            <div className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-[11px] font-semibold text-amber-300">
                {lang === 'ta' ? 'தினசரி' : 'Daily'}
              </span>
              <div className="relative flex h-8 flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                {dailySegments.map((seg) => {
                  const left = computeTimelinePercent(seg.startAt.getTime(), startMs, totalMs);
                  const right = computeTimelinePercent(seg.endAt.getTime(), startMs, totalMs);
                  const width = Math.max(0, right - left);
                  if (width <= 0) return null;
                  const startsBeforeSunrise = seg.startAt.getTime() < startMs;
                  return (
                    <div
                      key={seg.id}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className={`absolute top-0 bottom-0 flex items-center justify-center overflow-hidden border-r border-slate-950/60 text-[9px] font-semibold px-0.5 ${seg.colorClass}`}
                      title={`${lang === 'ta' ? seg.labelTa : seg.labelEn} (${formatTimeInZone(seg.startAt, timezone, lang, false)} - ${formatTimeInZone(seg.endAt, timezone, lang, false)})${startsBeforeSunrise ? ' *' : ''}`}
                    >
                      {lang === 'ta' ? (
                        <span className="flex flex-col items-center justify-center text-[7px] leading-[1.05] text-center">
                          <span>{seg.labelTaLines[0]}</span>
                          <span>{seg.labelTaLines[1]}</span>
                        </span>
                      ) : (
                        <span className="truncate">{seg.labelEn}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Inspection Time Information Panel */}
      <div className="mt-3 rounded-xl border border-amber-500/25 bg-slate-950/70 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-amber-300">
            {lang === 'ta' ? 'தேர்ந்தெடுத்த நேரம்:' : 'Selected Time:'}{' '}
            <span className="font-mono text-amber-100">{inspectLabel.toUpperCase()}</span>
          </p>
          {onInspectTimeChange && (
            <button
              type="button"
              onClick={() => {
                setInspectMs(null);
                onInspectTimeChange?.(null);
              }}
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/20"
            >
              {lang === 'ta' ? 'தற்போதைய நேரம்' : 'Current Time'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1.5">
            <p className="text-[10px] text-slate-400">{lang === 'ta' ? 'பட்சி' : 'Pakshi'}</p>
            <p className="mt-0.5 font-semibold text-amber-300">
              {inspectPakshi
                ? lang === 'ta'
                  ? ACTIVITY_LABELS[inspectPakshi.activity].ta
                  : ACTIVITY_LABELS[inspectPakshi.activity].en
                : '--'}
            </p>
            {inspectPakshi && (
              <p
                className={`mt-0.5 text-[9px] font-medium ${PAKSHI_QUALITY_LABELS[inspectPakshi.activity].colorClass}`}
              >
                {lang === 'ta'
                  ? PAKSHI_QUALITY_LABELS[inspectPakshi.activity].ta
                  : PAKSHI_QUALITY_LABELS[inspectPakshi.activity].en}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1.5">
            <p className="text-[10px] text-slate-400">{lang === 'ta' ? 'ஹோரை' : 'Hora'}</p>
            <p className="mt-0.5 font-semibold text-slate-100">
              {inspectHora
                ? lang === 'ta'
                  ? PLANET_LABELS[inspectHora.planet].ta
                  : PLANET_LABELS[inspectHora.planet].en
                : '--'}
            </p>
            {inspectHora && (
              <p
                className={`mt-0.5 text-[9px] font-medium ${
                  inspectHora.isSubha ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {inspectHora.isSubha
                  ? lang === 'ta'
                    ? 'சுபம்'
                    : 'Subha'
                  : lang === 'ta'
                    ? 'அசுபம்'
                    : 'Asubha'}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1.5">
            <p className="text-[10px] text-slate-400">{lang === 'ta' ? 'கௌரி' : 'Gowri'}</p>
            <p className="mt-0.5 font-semibold text-emerald-300">
              {inspectGowri
                ? lang === 'ta'
                  ? inspectGowri.nameTa
                  : inspectGowri.nameEn
                : '--'}
            </p>
            {inspectGowri && (() => {
              const q = getGowriQualityLabel(inspectGowri.classification, lang);
              return (
                <p className={`mt-0.5 text-[9px] font-medium ${q.colorClass}`}>
                  {q.label}
                </p>
              );
            })()}
          </div>
        </div>
      </div>
    </section>
  );
};
