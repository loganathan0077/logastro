import React from 'react';
import type {
  ActivityCode,
  HoraSlot,
  Language,
  PanchapakshiSlot,
  PlanetCode,
} from '../types/panchapakshi';
import type { GowriSlot } from '../services/gowriEngine';
import { formatTimeInZone } from '../services/solarService';

interface CombinedLiveTimelineProps {
  lang: Language;
  timezone: string;
  nowMs: number;
  sunrise: Date | null;
  sunset: Date | null;
  nextSunrise: Date | null;
  panchapakshiSlots: PanchapakshiSlot[];
  horaSlots: HoraSlot[];
  gowriSlots: GowriSlot[];
}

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

const GOWRI_COLORS: Record<string, string> = {
  AMIRTHAM: 'bg-emerald-600/85 text-white',
  LABAM: 'bg-amber-400/85 text-slate-950',
  DHANAM: 'bg-blue-600/85 text-white',
  UTHI: 'bg-teal-500/85 text-slate-950',
  SUGAM: 'bg-sky-400/85 text-slate-950',
  ROGAM: 'bg-rose-600/85 text-white',
  SORAM: 'bg-orange-500/85 text-slate-950',
  VISHAM: 'bg-purple-700/85 text-white',
};

export function computeTimelinePercent(
  timeMs: number,
  startMs: number,
  totalMs: number,
): number {
  if (totalMs <= 0) return 0;
  return Math.max(0, Math.min(100, ((timeMs - startMs) / totalMs) * 100));
}

export const CombinedLiveTimeline: React.FC<CombinedLiveTimelineProps> = ({
  lang,
  timezone,
  nowMs,
  sunrise,
  sunset,
  nextSunrise,
  panchapakshiSlots,
  horaSlots,
  gowriSlots,
}) => {
  if (!sunrise || !sunset || !nextSunrise) {
    return null;
  }

  const startMs = sunrise.getTime();
  const sunsetMs = sunset.getTime();
  const endMs = nextSunrise.getTime();
  const totalMs = endMs - startMs;

  if (totalMs <= 0) return null;

  const isDaytime = nowMs >= startMs && nowMs < sunsetMs;
  const nowPercent = computeTimelinePercent(nowMs, startMs, totalMs);
  const showNowMarker = nowMs >= startMs && nowMs <= endMs;
  const nowLabel = new Date(nowMs).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  });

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
          {/* Shared Time Scale */}
          <div className="mb-1 flex justify-between text-[10px] font-mono text-slate-400">
            <span>{formatTimeInZone(sunrise, timezone, lang, false)}</span>
            <span>{formatTimeInZone(sunset, timezone, lang, false)}</span>
            <span>{formatTimeInZone(nextSunrise, timezone, lang, false)}</span>
          </div>

          {/* Rows Wrapper with Single Vertical Current-Time Line */}
          <div className="relative space-y-2">
            {/* Single Vertical White Current-Time Line */}
            {showNowMarker && (
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-20"
                style={{ left: `${nowPercent}%` }}
              >
                <div className=" -translate-x-1/2 -translate-y-6 rounded bg-white px-1.5 py-0.5 text-[9px] font-bold text-slate-950 shadow whitespace-nowrap">
                  {nowLabel}
                </div>
                <div className="absolute -top-1 -translate-x-1/2 h-2 w-2 rounded-full bg-white" />
                <div className="h-full w-[2px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                <div className="absolute -bottom-1 -translate-x-1/2 h-2 w-2 rounded-full bg-white" />
              </div>
            )}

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
                  return (
                    <div
                      key={`h-${slot.part}-${slot.slotIndex}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className={`absolute top-0 bottom-0 flex items-center justify-center border-r border-slate-950/60 text-[9px] font-semibold truncate px-0.5 ${HORA_COLORS[slot.planet]}`}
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
                      className={`absolute top-0 bottom-0 flex items-center justify-center border-r border-slate-950/60 text-[9px] font-semibold truncate px-0.5 ${GOWRI_COLORS[slot.activityCode] ?? 'bg-slate-700 text-white'}`}
                      title={`${slot.nameTa} (${formatTimeInZone(slot.startAt, timezone, lang, false)} - ${formatTimeInZone(slot.endAt, timezone, lang, false)})`}
                    >
                      {slot.nameTa}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Three Separate Activity Legends */}
      <div className="space-y-1.5 border-t border-slate-800/80 pt-2.5 text-[10px] text-slate-300">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-amber-300 mr-1">
            {lang === 'ta' ? 'பட்சி:' : 'Pakshi:'}
          </span>
          {(Object.keys(PAKSHI_COLORS) as ActivityCode[]).map((code) => (
            <span key={code} className={`rounded px-1.5 py-0.5 ${PAKSHI_COLORS[code]}`}>
              {PAKSHI_SHORT_TA[code]}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-slate-300 mr-1">
            {lang === 'ta' ? 'ஹோரை:' : 'Hora:'}
          </span>
          {(Object.keys(HORA_COLORS) as PlanetCode[]).map((p) => (
            <span key={p} className={`rounded px-1.5 py-0.5 ${HORA_COLORS[p]}`}>
              {HORA_SHORT_TA[p]}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-emerald-300 mr-1">
            {lang === 'ta' ? 'கௌரி:' : 'Gowri:'}
          </span>
          {[
            ['AMIRTHAM', 'அமிர்தம்'],
            ['LABAM', 'லாபம்'],
            ['DHANAM', 'தனம்'],
            ['UTHI', 'உத்தி'],
            ['SUGAM', 'சுகம்'],
            ['ROGAM', 'ரோகம்'],
            ['SORAM', 'சோரம்'],
            ['VISHAM', 'விஷம்'],
          ].map(([code, label]) => (
            <span key={code} className={`rounded px-1.5 py-0.5 ${GOWRI_COLORS[code]}`}>
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
