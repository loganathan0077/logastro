import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Compass, Menu, Settings, Sparkles, Star, X } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { HomeDashboard } from './pages/HomeDashboard';
import { DailyCalendarPage } from './pages/DailyCalendarPage';
import { NeramKuriPage } from './pages/NeramKuriPage';
import { BirthCalculatorPage } from './pages/BirthCalculatorPage';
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
import {
  calculateSolarTimes,
  getAstrologicalDateString,
} from './services/solarService';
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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);
  const [lang, setLang] = useState<Language>('ta');
  const [location, setLocation] = useState<LocationConfig>(DEFAULT_COIMBATORE_LOCATION);
  const [lunarPhase, setLunarPhase] = useState<LunarPhase>('valarpirai');
  const [lunarSource, setLunarSource] = useState<'astronomical' | 'manual' | 'unavailable'>('astronomical');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getAstrologicalDateString(
      new Date(),
      DEFAULT_COIMBATORE_LOCATION.latitude,
      DEFAULT_COIMBATORE_LOCATION.longitude,
      DEFAULT_COIMBATORE_LOCATION.timezone,
    ),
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
          <div className="flex items-center gap-2.5">
            <img
              src="/images/kaala-chakram-yantra.jpg"
              alt="காலச்சக்கரம்"
              className="h-8 w-8 shrink-0 rounded-lg border border-amber-500/30 bg-[#050A1F] object-contain"
            />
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
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'ta' ? 'en' : 'ta'))}
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
            >
              {lang === 'ta' ? 'EN' : 'தமிழ்'}
            </button>
            <button
              type="button"
              aria-label={lang === 'ta' ? 'பட்டியல்' : 'Menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-1.5 text-amber-300 hover:bg-amber-500/20"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Out Side Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              aria-label={lang === 'ta' ? 'பட்டியல்' : 'Navigation Menu'}
              className="fixed top-0 right-0 bottom-0 z-50 flex w-72 max-w-[82vw] flex-col rounded-l-2xl border-l border-amber-500/25 bg-[#0B1124] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-amber-500/15 px-5 py-4">
                <div>
                  <p className="text-sm font-bold text-amber-300">
                    {lang === 'ta' ? 'காலச்சக்கரம்' : 'KAALA CHAKRAM'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {lang === 'ta' ? 'கூடுதல் பகுதிகள்' : 'More Sections'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={lang === 'ta' ? 'மூடு' : 'Close'}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-1.5 text-amber-300 hover:bg-amber-500/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 divide-y divide-slate-800/70 overflow-y-auto px-3 py-2">
                {(
                  [
                    { id: 'panchapakshi', ta: 'பட்சி', en: 'Pakshi', icon: Compass },
                    { id: 'hora', ta: 'ஹோரை', en: 'Hora', icon: Clock },
                    { id: 'gowri', ta: 'கௌரி', en: 'Gowri', icon: Sparkles },
                    { id: 'birthCalculator', ta: 'பிறப்பு ஜாதகம்', en: 'Birth Calculator', icon: Star },
                    { id: 'settings', ta: 'அமைப்புகள்', en: 'Settings', icon: Settings },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'text-slate-300 hover:bg-slate-900/70 hover:text-amber-200'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          isActive ? 'text-amber-400' : 'text-slate-400'
                        }`}
                      />
                      <span>{lang === 'ta' ? item.ta : item.en}</span>
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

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

        {activeTab === 'neramKuri' && (
          <NeramKuriPage
            lang={lang}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            latitude={location.latitude}
            longitude={location.longitude}
            timezone={location.timezone}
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
            onUpdatePakshiPrefs={(next) => {
              setPakshiPrefs(next);
              savePersonalPakshiPrefs(next);
            }}
          />
        )}
        {activeTab === 'birthCalculator' && <BirthCalculatorPage lang={lang} />}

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
