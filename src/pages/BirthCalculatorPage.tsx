import React, { useState } from 'react';
import { Calendar, FileDown, MapPin, Sparkles, Star } from 'lucide-react';
import {
  ACTIVITY_LABELS,
  BIRD_LABELS,
  LUNAR_PHASE_LABELS,
  WEEKDAY_LABELS,
} from '../i18n/labels';
import {
  BIRTH_PLACE_PRESETS,
  calculateBirthDetails,
  RASI_LIST,
  type BirthCalculationResult,
} from '../services/birthCalculatorService';
import { CombinedLiveTimeline } from '../components/CombinedLiveTimeline';
import { SouthIndianChart } from '../components/SouthIndianChart';
import { exportBirthJathagamPdf } from '../utils/birthJathagamPdf';
import type { Language } from '../types/panchapakshi';

interface BirthCalculatorPageProps {
  lang: Language;
}

export const BirthCalculatorPage: React.FC<BirthCalculatorPageProps> = ({ lang }) => {
  const [dob, setDob] = useState('1993-10-30');
  const [hour12, setHour12] = useState(2);
  const [minute, setMinute] = useState(53);
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM');
  const [placeName, setPlaceName] = useState('Coimbatore');
  const [latitude, setLatitude] = useState(11.0168);
  const [longitude, setLongitude] = useState(76.9558);
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BirthCalculationResult | null>(null);

  const handlePlaceChange = (name: string) => {
    setPlaceName(name);
    const preset = BIRTH_PLACE_PRESETS.find((p) => p.name === name);
    if (preset) {
      setLatitude(preset.latitude);
      setLongitude(preset.longitude);
      setTimezone(preset.timezone);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await calculateBirthDetails({
        dob,
        hour12,
        minute,
        ampm,
        placeName,
        latitude,
        longitude,
        timezone,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h1 className="flex items-center gap-2 text-base font-bold text-amber-400">
          <Star className="h-4 w-4" />
          <span>{lang === 'ta' ? 'பிறப்பு ஜாதகம்' : 'Birth Calculator'}</span>
        </h1>
        <p className="text-[11px] text-slate-400">
          {lang === 'ta'
            ? 'பிறப்பு விவரங்கள் & பஞ்சபட்சி கணிப்பான் (Lahiri Sidereal)'
            : 'Birth Details & Panchapakshi Calculator (Lahiri Sidereal)'}
        </p>
      </div>

      {/* Birth Details Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-amber-500/25 bg-[#0F172A] p-4 shadow-lg space-y-3"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {lang === 'ta' ? 'பிறந்த தேதி' : 'Date of Birth'}
            </label>
            <div className="relative">
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {lang === 'ta' ? 'பிறந்த நேரம் (12 மணி)' : 'Time of Birth'}
            </label>
            <div className="flex gap-1">
              <input
                type="number"
                min={1}
                max={12}
                value={hour12}
                onChange={(e) => setHour12(Math.max(1, Math.min(12, Number(e.target.value))))}
                className="w-12 rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-center text-xs text-slate-100"
              />
              <input
                type="number"
                min={0}
                max={59}
                value={minute}
                onChange={(e) => setMinute(Math.max(0, Math.min(59, Number(e.target.value))))}
                className="w-12 rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-center text-xs text-slate-100"
              />
              <select
                value={ampm}
                onChange={(e) => setAmpm(e.target.value as 'AM' | 'PM')}
                className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-amber-300"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            <span>{lang === 'ta' ? 'பிறந்த இடம்' : 'Birth Place'}</span>
          </label>
          <select
            value={placeName}
            onChange={(e) => handlePlaceChange(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            {BIRTH_PLACE_PRESETS.map((p) => (
              <option key={p.name} value={p.name}>
                {lang === 'ta' ? `${p.ta} (${p.name})` : p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div>
            <label className="mb-1 block text-slate-400">Lat</label>
            <input
              type="number"
              step="0.0001"
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Lng</label>
            <input
              type="number"
              step="0.0001"
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Timezone</label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          <span>
            {loading
              ? lang === 'ta'
                ? 'கணிக்கிறது...'
                : 'Calculating...'
              : lang === 'ta'
                ? 'ஜாதகம் & பட்சி கணி'
                : 'Calculate Birth Details'}
          </span>
        </button>

        {error && <p className="text-xs text-rose-400">{error}</p>}
      </form>

      {/* Results Dashboard */}
      {result && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => exportBirthJathagamPdf(result, placeName)}
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>PDF ஆக சேமிக்கவும்</span>
            </button>
          </div>
          {/* A. Birth Astrology Details */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h2 className="text-xs font-bold text-amber-400">
                {lang === 'ta' ? 'பிறப்பு ஜாதக விவரங்கள்' : 'Birth Astrology Details'}
              </h2>
              <span className="flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                <Calendar className="h-3 w-3 text-amber-400" />
                {result.enteredDob.split('-').reverse().join('-')} | {result.enteredTime12h}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'நட்சத்திரம் & பாதம்' : 'Nakshatra & Padham'}
                </p>
                <p className="mt-0.5 font-bold text-amber-300">
                  {lang === 'ta' ? result.nakshatra.ta : result.nakshatra.en} ({result.padham})
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'ராசி' : 'Rasi (Moon Sign)'}
                </p>
                <p className="mt-0.5 font-bold text-emerald-300">
                  {lang === 'ta' ? result.rasi.ta : result.rasi.en}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'லக்னம் (Lagnam / Ascendant)' : 'Lagna (Ascendant)'}
                </p>
                <p className="mt-0.5 font-bold text-amber-300">
                  {(() => {
                    const lagna = result.chartBodies.find((b) => b.isLagna);
                    const rasi = lagna ? RASI_LIST[lagna.d1Rasi] : null;
                    return rasi ? (lang === 'ta' ? rasi.ta : rasi.en) : '--';
                  })()}
                </p>
              </div>
            </div>

            <p className="font-mono text-[10px] text-slate-400">
              {lang === 'ta' ? 'சந்திரன் நிலை (Lahiri):' : 'Sidereal Moon:'}{' '}
              {result.siderealMoonLon.toFixed(4)}° (Ayanamsa: {result.ayanamsaDeg.toFixed(4)}°)
            </p>
          </section>

          {/* South Indian Jathaga Kattam (D1 / D9) */}
          <SouthIndianChart lang={lang} chartBodies={result.chartBodies} />

          {/* B. Birth Panchapakshi Details */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-2.5">
            <h2 className="border-b border-slate-800 pb-2 text-xs font-bold text-amber-400">
              {lang === 'ta' ? 'பிறப்பு பஞ்சபட்சி விவரங்கள்' : 'Birth Panchapakshi Details'}
            </h2>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'பிறப்பு கிழமை & பிறை' : 'Weekday & Lunar Phase'}
                </p>
                <p className="mt-0.5 font-semibold text-slate-100">
                  {lang === 'ta'
                    ? `${WEEKDAY_LABELS[result.weekdayIndex].ta} • ${LUNAR_PHASE_LABELS[result.lunarPhase].ta}`
                    : `${WEEKDAY_LABELS[result.weekdayIndex].en} • ${LUNAR_PHASE_LABELS[result.lunarPhase].en}`}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'பிறப்பு பட்சி & நிலை' : 'Birth Pakshi & Activity'}
                </p>
                <p className="mt-0.5 font-bold text-amber-300">
                  {lang === 'ta'
                    ? BIRD_LABELS[result.birthBird].ta
                    : BIRD_LABELS[result.birthBird].en}{' '}
                  •{' '}
                  {result.birthBirdActivity
                    ? lang === 'ta'
                      ? ACTIVITY_LABELS[result.birthBirdActivity].ta
                      : ACTIVITY_LABELS[result.birthBirdActivity].en
                    : '--'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-xs">
              <p className="text-[10px] text-slate-400">
                {lang === 'ta' ? 'அந்த நேர ஆட்சி / அதிகார பட்சி' : 'Ruling / Adhikara Pakshi'}
              </p>
              <p className="mt-0.5 font-semibold text-emerald-300">
                {result.adhikaraBirds.length > 0
                  ? result.adhikaraBirds
                    .map((b) => (lang === 'ta' ? BIRD_LABELS[b].ta : BIRD_LABELS[b].en))
                    .join(', ')
                  : lang === 'ta'
                    ? 'இல்லை'
                    : 'None'}
              </p>
            </div>
          </section>

          {/* C. Integrated Timeline Chart at Birth Time */}
          <CombinedLiveTimeline
            lang={lang}
            timezone={timezone}
            nowMs={result.birthUtc.getTime()}
            sunrise={result.sunrise}
            sunset={result.sunset}
            nextSunrise={result.nextSunrise}
            weekdayIndex={result.weekdayIndex}
            panchapakshiSlots={result.birthBirdSlots}
            horaSlots={result.horaSlots}
            gowriSlots={result.gowriSlots}
          />
        </div>
      )}
    </div>
  );
};
