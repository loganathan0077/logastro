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
  formatGowriCountdown,
  getGowriBadgeStyle,
  type GowriSlot,
} from '../services/gowriEngine';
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
  const currentHora = bundle?.horaSlots.find(
    (h) => nowMs >= h.startAt.getTime() && nowMs < h.endAt.getTime(),
  );
  const nextHora = bundle?.horaSlots.find((h) => h.startAt.getTime() > nowMs);
  const currentGowri = gowriSlots.find(
    (g) => nowMs >= g.startAt.getTime() && nowMs < g.endAt.getTime(),
  );
  const nextGowri = findNextGowriSlot(gowriSlots, nowMs, nextDayFirstGowri);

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

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <p className="text-[11px] text-slate-400">
              {lang === 'ta' ? 'பட்சி தொழில்' : 'Bird Activity'}
            </p>
            <p className="mt-1 text-lg font-bold text-amber-300">
              {currentPakshi
                ? lang === 'ta'
                  ? ACTIVITY_LABELS[currentPakshi.activity].ta
                  : ACTIVITY_LABELS[currentPakshi.activity].en
                : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <p className="text-[11px] text-slate-400">
              {lang === 'ta' ? 'தற்போதைய ஹோரை' : 'Current Hora'}
            </p>
            <p className="mt-1 text-lg font-bold text-slate-100">
              {currentHora
                ? lang === 'ta'
                  ? PLANET_LABELS[currentHora.planet].ta
                  : PLANET_LABELS[currentHora.planet].en
                : '—'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-xs">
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

        <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-amber-200">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>{lang === 'ta' ? 'அடுத்த மாற்றம்' : 'Next Transition'}</span>
          </div>
          <span className="font-semibold text-amber-300">
            {nextPakshi
              ? `${lang === 'ta' ? ACTIVITY_LABELS[nextPakshi.activity].ta : ACTIVITY_LABELS[nextPakshi.activity].en} @ ${formatTimeInZone(nextPakshi.startAt, tz, lang)}`
              : '--:--'}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-amber-200">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>{lang === 'ta' ? 'அடுத்த ஹோரை' : 'Next Hora'}</span>
          </div>
          <span className="font-semibold text-amber-300">
            {nextHora
              ? `${lang === 'ta' ? PLANET_LABELS[nextHora.planet].ta : PLANET_LABELS[nextHora.planet].en} @ ${formatTimeInZone(nextHora.startAt, tz, lang)}`
              : '--:--'}
          </span>
        </div>
      </motion.section>

      {/* Gowri Panchangam Card (Current & Next) */}
      <motion.section
        initial={{ opacity: 0, y: 11 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        onClick={() => onNavigate('gowri')}
        className="cursor-pointer rounded-2xl border border-amber-500/25 bg-[#0F172A] p-4 shadow-lg space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            {lang === 'ta' ? 'கௌரி பஞ்சாங்கம்' : 'Gowri Panchangam'}
          </span>
          <span className="text-[11px] text-amber-300/80">
            {lang === 'ta' ? 'விவரம் →' : 'Details →'}
          </span>
        </div>

        {/* Current Gowri */}
        <div
          className={`rounded-xl border p-3 ${
            currentGowri ? getGowriBadgeStyle(currentGowri.activityCode) : 'border-slate-800 bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] uppercase opacity-85">
            <span>{lang === 'ta' ? 'தற்போதைய கௌரி' : 'Current Gowri'}</span>
            {currentGowri && <span>{currentGowri.classification}</span>}
          </div>
          {currentGowri ? (
            <div className="mt-1 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-base font-bold">
                  {lang === 'ta' ? currentGowri.nameTa : currentGowri.nameEn}{' '}
                  <span className="text-xs font-normal opacity-80">
                    ({lang === 'ta' ? currentGowri.nameEn : currentGowri.nameTa})
                  </span>
                </p>
                <span className="text-xs">{'⭐'.repeat(Math.max(1, currentGowri.rating))}</span>
              </div>
              <p className="font-mono text-xs opacity-90">
                {formatTimeInZone(currentGowri.startAt, tz, lang)} –{' '}
                {formatTimeInZone(currentGowri.endAt, tz, lang)}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-xs opacity-75">
              {lang === 'ta' ? 'கௌரி தகவல் ஏற்றப்படுகிறது...' : 'Loading Gowri...'}
            </p>
          )}
        </div>

        {/* Next Gowri */}
        <div
          className={`rounded-xl border p-3 ${
            nextGowri ? getGowriBadgeStyle(nextGowri.activityCode) : 'border-slate-800 bg-slate-900/60'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] uppercase opacity-85">
            <span>{lang === 'ta' ? 'அடுத்த கௌரி' : 'Next Gowri'}</span>
            {nextGowri && <span>{nextGowri.classification}</span>}
          </div>
          {nextGowri ? (
            <div className="mt-1 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-base font-bold">
                  {lang === 'ta' ? nextGowri.nameTa : nextGowri.nameEn}{' '}
                  <span className="text-xs font-normal opacity-80">
                    ({lang === 'ta' ? nextGowri.nameEn : nextGowri.nameTa})
                  </span>
                </p>
                <span className="text-xs">{'⭐'.repeat(Math.max(1, nextGowri.rating))}</span>
              </div>
              <p className="font-mono text-xs opacity-90">
                {formatTimeInZone(nextGowri.startAt, tz, lang)} –{' '}
                {formatTimeInZone(nextGowri.endAt, tz, lang)}
              </p>
              <p className="text-xs font-medium opacity-90">
                {formatGowriCountdown(nextGowri.startAt.getTime(), nowMs, lang)}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-xs opacity-75">
              {lang === 'ta' ? 'கௌரி தகவல் ஏற்றப்படுகிறது...' : 'Loading Gowri...'}
            </p>
          )}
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
