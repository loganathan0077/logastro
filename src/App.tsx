import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { HomeDashboard } from './pages/HomeDashboard';
import { DailyCalendarPage } from './pages/DailyCalendarPage';
import { PanchapakshiPage } from './pages/PanchapakshiPage';
import { HoraPage } from './pages/HoraPage';
import { GowriPanchangamPage } from './pages/GowriPanchangamPage';
import { SettingsPage } from './pages/SettingsPage';
import type { Language, LunarPhase, NavTab } from './types/panchapakshi';
import {
  DEFAULT_COIMBATORE_LOCATION,
  getDefaultLocation,
  type LocationConfig,
} from './services/locationService';
import {
  runDailyCalculation,
  type DailyCalculationBundle,
} from './services/calculationOrchestrator';
import { calculateSolarTimes, getLocalDateString } from './services/solarService';
import { calculateAstronomicalLunarPhase } from './services/lunarPhaseService';
import {
  loadPersonalPakshiPrefs,
  resolvePersonalBird,
  savePersonalPakshiPrefs,
  type PersonalPakshiPrefs,
} from './services/personalPakshiService';
import { BIRD_LABELS } from './i18n/labels';
import { calculateGowriSlots, type GowriSlot } from './services/gowriEngine';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [lang, setLang] = useState<Language>('ta');
  const [location, setLocation] = useState<LocationConfig>(DEFAULT_COIMBATORE_LOCATION);
  const [lunarPhase, setLunarPhase] = useState<LunarPhase>('valarpirai');
  const [lunarSource, setLunarSource] = useState<'astronomical' | 'manual' | 'unavailable'>('astronomical');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getLocalDateString(new Date(), DEFAULT_COIMBATORE_LOCATION.timezone),
  );
  const [bundle, setBundle] = useState<DailyCalculationBundle | null>(null);
  const [pakshiPrefs, setPakshiPrefs] = useState<PersonalPakshiPrefs>(() =>
    loadPersonalPakshiPrefs(),
  );
  const [gowriSlots, setGowriSlots] = useState<GowriSlot[]>([]);
  const [nextDayFirstGowri, setNextDayFirstGowri] = useState<GowriSlot | null>(null);
  const [gowriLoading, setGowriLoading] = useState(false);
  const [gowriError, setGowriError] = useState<string | null>(null);

  const personalBird = resolvePersonalBird(pakshiPrefs, lunarPhase);

  const handleChangePakshiPrefs = (next: PersonalPakshiPrefs) => {
    setPakshiPrefs(next);
    savePersonalPakshiPrefs(next);
  };

  useEffect(() => {
    getDefaultLocation().then(setLocation);
  }, []);

  useEffect(() => {
    if (lunarSource === 'manual') return;
    const solar = calculateSolarTimes(selectedDate, location.latitude, location.longitude);
    const lunarRes = calculateAstronomicalLunarPhase(solar.sunrise);
    if (lunarRes.phase) {
      setLunarPhase(lunarRes.phase);
      setLunarSource('astronomical');
    } else {
      setLunarSource('unavailable');
    }
  }, [location, selectedDate, lunarSource]);

  useEffect(() => {
    let active = true;
    runDailyCalculation({
      location,
      calcDate: selectedDate,
      lunarPhase,
      birdCode: personalBird,
    }).then((res) => {
      if (active) setBundle(res);
    });
    return () => {
      active = false;
    };
  }, [location, selectedDate, lunarPhase, personalBird]);

  useEffect(() => {
    let active = true;
    const solar = calculateSolarTimes(selectedDate, location.latitude, location.longitude);
    if (!solar.available || !solar.sunrise || !solar.sunset || !solar.nextSunrise) {
      setGowriSlots([]);
      setNextDayFirstGowri(null);
      return;
    }

    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    const weekdayIndex = dt.getUTCDay();
    const nextDt = new Date(dt);
    nextDt.setUTCDate(nextDt.getUTCDate() + 1);
    const nextDateStr = nextDt.toISOString().slice(0, 10);
    const nextSolar = calculateSolarTimes(nextDateStr, location.latitude, location.longitude);

    setGowriLoading(true);
    setGowriError(null);

    Promise.all([
      calculateGowriSlots({
        sunrise: solar.sunrise,
        sunset: solar.sunset,
        nextSunrise: solar.nextSunrise,
        weekdayIndex,
      }),
      nextSolar.available && nextSolar.sunrise && nextSolar.sunset && nextSolar.nextSunrise
        ? calculateGowriSlots({
            sunrise: nextSolar.sunrise,
            sunset: nextSolar.sunset,
            nextSunrise: nextSolar.nextSunrise,
            weekdayIndex: nextDt.getUTCDay(),
          })
        : Promise.resolve([]),
    ])
      .then(([todaySlots, tomorrowSlots]) => {
        if (!active) return;
        setGowriSlots(todaySlots);
        setNextDayFirstGowri(tomorrowSlots[0] ?? null);
        setGowriLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setGowriError(err instanceof Error ? err.message : 'Failed to load Gowri Panchangam');
        setGowriLoading(false);
      });

    return () => {
      active = false;
    };
  }, [location, selectedDate]);

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 pb-24">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 border-b border-amber-500/15 bg-[#070B19]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-base font-bold tracking-tight text-amber-300">
              {lang === 'ta' ? 'காலச்சக்கரம்' : 'KAALA CHAKRAM'}
            </h1>
            <p className="text-[11px] text-slate-400">
              {lang === 'ta'
                ? `${BIRD_LABELS[personalBird].ta} • ${location.name_ta}`
                : `${BIRD_LABELS[personalBird].en.split(' ')[0]} • ${location.name}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'ta' ? 'en' : 'ta'))}
            className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            {lang === 'ta' ? 'EN' : 'தமிழ்'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-lg px-4 pt-4">
        {activeTab === 'home' && (
          <HomeDashboard
            lang={lang}
            bundle={bundle}
            lunarPhase={lunarPhase}
            lunarSource={lunarSource}
            personalBird={personalBird}
            pakshiPrefs={pakshiPrefs}
            gowriSlots={gowriSlots}
            nextDayFirstGowri={nextDayFirstGowri}
            gowriLoading={gowriLoading}
            gowriError={gowriError}
            onToggleLunarPhase={(lp) => {
              setLunarPhase(lp);
              setLunarSource('manual');
            }}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === 'calendar' && (
          <DailyCalendarPage
            lang={lang}
            bundle={bundle}
            gowriSlots={gowriSlots}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            lunarPhase={lunarPhase}
            onChangeLunarPhase={(lp) => {
              setLunarPhase(lp);
              setLunarSource('manual');
            }}
          />
        )}
        {activeTab === 'panchapakshi' && <PanchapakshiPage lang={lang} />}
        {activeTab === 'hora' && <HoraPage lang={lang} />}
        {activeTab === 'gowri' && (
          <GowriPanchangamPage
            lang={lang}
            location={location}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            solar={bundle?.solar ?? null}
            gowriSlots={gowriSlots}
            loading={gowriLoading}
            error={gowriError}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsPage
            lang={lang}
            onToggleLang={setLang}
            location={location}
            onChangeLocation={setLocation}
            pakshiPrefs={pakshiPrefs}
            onChangePakshiPrefs={handleChangePakshiPrefs}
            lunarPhase={lunarPhase}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelect={setActiveTab} lang={lang} />
    </div>
  );
}

export default App;
