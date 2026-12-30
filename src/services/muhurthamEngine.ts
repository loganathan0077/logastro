import * as Astronomy from 'astronomy-engine';
import type { LunarPhase } from '../types/panchapakshi';
import type { LocationConfig } from './locationService';
import { DEFAULT_COIMBATORE_LOCATION } from './locationService';
import { calculateSolarTimes } from './solarService';
import { getTamilDate, type TamilDateInfo } from './tamilCalendarService';

export type MuhurthamVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface PanchangamInterval {
  index: number;
  startAt: Date;
  endAt: Date;
}

export type KaranaName =
  | 'Bava'
  | 'Balava'
  | 'Kaulava'
  | 'Taitila'
  | 'Gara'
  | 'Vanija'
  | 'Vishti'
  | 'Kimstughna'
  | 'Shakuni'
  | 'Chatushpada'
  | 'Naga';

const MOVABLE_KARANAS: KaranaName[] = [
  'Bava',
  'Balava',
  'Kaulava',
  'Taitila',
  'Gara',
  'Vanija',
  'Vishti',
];

export function getKaranaNameFromHalfTithi(halfTithi1to60: number): KaranaName {
  if (halfTithi1to60 === 1) return 'Kimstughna';
  if (halfTithi1to60 === 58) return 'Shakuni';
  if (halfTithi1to60 === 59) return 'Chatushpada';
  if (halfTithi1to60 === 60) return 'Naga';
  return MOVABLE_KARANAS[(halfTithi1to60 - 2) % 7];
}

export interface MuhurthamCandidate {
  eventDate: string; // YYYY-MM-DD
  weekdayIndex: number;
  tamilDate: TamilDateInfo;
  lunarPhase: LunarPhase;
  locationName: string;
  tithi: number;
  tithiInterval: PanchangamInterval;
  nakshatra: number;
  nakshatraInterval: PanchangamInterval;
  yoga: number;
  yogaInterval: PanchangamInterval;
  karana: number;
  karanaName: KaranaName;
  karanaInterval: PanchangamInterval;
  sunrise: Date | null;
  verificationStatus: MuhurthamVerificationStatus;
  calculationMethod: string;
  reasons: string[];
}

const AVOIDED_TAMIL_MONTHS = new Set(['ஆடி', 'புரட்டாசி', 'மார்கழி']);
const AVOIDED_WEEKDAYS = new Set([2, 6]); // Tuesday, Saturday
const AVOIDED_TITHIS = new Set([1, 4, 8, 9, 14, 15, 16, 19, 23, 24, 29, 30]);
const AUSPICIOUS_NAKSHATRAS = new Set([
  4,  // Rohini
  5,  // Mrigashira
  10, // Magha
  12, // Uttara Phalguni
  13, // Hasta
  15, // Swati
  17, // Anuradha
  19, // Mula
  21, // Uttara Ashadha
  22, // Shravana
  26, // Uttara Bhadrapada
  27, // Revati
]);

/**
 * Computes Tropical & Sidereal (Lahiri) Sun and Moon ecliptic longitudes
 * using `astronomy-engine` (VSOP87 / ELP2000-82B).
 */
export function getEphemerisLongitudes(date: Date): {
  tropicalSun: number;
  tropicalMoon: number;
  ayanamsa: number;
  sun: number;
  moon: number;
} {
  const tropicalSun = Astronomy.SunPosition(date).elon;
  const tropicalMoon = Astronomy.EclipticGeoMoon(date).lon;

  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;
  const T = n / 36525.0;
  const ayanamsa = 23.8530556 + 1.396971278 * T + 0.0003088 * T * T;

  const sun = (((tropicalSun - ayanamsa) % 360) + 360) % 360;
  const moon = (((tropicalMoon - ayanamsa) % 360) + 360) % 360;

  return { tropicalSun, tropicalMoon, ayanamsa, sun, moon };
}

function getTithiAt(date: Date): number {
  const { sun, moon } = getEphemerisLongitudes(date);
  const diff = ((moon - sun) % 360 + 360) % 360;
  return Math.floor(diff / 12) + 1;
}

function getNakshatraAt(date: Date): number {
  const { moon } = getEphemerisLongitudes(date);
  return Math.floor(moon / (360 / 27)) + 1;
}

function getYogaAt(date: Date): number {
  const { sun, moon } = getEphemerisLongitudes(date);
  return Math.floor(((sun + moon) % 360) / (360 / 27)) + 1;
}

function getKaranaAt(date: Date): number {
  const { sun, moon } = getEphemerisLongitudes(date);
  const diff = ((moon - sun) % 360 + 360) % 360;
  return Math.floor(diff / 6) + 1;
}

function findIntervalAround(
  refDate: Date,
  getter: (d: Date) => number,
): PanchangamInterval {
  const target = getter(refDate);
  const refMs = refDate.getTime();
  const hourMs = 3600 * 1000;

  let lo = refMs - 30 * hourMs;
  let hi = refMs;
  for (let h = 1; h <= 30; h++) {
    const t = refMs - h * hourMs;
    if (getter(new Date(t)) !== target) {
      lo = t;
      hi = t + hourMs;
      break;
    }
  }
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (getter(new Date(mid)) === target) hi = mid;
    else lo = mid;
  }
  const startAt = new Date(hi);

  lo = refMs;
  hi = refMs + 30 * hourMs;
  for (let h = 1; h <= 30; h++) {
    const t = refMs + h * hourMs;
    if (getter(new Date(t)) !== target) {
      lo = t - hourMs;
      hi = t;
      break;
    }
  }
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (getter(new Date(mid)) === target) lo = mid;
    else hi = mid;
  }
  const endAt = new Date(hi);

  return { index: target, startAt, endAt };
}

/**
 * Generates annual candidate Muhurtham dates using `astronomy-engine` (V4).
 * All candidates remain 'pending' until verified by an administrator.
 */
export function generateMuhurthamCandidates(
  year: number,
  location: LocationConfig = DEFAULT_COIMBATORE_LOCATION,
): MuhurthamCandidate[] {
  const candidates: MuhurthamCandidate[] = [];
  const start = new Date(Date.UTC(year, 0, 1, 12, 0, 0));
  const end = new Date(Date.UTC(year, 11, 31, 12, 0, 0));

  for (
    let cur = new Date(start);
    cur.getTime() <= end.getTime();
    cur.setUTCDate(cur.getUTCDate() + 1)
  ) {
    const dateStr = cur.toISOString().slice(0, 10);
    const weekdayIndex = cur.getUTCDay();
    if (AVOIDED_WEEKDAYS.has(weekdayIndex)) continue;

    const tamilDate = getTamilDate(dateStr, location.latitude, location.longitude);
    if (AVOIDED_TAMIL_MONTHS.has(tamilDate.tamilMonth)) continue;

    const solar = calculateSolarTimes(dateStr, location.latitude, location.longitude);
    if (!solar.available || !solar.sunrise) continue;

    const tithiInterval = findIntervalAround(solar.sunrise, getTithiAt);
    const nakshatraInterval = findIntervalAround(solar.sunrise, getNakshatraAt);
    const yogaInterval = findIntervalAround(solar.sunrise, getYogaAt);
    const karanaInterval = findIntervalAround(solar.sunrise, getKaranaAt);

    if (AVOIDED_TITHIS.has(tithiInterval.index)) continue;
    if (!AUSPICIOUS_NAKSHATRAS.has(nakshatraInterval.index)) continue;

    const karana = karanaInterval.index;
    const karanaName = getKaranaNameFromHalfTithi(karana);
    const lunarPhase: LunarPhase = tithiInterval.index <= 15 ? 'valarpirai' : 'theipirai';

    candidates.push({
      eventDate: dateStr,
      weekdayIndex,
      tamilDate,
      lunarPhase,
      locationName: location.name,
      tithi: tithiInterval.index,
      tithiInterval,
      nakshatra: nakshatraInterval.index,
      nakshatraInterval,
      yoga: yogaInterval.index,
      yogaInterval,
      karana,
      karanaName,
      karanaInterval,
      sunrise: solar.sunrise,
      verificationStatus: 'pending',
      calculationMethod: 'astronomy-engine-vsop87-meeus-v4.1',
      reasons: [
        `${tamilDate.tamilMonth} ${tamilDate.tamilDay}`,
        `Tithi #${tithiInterval.index}`,
        `Nakshatra #${nakshatraInterval.index}`,
        `Yoga #${yogaInterval.index} • ${karanaName}`,
      ],
    });
  }

  return candidates;
}

const ANNUAL_CACHE = new Map<string, Map<string, MuhurthamCandidate>>();

/**
 * Returns cached automatic Muhurtham candidate for `dateStr` (YYYY-MM-DD),
 * computing the year once per (year, lat, lng, methodVersion).
 */
export function getCachedMuhurthamForDate(
  dateStr: string,
  latitude = DEFAULT_COIMBATORE_LOCATION.latitude,
  longitude = DEFAULT_COIMBATORE_LOCATION.longitude,
): MuhurthamCandidate | null {
  const year = Number(dateStr.slice(0, 4));
  if (Number.isNaN(year)) return null;

  const key = `${year}:${latitude.toFixed(4)}:${longitude.toFixed(4)}:v4.1`;
  let yearMap = ANNUAL_CACHE.get(key);
  if (!yearMap) {
    const candidates = generateMuhurthamCandidates(year, {
      ...DEFAULT_COIMBATORE_LOCATION,
      latitude,
      longitude,
    });
    yearMap = new Map(candidates.map((c) => [c.eventDate, c]));
    ANNUAL_CACHE.set(key, yearMap);
  }

  return yearMap.get(dateStr) ?? null;
}
