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
import {
  calculateAllBirdsIntervals,
  getAllBirdsCurrentActivity,
  getAllBirdsFullDayClassifications,
  type AllBirdsSlotsMap,
} from '../services/panchapakshiEngine';
import { getDailyKalams } from '../services/tamilCalendarService';
import { calculateNallaNeram } from '../services/nallaNeramEngine';
import { CombinedLiveTimeline } from '../components/CombinedLiveTimeline';
import {
  getPakshiRelationships,
  NAKSHATRA_LIST,
  type PersonalPakshiPrefs,
} from '../services/personalPakshiService';
import { getSarakaliForDate } from '../services/sarakaliService';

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
  hideNextChanges?: boolean;
  neramKuriMode?: boolean;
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
  hideNextChanges = false,
  neramKuriMode = false,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [inspectedMs, setInspectedMs] = useState<number | null>(null);
  const [yantraError, setYantraError] = useState(false);
  const [allBirdsSlots, setAllBirdsSlots] = useState<AllBirdsSlotsMap | null>(null);
  const [allBirdsLoading, setAllBirdsLoading] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!bundle?.solar.sunrise || !bundle?.solar.sunset || !bundle?.solar.nextSunrise) {
      setAllBirdsSlots(null);
      return;
    }
    let cancelled = false;
    setAllBirdsLoading(true);
    calculateAllBirdsIntervals({
      sunrise: bundle.solar.sunrise,
      sunset: bundle.solar.sunset,
      nextSunrise: bundle.solar.nextSunrise,
      weekdayIndex: bundle.weekdayIndex,
      lunarPhase,
    })
      .then((res) => {
        if (!cancelled) {
          setAllBirdsSlots(res);
        }
      })
      .catch((err) => {
        console.error('Failed to load all-birds Panchapakshi status:', err);
        if (!cancelled) {
          setAllBirdsSlots(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAllBirdsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    bundle?.solar.sunrise?.getTime(),
    bundle?.solar.sunset?.getTime(),
    bundle?.solar.nextSunrise?.getTime(),
    bundle?.weekdayIndex,
    lunarPhase,
  ]);

  const tz = bundle?.location.timezone ?? 'Asia/Kolkata';
  const refDate =
    neramKuriMode && bundle?.solar.sunrise
      ? bundle.solar.sunrise
      : now;
  const weekday = WEEKDAY_LABELS[refDate.getDay()];
  const formattedDate = refDate.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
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

  const nowMs =
    neramKuriMode && inspectedMs !== null
      ? inspectedMs
      : neramKuriMode && bundle?.solar.sunrise
        ? bundle.solar.sunrise.getTime()
        : now.getTime();
  const allBirdsCurrent = getAllBirdsCurrentActivity(allBirdsSlots, nowMs);
  const { adhikaraDay, adhikaraNight, paduDay, paduNight } =
    getAllBirdsFullDayClassifications(allBirdsSlots);

  const formatBirdList = (birds: BirdCode[]) =>
    birds.length > 0
      ? birds.map((b) => (lang === 'ta' ? BIRD_LABELS[b].ta : BIRD_LABELS[b].en)).join(', ')
      : lang === 'ta'
        ? 'இல்லை'
        : 'None';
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
  const nallaNeram = calculateNallaNeram(bundle?.weekdayIndex ?? now.getDay());
  const relationships = getPakshiRelationships(personalBird, lunarPhase);
  const sarakali = getSarakaliForDate(bundle?.solar.sunrise ?? now, lunarPhase);
  const tomorrowAstroDate =
    bundle?.solar.nextSunrise ??
    new Date((bundle?.solar.sunrise ?? now).getTime() + 86400000);
  const tomorrowSarakali = getSarakaliForDate(tomorrowAstroDate, lunarPhase);

  return (
    <div className="space-y-4">
      {!neramKuriMode && !yantraError && (
        <div className="flex justify-center">
          <img
            src="/images/kaala-chakram-yantra.jpg"
            alt="காலச்சக்கரம்"
            loading="eager"
            decoding="async"
            onError={() => setYantraError(true)}
            className="w-full max-w-[260px] sm:max-w-[300px] aspect-square object-contain rounded-2xl border border-amber-500/20 bg-[#050A1F] shadow-lg"
          />
        </div>
      )}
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
            {!neramKuriMode && (
              <p className="mt-1 text-2xl font-bold tracking-tight text-white tabular-nums">
                {formattedTime}
              </p>
            )}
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

        {/* Sarakali (சரகலை) Traditional Indication */}
        <div
          className="mt-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs"
          title={lang === 'ta' ? sarakali.descriptionTa : sarakali.descriptionEn}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-amber-300">
              {lang === 'ta' ? 'சரகலை' : 'Sarakali'}
            </span>
            <div className="text-right">
              <p className="font-semibold text-amber-100">
                <span aria-hidden="true" className="mr-1">
                  {sarakali.symbol}
                </span>
                {lang === 'ta' ? sarakali.nameTa : sarakali.nameEn}
              </p>
              <p className="text-[10px] text-slate-400">
                {lang === 'ta' ? sarakali.nostrilTa : sarakali.nostrilEn}
              </p>
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between border-t border-amber-500/15 pt-1.5">
            <span className="text-[11px] font-medium text-amber-300/90">
              நாளைய சரகலை
            </span>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-amber-100">
                {tomorrowSarakali.nameTa}
              </p>
              <p className="text-[10px] text-slate-400">
                {tomorrowSarakali.nostrilTa}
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
            {!neramKuriMode && (
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                {lang === 'ta' ? 'தற்போதைய நிலை' : 'CURRENT STATUS'}
              </span>
            )}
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
              {neramKuriMode
                ? lang === 'ta'
                  ? 'ஹோரை'
                  : 'Hora'
                : lang === 'ta'
                  ? 'தற்போதைய ஹோரை'
                  : 'Current Hora'}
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
              {neramKuriMode
                ? lang === 'ta'
                  ? 'கௌரி'
                  : 'Gowri'
                : lang === 'ta'
                  ? 'தற்போதைய கௌரி'
                  : 'Current Gowri'}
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
              <p className="mt-0.5 font-mono text-[10px] font-semibold text-green-200">
                {lang === 'ta' ? 'காலை:' : 'AM:'} {nallaNeram.morningStart} –{' '}
                {nallaNeram.morningEnd}
              </p>
              {nallaNeram.eveningStart && nallaNeram.eveningEnd && (
                <p className="font-mono text-[10px] font-semibold text-green-200">
                  {lang === 'ta' ? 'மாலை:' : 'PM:'} {nallaNeram.eveningStart} –{' '}
                  {nallaNeram.eveningEnd}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Next Changes Section */}
        {!hideNextChanges && (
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
        )}
      </motion.section>

      {/* Five-Bird Pancha Pakshi Current Activity Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-3.5 shadow-lg"
      >
        <div className="mb-2.5 flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold tracking-wide text-amber-400">
              {neramKuriMode
                ? lang === 'ta'
                  ? 'பஞ்சபட்சி அப்போதைய நிலை'
                  : 'Pancha Pakshi Status (Selected Time)'
                : lang === 'ta'
                  ? 'பஞ்சபட்சி தற்போதைய நிலை'
                  : 'Pancha Pakshi Current Status'}
            </h2>
            {lang === 'ta' && (
              <p className="text-[10px] text-slate-400">Pancha Pakshi Current Status</p>
            )}
          </div>
          {allBirdsLoading && (
            <span className="text-[10px] text-slate-400">
              {lang === 'ta' ? 'ஏற்றுகிறது...' : 'Loading...'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {allBirdsCurrent.map((item) => {
            const isPersonal = item.birdCode === personalBird;
            const isArasu = item.activity === 'arasu';
            const isSaavu = item.activity === 'saavu';
            const strengthColor = isArasu
              ? 'text-green-400'
              : isSaavu
                ? 'text-red-400'
                : item.strength === 80
                  ? 'text-amber-300'
                  : item.strength === 60
                    ? 'text-sky-300'
                    : 'text-slate-300';

            return (
              <div
                key={item.birdCode}
                className={`flex flex-col items-center justify-between rounded-xl border px-1 py-2 text-center transition-colors ${
                  isPersonal
                    ? 'border-amber-400/70 bg-amber-500/10 shadow-sm'
                    : isArasu
                      ? 'border-green-500/40 bg-green-950/25'
                      : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <span
                  className={`text-[11px] font-semibold leading-tight ${
                    isPersonal ? 'text-amber-300' : 'text-slate-200'
                  }`}
                >
                  {lang === 'ta'
                    ? BIRD_LABELS[item.birdCode].ta
                    : BIRD_LABELS[item.birdCode].en}
                </span>

                <span
                  className={`my-1 text-xs font-bold leading-tight ${
                    isArasu
                      ? 'text-green-300'
                      : isSaavu
                        ? 'text-red-300'
                        : 'text-amber-400'
                  }`}
                >
                  {item.activity
                    ? lang === 'ta'
                      ? ACTIVITY_LABELS[item.activity].ta
                      : ACTIVITY_LABELS[item.activity].en
                    : '--'}
                </span>

                <span className={`font-mono text-[11px] font-semibold ${strengthColor}`}>
                  {neramKuriMode && item.activity
                    ? item.activity === 'arasu'
                      ? 'மிகச் சிறந்தது'
                      : item.activity === 'oon'
                        ? 'நல்லது'
                        : item.activity === 'nadai'
                          ? 'சுபம்'
                          : item.activity === 'thuyil'
                            ? 'மிதமானது'
                            : 'தவிர்க்கவும்'
                    : item.strength !== null
                      ? `${item.strength}%`
                      : '--'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Full-Day Adhikara Pakshi & Padupakshi Status (Day & Night) */}
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
          <div className="rounded-lg border border-yellow-500/25 bg-yellow-500/5 px-2.5 py-2">
            <p className="flex items-center gap-1.5 font-semibold text-yellow-200">
              <span aria-hidden="true">🟡</span>
              {lang === 'ta' ? 'அதிகார பட்சி' : 'Adhikara Pakshi'}
            </p>
            <p className="mt-1 text-[11px] text-slate-300">
              {lang === 'ta' ? 'பகல்:' : 'Day:'}{' '}
              <span className="font-semibold text-yellow-300">
                {formatBirdList(adhikaraDay)}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {lang === 'ta' ? 'இரவு:' : 'Night:'}{' '}
              <span className="font-semibold text-yellow-300">
                {formatBirdList(adhikaraNight)}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-red-500/25 bg-red-500/5 px-2.5 py-2">
            <p className="flex items-center gap-1.5 font-semibold text-red-200">
              <span aria-hidden="true">🔴</span>
              {lang === 'ta' ? 'படுபட்சி' : 'Padupakshi'}
            </p>
            <p className="mt-1 text-[11px] text-slate-300">
              {lang === 'ta' ? 'பகல்:' : 'Day:'}{' '}
              <span className="font-semibold text-red-300">
                {formatBirdList(paduDay)}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {lang === 'ta' ? 'இரவு:' : 'Night:'}{' '}
              <span className="font-semibold text-red-300">
                {formatBirdList(paduNight)}
              </span>
            </p>
          </div>
        </div>
      </motion.section>

      {/* Compact Pakshi Relationships Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-3.5 shadow-lg"
      >
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wide text-amber-400">
            {lang === 'ta' ? 'பட்சி உறவுகள்' : 'Pakshi Relationships'}
          </h2>
          <span className="text-[10px] text-slate-400">
            {lang === 'ta'
              ? `${BIRD_LABELS[personalBird].ta} • ${LUNAR_PHASE_LABELS[lunarPhase].ta}`
              : `${BIRD_LABELS[personalBird].en} • ${LUNAR_PHASE_LABELS[lunarPhase].en}`}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-green-500/25 bg-green-950/20 px-3 py-2">
            <p className="text-[11px] font-bold text-green-400">
              {lang === 'ta' ? 'நட்பு பட்சிகள்' : 'Friendly Birds'}
            </p>
            <div className="mt-1.5 space-y-0.5">
              {relationships.friends.map((b) => (
                <p key={b} className="text-xs font-semibold text-green-200">
                  {lang === 'ta' ? BIRD_LABELS[b].ta : BIRD_LABELS[b].en}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-red-500/25 bg-red-950/20 px-3 py-2">
            <p className="text-[11px] font-bold text-red-400">
              {lang === 'ta' ? 'பகை பட்சிகள்' : 'Enemy Birds'}
            </p>
            <div className="mt-1.5 space-y-0.5">
              {relationships.enemies.map((b) => (
                <p key={b} className="text-xs font-semibold text-red-200">
                  {lang === 'ta' ? BIRD_LABELS[b].ta : BIRD_LABELS[b].en}
                </p>
              ))}
            </div>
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
        weekdayIndex={bundle?.weekdayIndex ?? now.getDay()}
        panchapakshiSlots={bundle?.panchapakshiSlots ?? []}
        horaSlots={bundle?.horaSlots ?? []}
        gowriSlots={gowriSlots}
        onInspectTimeChange={setInspectedMs}
      />
    </div>
  );
};
