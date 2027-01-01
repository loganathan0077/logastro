import {
  ACTIVITY_LABELS,
  BIRD_LABELS,
  LUNAR_PHASE_LABELS,
  WEEKDAY_LABELS,
} from '../i18n/labels';
import {
  RASI_LIST,
  type BirthCalculationResult,
  type ChartBodyPosition,
} from '../services/birthCalculatorService';

const SOUTH_INDIAN_GRID: Array<Array<number | null>> = [
  [11, 0, 1, 2],
  [10, null, null, 3],
  [9, null, null, 4],
  [8, 7, 6, 5],
];

const RASI_SHORT_TA = [
  'மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்',
  'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்',
  'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்',
];

function renderChartHtml(
  title: string,
  bodies: ChartBodyPosition[],
  type: 'D1' | 'D9',
): string {
  const cells: string[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const rasiIdx = SOUTH_INDIAN_GRID[r][c];
      if (rasiIdx === null) {
        if (r === 1 && c === 1) {
          cells.push(
            `<div class="chart-center"><strong>${title}</strong><span>Lahiri</span></div>`,
          );
        }
        continue;
      }
      const items = bodies.filter((b) => (type === 'D1' ? b.d1Rasi : b.d9Rasi) === rasiIdx);
      const tags = items
        .map((b) => `<span class="planet ${b.isLagna ? 'lagna' : ''}">${b.ta}</span>`)
        .join('');
      cells.push(
        `<div class="chart-cell"><div class="rasi-lbl">${RASI_SHORT_TA[rasiIdx]}</div><div class="planets">${tags}</div></div>`,
      );
    }
  }
  return `<div class="chart-grid">${cells.join('')}</div>`;
}

export function exportBirthJathagamPdf(
  result: BirthCalculationResult,
  placeName: string,
): void {
  const dobFormatted = `${result.enteredDob.split('-').reverse().join('-')} | ${result.enteredTime12h}`;
  const lagnaBody = result.chartBodies.find((b) => b.isLagna);
  const lagnaRasi = lagnaBody ? RASI_LIST[lagnaBody.d1Rasi]?.ta ?? '--' : '--';
  const birdAct = result.birthBirdActivity
    ? ACTIVITY_LABELS[result.birthBirdActivity].ta
    : '--';
  const adhikara =
    result.adhikaraBirds.length > 0
      ? result.adhikaraBirds.map((b) => BIRD_LABELS[b].ta).join(', ')
      : 'இல்லை';
  const padu =
    result.padupakshiBirds.length > 0
      ? result.padupakshiBirds.map((b) => BIRD_LABELS[b].ta).join(', ')
      : 'இல்லை';

  const planetRows = result.chartBodies
    .map((b) => {
      const d1 = RASI_LIST[b.d1Rasi]?.ta ?? '';
      const d9 = RASI_LIST[b.d9Rasi]?.ta ?? '';
      return `<tr><td>${b.ta}</td><td>${b.siderealLon.toFixed(2)}°</td><td>${d1}</td><td>${d9}</td></tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="ta">
<head>
<meta charset="utf-8" />
<title>பிறப்பு ஜாதகம் - ${dobFormatted}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: "Noto Sans Tamil", "Latha", system-ui, sans-serif; color: #0f172a; margin: 0; font-size: 12px; line-height: 1.45; }
  h1 { text-align: center; color: #92400e; margin: 0 0 4px; font-size: 18px; }
  .sub { text-align: center; color: #475569; margin-bottom: 12px; font-size: 11px; }
  .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; margin-bottom: 12px; }
  .box h2 { margin: 0 0 8px; font-size: 13px; color: #92400e; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .chart-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; border: 1.5px solid #92400e; padding: 2px; background: #fffbeb; }
  .chart-cell { border: 1px solid #cbd5e1; min-height: 46px; padding: 3px; background: #fff; }
  .chart-center { grid-column: span 2; grid-row: span 2; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid #e2e8f0; background: #fef3c7; font-size: 11px; }
  .rasi-lbl { font-size: 8px; color: #64748b; }
  .planets { display: flex; flex-wrap: wrap; gap: 2px; margin-top: 2px; }
  .planet { font-size: 9px; font-weight: 700; background: #e2e8f0; padding: 1px 3px; border-radius: 3px; }
  .planet.lagna { background: #f59e0b; color: #000; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th, td { border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; }
  th { background: #f1f5f9; }
</style>
</head>
<body>
  <h1>காலச்சக்கரம் — பிறப்பு ஜாதகம் & பட்சி கணிப்பான்</h1>
  <div class="sub">${dobFormatted} • ${placeName}</div>

  <div class="box">
    <h2>பிறப்பு ஜாதக விவரங்கள்</h2>
    <div class="grid2">
      <div><strong>பிறந்த தேதி & நேரம்:</strong> ${dobFormatted}</div>
      <div><strong>பிறந்த இடம்:</strong> ${placeName}</div>
      <div><strong>நட்சத்திரம் & பாதம்:</strong> ${result.nakshatra.ta} (${result.padham})</div>
      <div><strong>ராசி:</strong> ${result.rasi.ta}</div>
      <div><strong>லக்னம்:</strong> ${lagnaRasi}</div>
      <div><strong>சந்திரன் நிலை:</strong> ${result.siderealMoonLon.toFixed(4)}°</div>
    </div>
  </div>

  <div class="box">
    <h2>ஜாதகக் கட்டம் (D1) & நவாம்சக் கட்டம் (D9)</h2>
    <div class="charts">
      ${renderChartHtml('ராசி (D1)', result.chartBodies, 'D1')}
      ${renderChartHtml('நவாம்சம் (D9)', result.chartBodies, 'D9')}
    </div>
  </div>

  <div class="box">
    <h2>கிரக நிலைகள்</h2>
    <table>
      <thead><tr><th>கிரகம்</th><th>பாகை</th><th>ராசி (D1)</th><th>நவாம்சம் (D9)</th></tr></thead>
      <tbody>${planetRows}</tbody>
    </table>
  </div>

  <div class="box">
    <h2>பிறப்பு பஞ்சபட்சி விவரங்கள்</h2>
    <div class="grid2">
      <div><strong>கிழமை:</strong> ${WEEKDAY_LABELS[result.weekdayIndex].ta}</div>
      <div><strong>பிறை நிலை:</strong> ${LUNAR_PHASE_LABELS[result.lunarPhase].ta}</div>
      <div><strong>பிறப்பு பட்சி:</strong> ${BIRD_LABELS[result.birthBird].ta}</div>
      <div><strong>பட்சியின் நிலை:</strong> ${birdAct}</div>
      <div><strong>அதிகார பட்சி:</strong> ${adhikara}</div>
      <div><strong>படுபட்சி:</strong> ${padu}</div>
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=1100');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}
