import React from 'react';
import { BIRD_LABELS } from '../i18n/labels';
import { ALL_BIRD_CODES } from '../services/panchapakshiEngine';
import {
  AKSHARA_LETTERS,
  NAKSHATRA_LIST,
  type AksharaLetter,
  type PakshiSelectionMethod,
  type PersonalPakshiPrefs,
} from '../services/personalPakshiService';
import type { BirdCode, Language } from '../types/panchapakshi';

interface PersonalPakshiCardProps {
  lang: Language;
  personalBird: BirdCode;
  pakshiPrefs: PersonalPakshiPrefs;
  onUpdatePrefs: (next: PersonalPakshiPrefs) => void;
}

const METHOD_LABELS: Record<PakshiSelectionMethod, { ta: string; en: string }> = {
  direct: { ta: 'நேரடித் தேர்வு', en: 'Direct Selection' },
  nakshatra: { ta: 'நட்சத்திரம் மூலம்', en: 'By Nakshatra' },
  akshara: { ta: 'பெயரின் முதல் எழுத்து மூலம்', en: 'By Name Initial' },
};

export const PersonalPakshiCard: React.FC<PersonalPakshiCardProps> = ({
  lang,
  personalBird,
  pakshiPrefs,
  onUpdatePrefs,
}) => {
  const setMethod = (method: PakshiSelectionMethod) => {
    onUpdatePrefs({ ...pakshiPrefs, method });
  };

  return (
    <section className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-bold tracking-wide text-amber-400">
            {lang === 'ta'
              ? 'என்னுடைய பட்சி (Personal Pakshi)'
              : 'Personal Pakshi'}
          </h2>
          <p className="text-[10px] text-slate-400">
            {lang === 'ta'
              ? METHOD_LABELS[pakshiPrefs.method].ta
              : METHOD_LABELS[pakshiPrefs.method].en}
          </p>
        </div>
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-right">
          <p className="text-sm font-bold text-amber-300">
            {lang === 'ta'
              ? BIRD_LABELS[personalBird].ta
              : BIRD_LABELS[personalBird].en}
          </p>
        </div>
      </div>

      {/* Method Selector */}
      <div className="grid grid-cols-3 gap-1.5 text-[10px]">
        {(
          [
            { id: 'direct', ta: 'நேரடித் தேர்வு', en: 'Direct' },
            { id: 'nakshatra', ta: 'நட்சத்திரம்', en: 'Nakshatra' },
            { id: 'akshara', ta: 'பெயர் எழுத்து', en: 'Name Initial' },
          ] as const
        ).map((m) => {
          const active = pakshiPrefs.method === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMethod(m.id)}
              className={`rounded-lg border px-2 py-1.5 font-semibold transition-colors ${
                active
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'ta' ? m.ta : m.en}
            </button>
          );
        })}
      </div>

      {/* Method A: Direct Selection */}
      {pakshiPrefs.method === 'direct' && (
        <div className="grid grid-cols-5 gap-1.5">
          {ALL_BIRD_CODES.map((b) => {
            const selected = (pakshiPrefs.directBird ?? 'vallooru') === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() =>
                  onUpdatePrefs({ ...pakshiPrefs, method: 'direct', directBird: b })
                }
                className={`rounded-lg border px-1 py-2 text-[11px] font-semibold transition-colors ${
                  selected
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-amber-500/30'
                }`}
              >
                {lang === 'ta' ? BIRD_LABELS[b].ta : BIRD_LABELS[b].en.split(' ')[0]}
              </button>
            );
          })}
        </div>
      )}

      {/* Method B: Nakshatra Based */}
      {pakshiPrefs.method === 'nakshatra' && (
        <select
          value={pakshiPrefs.nakshatraId}
          onChange={(e) =>
            onUpdatePrefs({
              ...pakshiPrefs,
              method: 'nakshatra',
              nakshatraId: e.target.value,
            })
          }
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
        >
          {NAKSHATRA_LIST.map((n) => (
            <option key={n.id} value={n.id}>
              {lang === 'ta' ? `${n.ta} (${BIRD_LABELS[n.bird].ta})` : `${n.en} (${BIRD_LABELS[n.bird].en})`}
            </option>
          ))}
        </select>
      )}

      {/* Method C: Name Initial Based (Akshara Pakshi) */}
      {pakshiPrefs.method === 'akshara' && (
        <div className="grid grid-cols-5 gap-1.5">
          {AKSHARA_LETTERS.map((letter) => {
            const selected = pakshiPrefs.aksharaLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() =>
                  onUpdatePrefs({
                    ...pakshiPrefs,
                    method: 'akshara',
                    aksharaLetter: letter as AksharaLetter,
                  })
                }
                className={`rounded-lg border py-1.5 text-xs font-bold transition-colors ${
                  selected
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-amber-500/30'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
