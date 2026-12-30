import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Moon, Sunrise, Sunset, ShieldAlert, Clock } from 'lucide-react';
import type { BirdCode, Language, LunarPhase } from '../types/panchapakshi';
import {
  ACTIVITY_LABELS,
  BIRD_LABELS,
  LUNAR_PHASE_LABELS,
  PLANET_LABELS,
  WEEKDAY_LABELS,
} from '../i18n/labels';
import type { DailyCalculationBundle } from '../services/calculationOrchestrator';
import { formatTimeInZone } from '../services/solarService';
import {
  findNextGowriSlot,
  type GowriSlot,
} from '../services/gowriEngine';
import { getCurrentHora } from '../services/horaEngine';
import { getDailyKalams } from '../services/tamilCalendarService';
import { getNallaNeramSchedule } from '../services/nallaNeramService';
import { CombinedLiveTimeline } from '../components/CombinedLiveTimeline';
import {
  NAKSHATRA_LIST,
  type PersonalPakshiPrefs,
} from '../services/personalPakshiService';

interface HomeDashboardProps {
  lang: Language;
  bundle: DailyCalculationBundle | null;
  lunarPhase: LunarPhase;
  lunarSource: 'astronomical' | 'manual' | 'unavailable';
  personalBird: BirdCode;
  pakshiPrefs: PersonalPakshiPrefs;
  gowriSlots: GowriSlot[];
  nextDayFirstGowri: GowriSlot | null;
  gowriLoading: boolean;
  gowriError: string | null;
  onToggleLunarPhase: (lp: LunarPhase) => void;
  onNavigate: (tab: 'calendar' | 'panchapakshi' | 'hora' | 'gowri') => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  lang,
  bundle,
  lunarPhase,
  lunarSource,
  personalBird,
  pakshiPrefs,
  gowriSlots,
  nextDayFirstGowri,
  gowriLoading,
  gowriError,
  onToggleLunarPhase,
  onNavigate,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const tz = bundle?.location.timezone ?? 'Asia/Kolkata';
  const weekday = WEEKDAY_LABELS[now.getDay()];
  const formattedDate = now.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: tz,
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: tz,
  });

  const nowMs = now.getTime();
  const currentPakshi = bundle?.panchapakshiSlots.find(
    (s) => nowMs >= s.startAt.getTime() && nowMs < s.endAt.getTime(),
  );
  const nextPakshi = bundle?.panchapakshiSlots.find((s) => s.startAt.getTime() > nowMs);
  const currentHora = getCurrentHora(nowMs, bundle?.horaSlots ?? []);
  const nextHora = bundle?.horaSlots.find((h) => h.startAt.getTime() > nowMs);
  const currentGowri = gowriSlots.find(
    (g) => nowMs >= g.startAt.getTime() && nowMs < g.endAt.getTime(),
  );
  const nextGowri = findNextGowriSlot(gowriSlots, nowMs, nextDayFirstGowri);
  const kalams = getDailyKalams(
    bundle?.solar.sunrise ?? null,
    bundle?.solar.sunset ?? null,
    bundle?.weekdayIndex ?? now.getDay(),
    tz,
    lang,
  );
  const nallaNeram = getNallaNeramSchedule(bundle?.weekdayIndex ?? now.getDay());

  return (
    <div className="space-y-4">
      {/* Location & Live Clock Header */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-[#0F172A] to-[#0B1124] p-4 shadow-lg"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-amber-400">
              <MapPin className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? bundle?.location.name_ta : bundle?.location.name}</span>
            </div>
            <p className="mt-1 text-2xl font-bold tracking-tight text-white tabular-nums">
              {formattedTime}
            </p>
            <p className="text-xs text-slate-400">
              {formattedDate} • {lang === 'ta' ? weekday.ta : weekday.en}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onToggleLunarPhase(lunarPhase === 'valarpirai' ? 'theipirai' : 'valarpirai')
            }
            className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-right hover:bg-amber-500/20"
          >
            <div className="flex items-center justify-end gap-1 text-[11px] text-amber-300">
              <Moon className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'பிறை' : 'Lunar'}</span>
            </div>
            <p className="text-xs font-semibold text-amber-100">
              {lang === 'ta' ? LUNAR_PHASE_LABELS[lunarPhase].ta : LUNAR_PHASE_LABELS[lunarPhase].en}
            </p>
            <p className="text-[9px] text-amber-300/70">
              {lunarSource === 'manual'
                ? lang === 'ta'
                  ? 'கைமுறை'
                  : 'Manual'
                : lunarSource === 'astronomical'
                  ? lang === 'ta'
                    ? 'வானியல்'
                    : 'Auto'
                  : 'Unavailable'}
            </p>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3 text-xs">
          <div className="flex items-center gap-2 rounded-xl bg-slate-900/60 px-3 py-2">
            <Sunrise className="h-4 w-4 text-amber-400" />
            <div>
              <p className="text-[10px] text-slate-400">{lang === 'ta' ? 'சூரிய உதயம்' : 'Sunrise'}</p>
              <p className="font-semibold text-slate-100">
                {formatTimeInZone(bundle?.solar.sunrise ?? null, tz, lang)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-900/60 px-3 py-2">
            <Sunset className="h-4 w-4 text-orange-400" />
            <div>
              <p className="text-[10px] text-slate-400">{lang === 'ta' ? 'சூரிய அஸ்தமனம்' : 'Sunset'}</p>
              <p className="font-semibold text-slate-100">
                {formatTimeInZone(bundle?.solar.sunset ?? null, tz, lang)}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Prominent CURRENT STATUS Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-amber-400/30 bg-[#0F172A] p-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              {lang === 'ta' ? 'தற்போதைய நிலை' : 'CURRENT STATUS'}
            </span>
            <p className="text-[11px] text-slate-400">
              {pakshiPrefs.method === 'nakshatra'
                ? (() => {
                    const n = NAKSHATRA_LIST.find((x) => x.id === pakshiPrefs.nakshatraId);
                    return n ? (lang === 'ta' ? `நட்சத்திரம்: ${n.ta}` : `Star: ${n.en}`) : '';
                  })()
                : `${lang === 'ta' ? 'அட்சரப் பட்சி' : 'Akshara'}: ${pakshiPrefs.aksharaLetter}${pakshiPrefs.aksharaName ? ` (${pakshiPrefs.aksharaName})` : ''}`}
            </p>
          </div>
          <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
            {BIRD_LABELS[personalBird].ta} • {BIRD_LABELS[personalBird].en.split(' ')[0]}
          </span>
        </div>

        {/* Three Equal Columns: Panchapakshi | Hora | Gowri */}
        <div className="mt-3 grid grid-cols-3 divide-x divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/70">
          {/* Column 1: Panchapakshi */}
          <div className="p-2.5">
            <p className="text-[10px] text-slate-400">
              {lang === 'ta' ? 'பட்சி தொழில்' : 'Bird Activity'}
            </p>
            <p className="mt-1 text-sm font-bold text-amber-300">
              {currentPakshi
                ? lang === 'ta'
                  ? ACTIVITY_LABELS[currentPakshi.activity].ta
                  : ACTIVITY_LABELS[currentPakshi.activity].en
                : '—'}
            </p>
          </div>

          {/* Column 2: Hora */}
          <div className="p-2.5">
            <p className="text-[10px] text-slate-400">
              {lang === 'ta' ? 'தற்போதைய ஹோரை' : 'Current Hora'}
            </p>
            <p className="mt-1 text-sm font-bold text-slate-100">
              {currentHora
                ? lang === 'ta'
                  ? PLANET_LABELS[currentHora.planet].ta
                  : PLANET_LABELS[currentHora.planet].en
                : '—'}
            </p>
          </div>

          {/* Column 3: Gowri */}
          <div
            onClick={() => onNavigate('gowri')}
            className="cursor-pointer p-2.5 hover:bg-slate-800/40 transition-colors"
          >
            <p className="text-[10px] text-slate-400">
              {lang === 'ta' ? 'தற்போதைய கௌரி' : 'Current Gowri'}
            </p>
            <p className="mt-1 text-sm font-bold text-emerald-300">
              {currentGowri
                ? lang === 'ta'
                  ? currentGowri.nameTa
                  : currentGowri.nameEn
                : gowriLoading
                  ? '...'
                  : gowriError
                    ? '!'
                    : '—'}
            </p>
          </div>
        </div>

        {gowriError && (
          <div className="mt-2 rounded-lg border border-rose-500/30 bg-rose-950/30 px-2.5 py-1.5 text-[11px] text-rose-300">
            {gowriError}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <ShieldAlert
              className={`h-4 w-4 ${currentPakshi?.isPadupakshi ? 'text-rose-400' : 'text-emerald-400'}`}
            />
            <span>{lang === 'ta' ? 'படுபட்சி நிலை' : 'Padupakshi Status'}</span>
          </div>
          <span
            className={`font-semibold ${currentPakshi?.isPadupakshi ? 'text-rose-400' : 'text-emerald-400'}`}
          >
            {currentPakshi?.isPadupakshi
              ? lang === 'ta'
                ? 'ஆம் (தவிர்க்கவும்)'
                : 'Active (Avoid)'
              : lang === 'ta'
                ? 'இல்லை'
                : 'Clear'}
          </span>
        </div>

        {/* Daily Timings Section (Inside Main Card) */}
        <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {lang === 'ta' ? 'தினசரி நேரங்கள்' : 'Daily Timings'}
          </p>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-xl border border-red-500/25 bg-red-950/25 px-2.5 py-2">
              <p className="text-[10px] text-red-300">
                {lang === 'ta' ? 'ராகு காலம்' : 'Rahu Kalam'}
              </p>
              <p className="mt-0.5 font-mono font-semibold text-red-200">{kalams.rahuKalam}</p>
            </div>
            <div className="rounded-xl border border-red-500/25 bg-red-950/25 px-2.5 py-2">
              <p className="text-[10px] text-red-300">
                {lang === 'ta' ? 'எமகண்டம்' : 'Yamagandam'}
              </p>
              <p className="mt-0.5 font-mono font-semibold text-red-200">{kalams.yamagandam}</p>
            </div>
            <div className="rounded-xl border border-amber-500/25 bg-amber-950/25 px-2.5 py-2">
              <p className="text-[10px] text-amber-300">
                {lang === 'ta' ? 'குளிகை' : 'Gulikai'}
              </p>
              <p className="mt-0.5 font-mono font-semibold text-amber-200">{kalams.gulikai}</p>
            </div>
            <div className="rounded-xl border border-green-500/25 bg-green-950/25 px-2.5 py-2">
              <p className="text-[10px] text-green-300">
                {lang === 'ta' ? 'நல்ல நேரம்' : 'Nalla Neram'}
              </p>
              {nallaNeram.verification_status === 'verified' ? (
                <>
                  <p className="mt-0.5 font-mono text-[10px] font-semibold text-green-200">
                    {lang === 'ta' ? 'காலை:' : 'AM:'} {nallaNeram.morning_start} –{' '}
                    {nallaNeram.morning_end}
                  </p>
                  <p className="font-mono text-[10px] font-semibold text-green-200">
                    {lang === 'ta' ? 'மாலை:' : 'PM:'} {nallaNeram.evening_start} –{' '}
                    {nallaNeram.evening_end}
                  </p>
                </>
              ) : (
                <p className="mt-0.5 font-mono text-[10px] font-semibold text-green-200/75">
                  {lang === 'ta' ? 'தகவல் கிடைக்கவில்லை' : 'Not available'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Next Changes Section */}
        <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {lang === 'ta' ? 'அடுத்த மாற்றங்கள்' : 'Next Changes'}
          </p>

          <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 text-amber-200">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'ta' ? 'அடுத்த மாற்றம்' : 'Next Pakshi'}</span>
            </div>
            <span className="font-semibold text-amber-300">
              {nextPakshi
                ? `${lang === 'ta' ? ACTIVITY_LABELS[nextPakshi.activity].ta : ACTIVITY_LABELS[nextPakshi.activity].en} @ ${formatTimeInZone(nextPakshi.startAt, tz, lang)}`
                : '--:--'}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 text-amber-200">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'ta' ? 'அடுத்த ஹோரை' : 'Next Hora'}</span>
            </div>
            <span className="font-semibold text-amber-300">
              {nextHora
                ? `${lang === 'ta' ? PLANET_LABELS[nextHora.planet].ta : PLANET_LABELS[nextHora.planet].en} @ ${formatTimeInZone(nextHora.startAt, tz, lang)}`
                : '--:--'}
            </span>
          </div>

          <div
            onClick={() => onNavigate('gowri')}
            className="cursor-pointer flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs hover:bg-amber-500/10"
          >
            <div className="flex items-center gap-2 text-amber-200">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'ta' ? 'அடுத்த கௌரி' : 'Next Gowri'}</span>
            </div>
            <span className="font-semibold text-amber-300">
              {nextGowri
                ? `${lang === 'ta' ? nextGowri.nameTa : nextGowri.nameEn} @ ${formatTimeInZone(nextGowri.startAt, tz, lang)}`
                : '--:--'}
            </span>
          </div>
        </div>
      </motion.section>
      {/* Combined Live Timeline (Pakshi, Hora, Gowri) */}
      <CombinedLiveTimeline
        lang={lang}
        timezone={tz}
        nowMs={nowMs}
        sunrise={bundle?.solar.sunrise ?? null}
        sunset={bundle?.solar.sunset ?? null}
        nextSunrise={bundle?.solar.nextSunrise ?? null}
        panchapakshiSlots={bundle?.panchapakshiSlots ?? []}
        horaSlots={bundle?.horaSlots ?? []}
        gowriSlots={gowriSlots}
      />
    </div>
  );
};
