import React, { useState } from 'react';
import type { ChartBodyPosition } from '../services/birthCalculatorService';
import type { Language } from '../types/panchapakshi';

interface SouthIndianChartProps {
  lang: Language;
  chartBodies: ChartBodyPosition[];
}

// 4x4 South Indian chart grid mapping: [row][col] -> rasiIndex (0=Mesham .. 11=Meenam) or null for center
const SOUTH_INDIAN_GRID: Array<Array<number | null>> = [
  [11, 0, 1, 2],
  [10, null, null, 3],
  [9, null, null, 4],
  [8, 7, 6, 5],
];

const RASI_SHORT_TA = [
  'மேஷம்',
  'ரிஷபம்',
  'மிதுனம்',
  'கடகம்',
  'சிம்மம்',
  'கன்னி',
  'துலாம்',
  'விருச்',
  'தனுசு',
  'மகரம்',
  'கும்பம்',
  'மீனம்',
];

export const SouthIndianChart: React.FC<SouthIndianChartProps> = ({
  lang,
  chartBodies,
}) => {
  const [chartType, setChartType] = useState<'D1' | 'D9'>('D1');

  const bodiesInRasi = (rasiIdx: number) =>
    chartBodies.filter((b) => (chartType === 'D1' ? b.d1Rasi : b.d9Rasi) === rasiIdx);

  return (
    <section className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold text-amber-400">
          {lang === 'ta' ? 'ஜாதகக் கட்டம்' : 'Horoscope Chart'}
        </h2>
        <div className="flex rounded-lg border border-amber-500/30 bg-slate-900 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setChartType('D1')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              chartType === 'D1'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            {lang === 'ta' ? 'ராசி (D1)' : 'Rasi (D1)'}
          </button>
          <button
            type="button"
            onClick={() => setChartType('D9')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              chartType === 'D9'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            {lang === 'ta' ? 'நவாம்சம் (D9)' : 'Navamsa (D9)'}
          </button>
        </div>
      </div>

      <div className="relative grid grid-cols-4 gap-1 rounded-xl border border-amber-500/40 bg-slate-950 p-1.5">
        {SOUTH_INDIAN_GRID.map((row, rIdx) =>
          row.map((rasiIdx, cIdx) => {
            if (rasiIdx === null) {
              // Render center label only on (1,1) spanning 2x2
              if (rIdx === 1 && cIdx === 1) {
                return (
                  <div
                    key="center"
                    className="col-span-2 row-span-2 flex flex-col items-center justify-center rounded-lg border border-amber-500/20 bg-[#0B1124] p-2 text-center"
                  >
                    <p className="text-xs font-bold text-amber-300">
                      {chartType === 'D1'
                        ? lang === 'ta'
                          ? 'ராசி'
                          : 'RASI (D1)'
                        : lang === 'ta'
                          ? 'நவாம்சம்'
                          : 'NAVAMSA (D9)'}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">Lahiri</p>
                  </div>
                );
              }
              return null;
            }

            const items = bodiesInRasi(rasiIdx);
            const hasLagna = items.some((i) => i.isLagna);

            return (
              <div
                key={rasiIdx}
                className={`min-h-[68px] rounded-lg border p-1.5 flex flex-col justify-between ${
                  hasLagna
                    ? 'border-amber-400/60 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-900/70'
                }`}
              >
                <span className="text-[9px] font-medium text-slate-500">
                  {RASI_SHORT_TA[rasiIdx]}
                </span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {items.map((b) => (
                    <span
                      key={b.code}
                      className={`rounded px-1 py-0.5 text-[10px] font-bold leading-none ${
                        b.isLagna
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-amber-200'
                      }`}
                    >
                      {b.ta}
                    </span>
                  ))}
                </div>
              </div>
            );
          }),
        )}
      </div>
    </section>
  );
};
