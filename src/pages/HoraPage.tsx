import React from 'react';
import { Clock, CheckCircle2, MinusCircle } from 'lucide-react';
import type { Language, PlanetCode } from '../types/panchapakshi';
import { PLANET_LABELS } from '../i18n/labels';

interface HoraPageProps {
  lang: Language;
}

const PLANET_ORDER: Array<{ code: PlanetCode; isSubha: boolean }> = [
  { code: 'sun', isSubha: false },
  { code: 'venus', isSubha: true },
  { code: 'mercury', isSubha: true },
  { code: 'moon', isSubha: true },
  { code: 'saturn', isSubha: false },
  { code: 'jupiter', isSubha: true },
  { code: 'mars', isSubha: false },
];

export const HoraPage: React.FC<HoraPageProps> = ({ lang }) => {
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-amber-300">
          {lang === 'ta' ? 'கிரக ஹோரை' : 'Planetary Hora'}
        </h2>
        <span className="text-xs text-slate-400">
          {lang === 'ta' ? 'பகல் 12 • இரவு 12' : '12 Day • 12 Night'}
        </span>
      </header>

      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Clock className="h-4 w-4 text-amber-400" />
          <span>{lang === 'ta' ? 'சுப ஹோரை வகைப்பாடு' : 'Subha Hora Classification'}</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2">
          {PLANET_ORDER.map(({ code, isSubha }) => (
            <div
              key={code}
              className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2.5 text-xs"
            >
              <span className="font-medium text-slate-200">
                {lang === 'ta' ? PLANET_LABELS[code].ta : PLANET_LABELS[code].en}
              </span>
              {isSubha ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  {lang === 'ta' ? 'சுப ஹோரை' : 'Subha Hora'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                  <MinusCircle className="h-3 w-3" />
                  {lang === 'ta' ? 'சாதாரண ஹோரை' : 'Non-Subha'}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
