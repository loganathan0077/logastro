import React, { useState } from 'react';
import { Calendar as CalendarIcon, Sun, Moon } from 'lucide-react';
import type { DayPart, Language, LunarPhase } from '../types/panchapakshi';
import {
  ACTIVITY_LABELS,
  BIRD_LABELS,
  LUNAR_PHASE_LABELS,
  PLANET_LABELS,
  WEEKDAY_LABELS,
} from '../i18n/labels';
import type { DailyCalculationBundle } from '../services/calculationOrchestrator';
import { getGowriBadgeStyle, type GowriSlot } from '../services/gowriEngine';
import { formatTimeInZone } from '../services/solarService';
import { MonthlyCalendar } from '../components/MonthlyCalendar';
import { getDailyKalams, getTamilDate } from '../services/tamilCalendarService';
import { getNallaNeramSchedule } from '../services/nallaNeramService';
import {
  EVENT_CATEGORY_META,
  getBuiltInEventsForDate,
} from '../services/calendarEventsService';

interface DailyCalendarPageProps {
  lang: Language;
  bundle: DailyCalculationBundle | null;
  gowriSlots: GowriSlot[];
  selectedDate: string;
  onChangeDate: (d: string) => void;
  lunarPhase: LunarPhase;
  onChangeLunarPhase: (lp: LunarPhase) => void;
}

export const DailyCalendarPage: React.FC<DailyCalendarPageProps> = ({
  lang,
  bundle,
  gowriSlots,
  selectedDate,
  onChangeDate,
  lunarPhase,
  onChangeLunarPhase,
}) => {
  const [part, setPart] = useState<DayPart>('day');
  const tz = bundle?.location.timezone ?? 'Asia/Kolkata';
  const nowMs = Date.now();

  const pakshiRows = (bundle?.panchapakshiSlots ?? []).filter((s) => s.part === part);
  const horaRows = (bundle?.horaSlots ?? []).filter((h) => h.part === part);
  const gowriRows = gowriSlots.filter((g) => g.part === part);

  const lat = bundle?.location.latitude ?? 11.0168;
  const lng = bundle?.location.longitude ?? 76.9558;
  const tamilDate = getTamilDate(selectedDate, lat, lng);
  const [y, m, d] = selectedDate.split('-').map(Number);
  const weekdayIdx = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
  const weekday = WEEKDAY_LABELS[weekdayIdx];
  const kalams = getDailyKalams(
    bundle?.solar.sunrise ?? null,
    bundle?.solar.sunset ?? null,
    weekdayIdx,
    tz,
    lang,
  );
  const nallaNeram = getNallaNeramSchedule(weekdayIdx);
  const dayPadupakshi = (bundle?.panchapakshiSlots ?? []).some(
    (s) => s.part === 'day' && s.isPadupakshi,
  );
  const nightPadupakshi = (bundle?.panchapakshiSlots ?? []).some(
    (s) => s.part === 'night' && s.isPadupakshi,
  );
  const birdCode = bundle?.birdCode ?? 'vallooru';
  const dayAdhikara = (bundle?.panchapakshiSlots ?? []).some(
    (s) => s.part === 'day' && s.isAdhikaraPakshi,
  );
  const nightAdhikara = (bundle?.panchapakshiSlots ?? []).some(
    (s) => s.part === 'night' && s.isAdhikaraPakshi,
  );
  const dayEvents = getBuiltInEventsForDate(selectedDate, lat, lng);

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

      {/* Monthly Gregorian + Tamil Calendar */}
      <MonthlyCalendar
        selectedDate={selectedDate}
        onSelectDate={onChangeDate}
        latitude={lat}
        longitude={lng}
        timezone={tz}
      />

      {/* Selected Date Panchangam Summary */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-amber-300">
            {tamilDate.tamilYear} • {tamilDate.tamilMonth} {tamilDate.tamilDay}
          </span>
          <span className="text-slate-400">
            {selectedDate} • {lang === 'ta' ? weekday.ta : weekday.en}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
          <div className="rounded-lg bg-slate-900/70 p-2">
            <p className="text-slate-400">{lang === 'ta' ? 'சூரிய உதயம்' : 'Sunrise'}</p>
            <p className="font-mono font-semibold text-amber-300">
              {formatTimeInZone(bundle?.solar.sunrise ?? null, tz, lang)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-2">
            <p className="text-slate-400">{lang === 'ta' ? 'சூரிய அஸ்தமனம்' : 'Sunset'}</p>
            <p className="font-mono font-semibold text-orange-300">
              {formatTimeInZone(bundle?.solar.sunset ?? null, tz, lang)}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
          <div className="rounded-lg bg-slate-900/70 p-2">
            <p className="text-slate-400">{lang === 'ta' ? 'ராகு காலம்' : 'Rahu Kalam'}</p>
            <p className="font-mono text-rose-300">{kalams.rahuKalam}</p>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-2">
            <p className="text-slate-400">{lang === 'ta' ? 'எமகண்டம்' : 'Yamagandam'}</p>
            <p className="font-mono text-orange-300">{kalams.yamagandam}</p>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-2">
            <p className="text-slate-400">{lang === 'ta' ? 'குளிகை' : 'Gulikai'}</p>
            <p className="font-mono text-emerald-300">{kalams.gulikai}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
          <div className="rounded-lg border border-green-500/25 bg-green-950/20 p-2">
            <p className="text-green-300">{lang === 'ta' ? 'நல்ல நேரம்' : 'Nalla Neram'}</p>
            {nallaNeram.verification_status === 'verified' ? (
              <>
                <p className="font-mono text-[10px] text-green-200">
                  {lang === 'ta' ? 'காலை:' : 'AM:'} {nallaNeram.morning_start} –{' '}
                  {nallaNeram.morning_end}
                </p>
                <p className="font-mono text-[10px] text-green-200">
                  {lang === 'ta' ? 'மாலை:' : 'PM:'} {nallaNeram.evening_start} –{' '}
                  {nallaNeram.evening_end}
                </p>
              </>
            ) : (
              <p className="font-mono text-[10px] text-green-200/75">
                {lang === 'ta' ? 'தகவல் கிடைக்கவில்லை' : 'Not available'}
              </p>
            )}
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2">
            <p className="text-slate-400">
              {lang === 'ta' ? 'பட்சி நிலை' : 'Pakshi Status'} ({BIRD_LABELS[birdCode].ta})
            </p>
            <p
              className={`font-semibold ${
                dayPadupakshi
                  ? 'text-rose-400'
                  : dayAdhikara
                    ? 'text-emerald-400'
                    : 'text-slate-400'
              }`}
            >
              {lang === 'ta' ? 'பகல்:' : 'Day:'}{' '}
              {dayPadupakshi
                ? lang === 'ta'
                  ? 'படுபட்சி'
                  : 'Padupakshi'
                : dayAdhikara
                  ? lang === 'ta'
                    ? 'அரசு'
                    : 'Arasu'
                  : lang === 'ta'
                    ? 'இல்லை'
                    : 'None'}
            </p>
            <p
              className={`font-semibold ${
                nightPadupakshi
                  ? 'text-rose-400'
                  : nightAdhikara
                    ? 'text-emerald-400'
                    : 'text-slate-400'
              }`}
            >
              {lang === 'ta' ? 'இரவு:' : 'Night:'}{' '}
              {nightPadupakshi
                ? lang === 'ta'
                  ? 'படுபட்சி'
                  : 'Padupakshi'
                : nightAdhikara
                  ? lang === 'ta'
                    ? 'அரசு'
                    : 'Arasu'
                  : lang === 'ta'
                    ? 'இல்லை'
                    : 'None'}
            </p>
          </div>
        </div>
        {dayEvents.length > 0 && (
          <div className="space-y-1.5 border-t border-slate-800 pt-2">
            {dayEvents.map((ev) => (
              <div
                key={ev.id}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] ${EVENT_CATEGORY_META[ev.category].badgeClass}`}
              >
                <span className="font-semibold">
                  {lang === 'ta' ? ev.titleTa : ev.titleEn}
                </span>
                <span className="text-[10px] opacity-80">
                  {lang === 'ta'
                    ? EVENT_CATEGORY_META[ev.category].ta
                    : EVENT_CATEGORY_META[ev.category].en}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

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

      {/* Gowri Panchangam (8 Slots) */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
        <h3 className="text-sm font-semibold text-amber-300">
          {part === 'day'
            ? lang === 'ta'
              ? 'பகல் கௌரி (8)'
              : 'Daytime Gowri (8)'
            : lang === 'ta'
              ? 'இரவு கௌரி (8)'
              : 'Nighttime Gowri (8)'}
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-1.5">
          {gowriRows.map((g) => {
            const isActive = nowMs >= g.startAt.getTime() && nowMs < g.endAt.getTime();
            return (
              <div
                key={`gowri-${g.part}-${g.slotIndex}`}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${getGowriBadgeStyle(
                  g.activityCode,
                )} ${isActive ? 'ring-2 ring-amber-400' : ''}`}
              >
                <span className="font-mono text-[11px] opacity-90">
                  {formatTimeInZone(g.startAt, tz, lang)} – {formatTimeInZone(g.endAt, tz, lang)}
                </span>
                <span className="font-semibold">
                  {lang === 'ta' ? g.nameTa : g.nameEn}{' '}
                  <span className="text-[10px] font-normal opacity-75">
                    ({lang === 'ta' ? g.nameEn : g.nameTa})
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
