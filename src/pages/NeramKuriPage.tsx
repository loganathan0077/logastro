import React from 'react';
import { MonthlyCalendar } from '../components/MonthlyCalendar';
import { PersonalPakshiCard } from '../components/PersonalPakshiCard';
import { HomeDashboard } from './HomeDashboard';
import type { BirdCode, Language, LunarPhase } from '../types/panchapakshi';
import type { DailyCalculationBundle } from '../services/calculationOrchestrator';
import type { GowriSlot } from '../services/gowriEngine';
import type { PersonalPakshiPrefs } from '../services/personalPakshiService';

interface NeramKuriPageProps {
  lang: Language;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  latitude: number;
  longitude: number;
  timezone: string;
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
  onUpdatePakshiPrefs: (next: PersonalPakshiPrefs) => void;
}

export const NeramKuriPage: React.FC<NeramKuriPageProps> = ({
  lang,
  selectedDate,
  onSelectDate,
  latitude,
  longitude,
  timezone,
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
  onUpdatePakshiPrefs,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h1 className="text-base font-bold text-amber-400">
          {lang === 'ta' ? 'நேரம் குறி' : 'Neram Kuri'}
        </h1>
        <span className="font-mono text-xs text-slate-400">{selectedDate}</span>
      </div>

      <MonthlyCalendar
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        latitude={latitude}
        longitude={longitude}
        timezone={timezone}
      />

      <PersonalPakshiCard
        lang={lang}
        personalBird={personalBird}
        pakshiPrefs={pakshiPrefs}
        onUpdatePrefs={onUpdatePakshiPrefs}
      />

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
        onToggleLunarPhase={onToggleLunarPhase}
        onNavigate={onNavigate}
        hideNextChanges={true}
        neramKuriMode={true}
      />
    </div>
  );
};
