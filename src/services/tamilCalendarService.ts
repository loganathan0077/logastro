import { calculateSolarTimes, formatTimeInZone } from './solarService';

export const TAMIL_MONTHS = [
  'சித்திரை',
  'வைகாசி',
  'ஆனி',
  'ஆடி',
  'ஆவணி',
  'புரட்டாசி',
  'ஐப்பசி',
  'கார்த்திகை',
  'மார்கழி',
  'தை',
  'மாசி',
  'பங்குனி',
] as const;

export type TamilMonthName = (typeof TAMIL_MONTHS)[number];

const TAMIL_YEARS_60 = [
  'பிரபவ', 'விபவ', 'சுக்ல', 'பிரமோதூத', 'பிரஜோற்பத்தி', 'ஆங்கீரச',
  'ஸ்ரீமுக', 'பவ', 'யுவ', 'தாது', 'ஈஸ்வர', 'வெகுதான்ய',
  'பிரமாதி', 'விக்கிரம', 'விஷு', 'சித்திரபானு', 'சுபானு', 'தாரண',
  'பார்த்திப', 'விய', 'சர்வஜித்', 'சர்வதாரி', 'விரோதி', 'விக்ருதி',
  'கர', 'நந்தன', 'விஜய', 'ஜய', 'மன்மத', 'துர்முகி',
  'ஹேவிளம்பி', 'விளம்பி', 'விகாரி', 'சார்வரி', 'பிலவ', 'சுபகிருது',
  'சோபகிருது', 'குரோதி', 'விசுவாவசு', 'பராபவ', 'பிலவங்க', 'கீலக',
  'சௌமிய', 'சாதாரண', 'விரோதிகிருது', 'பரிதாபி', 'பிரமாதீச', 'ஆனந்த',
  'ராட்சச', 'நள', 'பிங்கள', 'காளயுக்தி', 'சித்தார்த்தி', 'ரௌத்ரி',
  'துன்மதி', 'துந்துபி', 'ருத்ரோத்காரி', 'ரக்தாட்சி', 'குரோதன', 'அட்சய',
];

/**
 * Computes Sidereal (Lahiri) Solar Longitude in degrees [0, 360) for a given UTC Date.
 */
function getSiderealSolarLongitude(date: Date): number {
  // Julian Day
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0; // Days since J2000.0

  // Mean longitude & mean anomaly of the Sun (degrees)
  const L = (280.460 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * (Math.PI / 180);

  // Tropical ecliptic longitude
  const lambdaTropical =
    L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g);

  // Lahiri Ayanamsa (~23.85° at J2000 + ~50.29"/year)
  const yearsSinceJ2000 = n / 365.25;
  const ayanamsa = 23.853 + yearsSinceJ2000 * (50.29 / 3600);

  return (((lambdaTropical - ayanamsa) % 360) + 360) % 360;
}

export interface TamilDateInfo {
  tamilMonth: TamilMonthName;
  tamilMonthIndex: number; // 0 = சித்திரை .. 11 = பங்குனி
  tamilDay: number;
  tamilYear: string;
}

/**
 * Calculates the Tamil Month, Day, and 60-year Cycle Name for any Gregorian YYYY-MM-DD
 * using Sidereal Solar Longitude at local sunrise.
 */
export function getTamilDate(
  dateStr: string,
  latitude = 11.0168,
  longitude = 76.9558,
): TamilDateInfo {
  const solar = calculateSolarTimes(dateStr, latitude, longitude);
  const [y, m, d] = dateStr.split('-').map(Number);
  const refDate = solar.sunrise ?? new Date(Date.UTC(y, m - 1, d, 1, 0, 0));

  const siderealLon = getSiderealSolarLongitude(refDate);
  const monthIndex = Math.floor(siderealLon / 30) % 12;

  // Walk backward day-by-day until the sidereal month changes to find day 1
  let tamilDay = 1;
  const cursor = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  for (let i = 1; i <= 33; i++) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    const prevStr = cursor.toISOString().slice(0, 10);
    const prevSolar = calculateSolarTimes(prevStr, latitude, longitude);
    const prevRef = prevSolar.sunrise ?? new Date(cursor.getTime() - 11 * 3600 * 1000);
    const prevMonthIdx = Math.floor(getSiderealSolarLongitude(prevRef) / 30) % 12;
    if (prevMonthIdx !== monthIndex) {
      break;
    }
    tamilDay++;
  }

  // Tamil Year: 1987-04-14 was பிரபவ (index 0)
  // If month is Jan..mid-April (index >= 9: தை, மாசி, பங்குனி), Tamil year is previous Gregorian year's cycle
  const tamilGregorianYear = monthIndex >= 9 && m <= 4 ? y - 1 : y;
  const yearIdx = (((tamilGregorianYear - 1987) % 60) + 60) % 60;

  return {
    tamilMonth: TAMIL_MONTHS[monthIndex],
    tamilMonthIndex: monthIndex,
    tamilDay,
    tamilYear: TAMIL_YEARS_60[yearIdx],
  };
}

export interface DailyKalamInfo {
  rahuKalam: string;
  yamagandam: string;
  gulikai: string;
}

const RAHU_SLOT = [8, 2, 7, 5, 6, 4, 3]; // Sun=8, Mon=2, Tue=7, Wed=5, Thu=6, Fri=4, Sat=3
const YAMA_SLOT = [5, 4, 3, 2, 1, 7, 6];
const GULI_SLOT = [7, 6, 5, 4, 3, 2, 1];

export function getDailyKalams(
  sunrise: Date | null,
  sunset: Date | null,
  weekdayIndex: number,
  timezone: string,
  lang: 'ta' | 'en',
): DailyKalamInfo {
  if (!sunrise || !sunset) {
    return { rahuKalam: '--:--', yamagandam: '--:--', gulikai: '--:--' };
  }
  const step = (sunset.getTime() - sunrise.getTime()) / 8;
  const fmt = (slot1Based: number) => {
    const s = new Date(sunrise.getTime() + (slot1Based - 1) * step);
    const e = new Date(sunrise.getTime() + slot1Based * step);
    return `${formatTimeInZone(s, timezone, lang, false)} – ${formatTimeInZone(e, timezone, lang, false)}`;
  };
  return {
    rahuKalam: fmt(RAHU_SLOT[weekdayIndex]),
    yamagandam: fmt(YAMA_SLOT[weekdayIndex]),
    gulikai: fmt(GULI_SLOT[weekdayIndex]),
  };
}

export interface NallaNeramInfo {
  morning: string;
  evening: string | null;
}

const TRADITIONAL_NALLA_NERAM: NallaNeramInfo[] = [
  { morning: '07:30 AM – 08:30 AM', evening: '03:30 PM – 04:30 PM' }, // 0: Sunday
  { morning: '06:15 AM – 07:15 AM', evening: '04:45 PM – 05:45 PM' }, // 1: Monday
  { morning: '07:45 AM – 08:45 AM', evening: '04:45 PM – 05:45 PM' }, // 2: Tuesday
  { morning: '09:15 AM – 10:15 AM', evening: '04:45 PM – 05:45 PM' }, // 3: Wednesday
  { morning: '10:30 AM – 11:30 AM', evening: null },                  // 4: Thursday
  { morning: '09:15 AM – 10:15 AM', evening: '04:45 PM – 05:45 PM' }, // 5: Friday
  { morning: '07:45 AM – 08:45 AM', evening: '04:45 PM – 05:45 PM' }, // 6: Saturday
];

/**
 * Returns traditional Tamil Panchangam Nalla Neram (Morning & Evening) for weekdayIndex (0=Sun..6=Sat).
 */
export function getNallaNeram(weekdayIndex: number): NallaNeramInfo {
  return TRADITIONAL_NALLA_NERAM[weekdayIndex] ?? TRADITIONAL_NALLA_NERAM[0];
}
