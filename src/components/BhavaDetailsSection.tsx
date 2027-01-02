import React, { useEffect, useState } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import { RASI_LIST, type BirthCalculationResult } from '../services/birthCalculatorService';
import {
  computeD3RasiIndex,
  isCurrentUserAdmin,
  type AstroHouseResearch,
} from '../services/astroResearchService';
import { supabase } from '../lib/supabase';
import type { Language } from '../types/panchapakshi';

interface BhavaDetailsSectionProps {
  result: BirthCalculationResult;
  lang: Language;
  onOpenResearch?: () => void;
}

const BHAVA_DEFINITIONS: Array<{ number: number; nameTa: string; descTa: string }> = [
  { number: 1, nameTa: 'லக்னம்', descTa: 'Personality, உடல் அமைப்பு, வாழ்க்கை' },
  { number: 2, nameTa: 'தன ஸ்தானம்', descTa: 'குடும்பம், பெற்றோர் குடும்பம், செல்வம்' },
  { number: 3, nameTa: 'சகோதர ஸ்தானம்', descTa: 'தம்பி, தங்கை, சகோதர உறவுகள்' },
  { number: 4, nameTa: 'மாத்ரு ஸ்தானம்', descTa: 'தாய், வீடு, சொத்து' },
  { number: 5, nameTa: 'புத்திர ஸ்தானம்', descTa: 'குழந்தைகள், கல்வி' },
  { number: 6, nameTa: 'ரோக ஸ்தானம்', descTa: 'நோய், கடன், எதிரிகள்' },
  { number: 7, nameTa: 'களத்திர ஸ்தானம்', descTa: 'திருமணம், வாழ்க்கைத் துணை' },
  { number: 8, nameTa: 'ஆயுள் ஸ்தானம்', descTa: 'ஆயுள், மாற்றங்கள்' },
  { number: 9, nameTa: 'பித்ரு ஸ்தானம்', descTa: 'தந்தை, பாக்கியம்' },
  { number: 10, nameTa: 'கர்ம ஸ்தானம்', descTa: 'தொழில், வேலை' },
  { number: 11, nameTa: 'லாப ஸ்தானம்', descTa: 'லாபம், மூத்த சகோதரர்கள்' },
  { number: 12, nameTa: 'விரய ஸ்தானம்', descTa: 'செலவு, வெளிநாடு' },
];

const RASI_LORDS: Array<{ code: string; ta: string; en: string }> = [
  { code: 'MA', ta: 'செவ்வாய்', en: 'Mars' },       // 0 Mesham
  { code: 'VE', ta: 'சுக்கிரன்', en: 'Venus' },     // 1 Rishabam
  { code: 'ME', ta: 'புதன்', en: 'Mercury' },       // 2 Mithunam
  { code: 'MO', ta: 'சந்திரன்', en: 'Moon' },       // 3 Kadagam
  { code: 'SU', ta: 'சூரியன்', en: 'Sun' },         // 4 Simmam
  { code: 'ME', ta: 'புதன்', en: 'Mercury' },       // 5 Kanni
  { code: 'VE', ta: 'சுக்கிரன்', en: 'Venus' },     // 6 Thulaam
  { code: 'MA', ta: 'செவ்வாய்', en: 'Mars' },       // 7 Viruchigam
  { code: 'JU', ta: 'குரு', en: 'Jupiter' },        // 8 Dhanusu
  { code: 'SA', ta: 'சனி', en: 'Saturn' },          // 9 Magaram
  { code: 'SA', ta: 'சனி', en: 'Saturn' },          // 10 Kumbam
  { code: 'JU', ta: 'குரு', en: 'Jupiter' },        // 11 Meenam
];

export const BhavaDetailsSection: React.FC<BhavaDetailsSectionProps> = ({
  result,
  lang,
  onOpenResearch,
}) => {
  const [expandedBhavas, setExpandedBhavas] = useState<Record<number, boolean>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [thirdHouseResearch, setThirdHouseResearch] = useState<AstroHouseResearch | null>(null);
  const [researchChecked, setResearchChecked] = useState(false);

  const lagnaBody = result.chartBodies.find((b) => b.isLagna);
  const lagnaRasi = lagnaBody?.d1Rasi ?? 0;

  useEffect(() => {
    if (!expandedBhavas[3] || researchChecked) return;
    void (async () => {
      const admin = await isCurrentUserAdmin();
      setIsAdmin(admin);
      if (admin && supabase) {
        const { data } = await supabase
          .from('astro_house_research')
          .select('*')
          .eq('house_number', 3)
          .limit(1)
          .maybeSingle();
        if (data) {
          setThirdHouseResearch(data as AstroHouseResearch);
        }
      }
      setResearchChecked(true);
    })();
  }, [expandedBhavas, researchChecked]);

  const toggleBhava = (num: number) => {
    setExpandedBhavas((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <div className="rounded-2xl border border-amber-500/25 bg-[#0F172A] p-4 shadow-lg space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
          {lang === 'ta' ? '12 பாவ விவரங்கள் & ஆய்வு' : '12 Bhava Details & Analysis'}
        </h2>
        <span className="text-[10px] text-slate-400">D1 • D3 • D9</span>
      </div>

      <div className="space-y-2">
        {BHAVA_DEFINITIONS.map((bhava) => {
          const isOpen = Boolean(expandedBhavas[bhava.number]);
          const houseRasiIdx = (lagnaRasi + bhava.number - 1) % 12;
          const houseRasi = RASI_LIST[houseRasiIdx];
          const lord = RASI_LORDS[houseRasiIdx];
          const lordBody = result.chartBodies.find(
            (b) => !b.isLagna && b.code.toUpperCase().startsWith(lord.code),
          );
          const lordBhava =
            lordBody != null ? ((lordBody.d1Rasi - lagnaRasi + 12) % 12) + 1 : null;
          const lordRasi = lordBody != null ? RASI_LIST[lordBody.d1Rasi] : null;
          const lordD3 = lordBody != null ? RASI_LIST[computeD3RasiIndex(lordBody.siderealLon)] : null;
          const lordD9 = lordBody != null ? RASI_LIST[lordBody.d9Rasi] : null;

          const planetsInHouse = result.chartBodies.filter(
            (b) => !b.isLagna && b.d1Rasi === houseRasiIdx,
          );

          return (
            <div
              key={bhava.number}
              className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleBhava(bhava.number)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-slate-800/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-300">
                      {bhava.number}
                    </span>
                    <span className="text-xs font-bold text-amber-300">{bhava.nameTa}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-slate-400">
                      Analysis
                    </span>
                  </div>
                  <p className="mt-0.5 truncate pl-7 text-[11px] text-slate-400">
                    {bhava.descTa}
                  </p>
                </div>

                <span className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 p-1 text-amber-300">
                  {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-slate-800 bg-slate-950/50 px-3 py-2.5 text-[11px] text-slate-300 space-y-1.5">
                  <p>
                    <span className="text-slate-400">ராசி (D1): </span>
                    <span className="font-semibold text-slate-100">
                      {houseRasi.ta} ({houseRasi.en})
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-400">பாவாதிபதி (Lord): </span>
                    <span className="font-semibold text-amber-300">
                      {lord.ta} ({lord.en})
                    </span>
                    {lordRasi && lordBhava ? (
                      <span className="text-slate-300">
                        {' '}
                        → {lordRasi.ta} (பாவம் {lordBhava})
                      </span>
                    ) : (
                      <span className="text-slate-500"> • நிலை கணிக்கப்படவில்லை</span>
                    )}
                  </p>
                  <p>
                    <span className="text-slate-400">கிரகங்கள் (Planets): </span>
                    {planetsInHouse.length > 0 ? (
                      <span className="font-semibold text-emerald-300">
                        {planetsInHouse.map((p) => p.ta).join(', ')}
                      </span>
                    ) : (
                      <span className="text-slate-500">கிரகங்கள் இல்லை</span>
                    )}
                  </p>
                  {planetsInHouse.length >= 2 && (
                    <p>
                      <span className="text-slate-400">சேர்க்கை (Conjunction): </span>
                      <span className="text-amber-200">
                        {planetsInHouse.map((p) => p.ta).join(' + ')}
                      </span>
                    </p>
                  )}
                  {(lordD3 || lordD9) && (
                    <p className="text-[10px] text-slate-400">
                      பாவாதிபதி அம்சம்: {lordD3 ? `D3 ${lordD3.ta}` : ''}{' '}
                      {lordD9 ? `• D9 ${lordD9.ta}` : ''}
                    </p>
                  )}

                  {/* Third Bhava Research Engine Integration */}
                  {bhava.number === 3 && (
                    <div className="mt-2 rounded-lg border border-amber-500/25 bg-[#0F172A] p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                          <Sparkles className="h-3 w-3" />
                          <span>ASTRO Research Engine (3rd Bhava)</span>
                        </span>
                        {isAdmin && onOpenResearch && (
                          <button
                            type="button"
                            onClick={onOpenResearch}
                            className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/30"
                          >
                            ஆராய்ச்சி விவரங்கள்
                          </button>
                        )}
                      </div>
                      {thirdHouseResearch ? (
                        <div className="space-y-1 text-[11px] text-slate-300">
                          <p>Status: {thirdHouseResearch.research_status}</p>
                          <p>Conclusion: {thirdHouseResearch.research_conclusion}</p>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400">Research record not available</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
