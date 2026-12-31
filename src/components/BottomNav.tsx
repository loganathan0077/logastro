import React from 'react';
import { Calendar, Clock, Compass, Home, Settings, Sparkles } from 'lucide-react';
import type { Language, NavTab } from '../types/panchapakshi';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  lang: Language;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  ta: string;
  en: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', ta: 'முகப்பு', en: 'Home', icon: Home },
  { id: 'calendar', ta: 'தினசரி', en: 'Calendar', icon: Calendar },
  { id: 'panchapakshi', ta: 'பட்சி', en: 'Pakshi', icon: Compass },
  { id: 'hora', ta: 'ஹோரை', en: 'Hora', icon: Clock },
  { id: 'gowri', ta: 'கௌரி', en: 'Gowri', icon: Sparkles },
  { id: 'settings', ta: 'அமைப்பு', en: 'Settings', icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect, lang }) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-50 border-t border-amber-500/20 bg-[#0B1124]/95 backdrop-blur-md pb-safe"
    >
      <div className="mx-auto grid max-w-lg grid-cols-6 items-center gap-0.5 px-1 py-1.5 sm:gap-1 sm:px-2 sm:py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[9.5px] font-medium leading-tight transition-colors sm:gap-1 sm:px-2 sm:py-1.5 sm:text-[11px] ${
                isActive
                  ? 'text-amber-400 bg-amber-500/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 sm:h-5 sm:w-5 ${
                  isActive ? 'text-amber-400' : 'text-slate-400'
                }`}
              />
              <span className="w-full truncate whitespace-nowrap text-center">
                {lang === 'ta' ? item.ta : item.en}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
