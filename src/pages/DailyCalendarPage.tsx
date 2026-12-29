import React, { useState } from 'react';
import { Calendar as CalendarIcon, Sun, Moon } from 'lucide-react';
import type { DayPart, Language, LunarPhase } from '../types/panchapakshi';
import { ACTIVITY_LABELS, LUNAR_PHASE_LABELS, PLANET_LABELS } from '../i18n/labels';
import type { DailyCalculationBundle } from '../services/calculationOrchestrator';
import { formatTimeInZone } from '../services/solarService';

interface DailyCalendarPageProps {
  lang: Language;
  bundle: DailyCalculationBundle | null;
  selectedDate: string;
  onChangeDate: (d: string) => void;
  lunarPhase: LunarPhase;
  onChangeLunarPhase: (lp: LunarPhase) => void;
}

export const DailyCalendarPage: React.FC<DailyCalendarPageProps> = ({
  lang,
  bundle,
  selectedDate,
  onChangeDate,
  lunarPhase,
  onChangeLunarPhase,
}) => {
  const [part, setPart] = useState<DayPart>('day');
  const tz = bundle?.location.timezone ?? 'Asia/Kolkata';

  const pakshiRows = (bundle?.panchapakshiSlots ?? []).filter((s) => s.part === part);
  const horaRows = (bundle?.horaSlots ?? []).filter((h) => h.part === part);

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-amber-300">
          {lang === 'ta' ? 'தினசரி அட்டவணை' : 'Daily Schedule'}
        </h2>
        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0F172A] px-2.5 py-1.5">
          <CalendarIcon className="h-4 w-4 text-amber-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onChangeDate(e.target.value)}
            className="bg-transparent text-xs text-slate-200 focus:outline-none"
          />
        </div>
      </header>

      {/* Lunar Phase & Day/Night Toggle */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex rounded-xl border border-slate-800 bg-[#0F172A] p-1">
          {(['day', 'night'] as DayPart[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPart(p)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                part === p ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
              }`}
            >
              {p === 'day' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{p === 'day' ? (lang === 'ta' ? 'பகல்' : 'Day') : lang === 'ta' ? 'இரவு' : 'Night'}</span>
            </button>
          ))}
        </div>

        <div className="flex rounded-xl border border-slate-800 bg-[#0F172A] p-1">
          {(['valarpirai', 'theipirai'] as LunarPhase[]).map((lp) => (
            <button
              key={lp}
              type="button"
              onClick={() => onChangeLunarPhase(lp)}
              className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                lunarPhase === lp ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
              }`}
            >
              {lang === 'ta'
                ? LUNAR_PHASE_LABELS[lp].ta
                : lp === 'valarpirai'
                  ? 'Valarpirai'
                  : 'Theipirai'}
            </button>
          ))}
        </div>
      </div>

      {/* Panchapakshi 5 Slots */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
        <h3 className="text-sm font-semibold text-amber-300">
          {part === 'day'
            ? lang === 'ta'
              ? 'A. பகல் பஞ்சபட்சி அட்டவணை'
              : 'A. Daytime Panchapakshi'
            : lang === 'ta'
              ? 'B. இரவு பஞ்சபட்சி அட்டவணை'
              : 'B. Nighttime Panchapakshi'}
        </h3>
        <div className="mt-3 space-y-2">
          {pakshiRows.map((row) => {
            const badgeColor =
              row.finalStatus === 'padupakshi'
                ? 'border-rose-500/30 bg-rose-950/30 text-rose-300'
                : row.finalStatus === 'adhikara_arasu'
                  ? 'border-amber-400/30 bg-amber-950/30 text-amber-300'
                  : row.finalStatus === 'ordinary_arasu'
                    ? 'border-emerald-500/30 bg-emerald-950/25 text-emerald-300'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300';

            return (
              <div
                key={`${row.part}-${row.slotIndex}`}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs ${badgeColor}`}
              >
                <span className="font-mono text-[11px]">
                  {formatTimeInZone(row.startAt, tz, lang)} – {formatTimeInZone(row.endAt, tz, lang)}
                </span>
                <span className="font-semibold">
                  {lang === 'ta' ? ACTIVITY_LABELS[row.activity].ta : ACTIVITY_LABELS[row.activity].en}
                </span>
                <span className="text-[10px] uppercase">
                  {row.isPadupakshi
                    ? lang === 'ta'
                      ? 'படுபட்சி'
                      : 'Padupakshi'
                    : row.isAdhikaraPakshi
                      ? lang === 'ta'
                        ? 'அதிகார'
                        : 'Adhikara'
                      : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hora 12 Slots */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
        <h3 className="text-sm font-semibold text-slate-200">
          {part === 'day'
            ? lang === 'ta'
              ? 'பகல் ஹோரை (12)'
              : 'Daytime Hora (12)'
            : lang === 'ta'
              ? 'இரவு ஹோரை (12)'
              : 'Nighttime Hora (12)'}
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-1.5">
          {horaRows.map((h) => (
            <div
              key={`${h.part}-${h.slotIndex}`}
              className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-2 text-xs"
            >
              <span className="font-mono text-[11px] text-slate-400">
                {formatTimeInZone(h.startAt, tz, lang)} – {formatTimeInZone(h.endAt, tz, lang)}
              </span>
              <span className={h.isSubha ? 'font-semibold text-emerald-300' : 'text-slate-300'}>
                {lang === 'ta' ? PLANET_LABELS[h.planet].ta : PLANET_LABELS[h.planet].en}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
