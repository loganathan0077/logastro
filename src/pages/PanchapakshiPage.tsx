import React from 'react';
import { Compass, ShieldAlert, Star } from 'lucide-react';
import type { Language } from '../types/panchapakshi';
import { BIRD_LABELS } from '../i18n/labels';

interface PanchapakshiPageProps {
  lang: Language;
}

export const PanchapakshiPage: React.FC<PanchapakshiPageProps> = ({ lang }) => {
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-amber-300">
          {lang === 'ta' ? 'பஞ்சபட்சி விவரம்' : 'Pancha Pakshi'}
        </h2>
        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          {lang === 'ta' ? BIRD_LABELS.vallooru.ta : BIRD_LABELS.vallooru.en}
        </span>
      </header>

      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Compass className="h-4 w-4 text-amber-400" />
          <span>{lang === 'ta' ? 'அங்கீகரிக்கப்பட்ட விதிகள்' : 'Approved Source Rules'}</span>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <div className="flex items-start gap-2 rounded-xl bg-rose-950/30 border border-rose-500/20 p-3">
            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-300">
                {lang === 'ta' ? 'படுபட்சி நாட்கள் (சிவப்பு)' : 'Padupakshi Days (Red)'}
              </p>
              <p className="mt-0.5 text-slate-400">
                {lang === 'ta'
                  ? 'வளர்பிறை: வியாழன், சனி (பகல் & இரவு) • தேய்பிறை: செவ்வாய் (பகல் & இரவு). அனைத்து சுப நேரங்களையும் மேலோங்கும்.'
                  : 'Valarpirai: Thu, Sat (Day & Night) • Theipirai: Tue (Day & Night). Overrides all favourable periods.'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-950/25 border border-amber-500/20 p-3">
            <Star className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">
                {lang === 'ta' ? 'அதிகார பட்சி (மஞ்சள்)' : 'Adhikara Pakshi (Yellow)'}
              </p>
              <p className="mt-0.5 text-slate-400">
                {lang === 'ta'
                  ? 'வளர்பிறை: ஞாயிறு (பகல்), செவ்வாய் (பகல்), வெள்ளி (இரவு) • தேய்பிறை: ஞாயிறு (இரவு), வெள்ளி (பகல்).'
                  : 'Valarpirai: Sun (Day), Tue (Day), Fri (Night) • Theipirai: Sun (Night), Fri (Day).'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
