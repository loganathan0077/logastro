import * as Astronomy from 'astronomy-engine';
import { runDailyCalculation } from './calculationOrchestrator';
import {
  calculateAllBirdsIntervals,
  getAllBirdsCurrentActivity,
  getAllBirdsPeriodClassifications,
} from './panchapakshiEngine';
import {
  calculateSolarTimes,
  getAstrologicalDateString,
} from './solarService';
import { calculateAstronomicalLunarPhase } from './lunarPhaseService';
import { NAKSHATRA_LIST } from './personalPakshiService';
import { calculateGowriSlots, type GowriSlot } from './gowriEngine';
import type { ActivityCode, BirdCode, HoraSlot, LunarPhase, PanchapakshiSlot } from '../types/panchapakshi';

export const RASI_LIST: Array<{ id: number; ta: string; en: string }> = [
  { id: 0, ta: 'மேஷம்', en: 'Mesham (Aries)' },
  { id: 1, ta: 'ரிஷபம்', en: 'Rishabam (Taurus)' },
  { id: 2, ta: 'மிதுனம்', en: 'Mithunam (Gemini)' },
  { id: 3, ta: 'கடகம்', en: 'Kadagam (Cancer)' },
  { id: 4, ta: 'சிம்மம்', en: 'Simmam (Leo)' },
  { id: 5, ta: 'கன்னி', en: 'Kanni (Virgo)' },
  { id: 6, ta: 'துலாம்', en: 'Thulaam (Libra)' },
  { id: 7, ta: 'விருச்சிகம்', en: 'Viruchigam (Scorpio)' },
  { id: 8, ta: 'தனுசு', en: 'Dhanusu (Sagittarius)' },
  { id: 9, ta: 'மகரம்', en: 'Magaram (Capricorn)' },
  { id: 10, ta: 'கும்பம்', en: 'Kumbam (Aquarius)' },
  { id: 11, ta: 'மீனம்', en: 'Meenam (Pisces)' },
];

export const BIRTH_PLACE_PRESETS: Array<{
  name: string;
  ta: string;
  latitude: number;
  longitude: number;
  timezone: string;
}> = [
  { name: 'Coimbatore', ta: 'கோயம்புத்தூர்', latitude: 11.0168, longitude: 76.9558, timezone: 'Asia/Kolkata' },
  { name: 'Chennai', ta: 'சென்னை', latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata' },
  { name: 'Madurai', ta: 'மதுரை', latitude: 9.9252, longitude: 78.1198, timezone: 'Asia/Kolkata' },
  { name: 'Trichy', ta: 'திருச்சி', latitude: 10.7905, longitude: 78.7047, timezone: 'Asia/Kolkata' },
  { name: 'Salem', ta: 'சேலம்', latitude: 11.6643, longitude: 78.1460, timezone: 'Asia/Kolkata' },
  { name: 'Tirunelveli', ta: 'திருநெல்வேலி', latitude: 8.7139, longitude: 77.7567, timezone: 'Asia/Kolkata' },
  { name: 'Erode', ta: 'ஈரோடு', latitude: 11.3410, longitude: 77.7172, timezone: 'Asia/Kolkata' },
  { name: 'Bengaluru', ta: 'பெங்களூரு', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata' },
];

export interface BirthInput {
  dob: string; // YYYY-MM-DD
  hour12: number; // 1..12
  minute: number; // 0..59
  ampm: 'AM' | 'PM';
  placeName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  manualBird?: BirdCode | null;
}

export interface ChartBodyPosition {
  code: string;
  ta: string;
  isLagna?: boolean;
  siderealLon: number;
  d1Rasi: number; // 0..11 (Mesham..Meenam)
  d9Rasi: number; // 0..11 (Mesham..Meenam)
}

export interface BirthCalculationResult {
  enteredDob: string;
  enteredTime12h: string;
  birthUtc: Date;
  astroDate: string;
  ayanamsaDeg: number;
  siderealMoonLon: number;
  nakshatra: { id: string; ta: string; en: string; bird: BirdCode };
  padham: 1 | 2 | 3 | 4;
  rasi: { id: number; ta: string; en: string };
  weekdayIndex: number;
  lunarPhase: LunarPhase;
  birthBird: BirdCode;
  birthBirdActivity: ActivityCode | null;
  birthBirdSlot: PanchapakshiSlot | null;
  adhikaraBirds: BirdCode[];
  padupakshiBirds: BirdCode[];
  isBeforeSunrise: boolean;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  birthBirdSlots: PanchapakshiSlot[];
  horaSlots: HoraSlot[];
  gowriSlots: GowriSlot[];
  chartBodies: ChartBodyPosition[];
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function getLahiriAyanamsaDeg(dateUtc: Date): number {
  const jd = dateUtc.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525.0;
  return 23.85305556 + t * 1.39697128;
}

function computeAscendantTropical(
  dateUtc: Date,
  latitude: number,
  longitude: number,
): number {
  const jd = dateUtc.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525.0;
  const epsRad = ((23.4392911 - 0.0130042 * t) * Math.PI) / 180;
  const gstHours = Astronomy.SiderealTime(dateUtc);
  const lstRad = (normalizeDeg(gstHours * 15 + longitude) * Math.PI) / 180;
  const latRad = (latitude * Math.PI) / 180;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  return normalizeDeg((Math.atan2(y, x) * 180) / Math.PI);
}

function computeAllChartBodies(
  dateUtc: Date,
  latitude: number,
  longitude: number,
  ayanamsaDeg: number,
): ChartBodyPosition[] {
  const jd = dateUtc.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525.0;

  const makePos = (
    code: string,
    ta: string,
    tropLon: number,
    isLagna = false,
  ): ChartBodyPosition => {
    const siderealLon = normalizeDeg(tropLon - ayanamsaDeg);
    const d1Rasi = Math.floor(siderealLon / 30) % 12;
    const d9Rasi = Math.floor((siderealLon * 9) / 30) % 12;
    return { code, ta, isLagna, siderealLon, d1Rasi, d9Rasi };
  };

  const geoLon = (body: Astronomy.Body) =>
    Astronomy.Ecliptic(Astronomy.GeoVector(body, dateUtc, true)).elon;

  const lagnaTrop = computeAscendantTropical(dateUtc, latitude, longitude);
  const rahuTrop = normalizeDeg(125.04452 - 1934.136261 * t);
  const ketuTrop = normalizeDeg(rahuTrop + 180);

  return [
    makePos('LAG', 'லக்', lagnaTrop, true),
    makePos('SUN', 'சூரி', Astronomy.SunPosition(dateUtc).elon),
    makePos('MOO', 'சந்', geoLon(Astronomy.Body.Moon)),
    makePos('MAR', 'செவ்', geoLon(Astronomy.Body.Mars)),
    makePos('MER', 'புத', geoLon(Astronomy.Body.Mercury)),
    makePos('JUP', 'குரு', geoLon(Astronomy.Body.Jupiter)),
    makePos('VEN', 'சுக்', geoLon(Astronomy.Body.Venus)),
    makePos('SAT', 'சனி', geoLon(Astronomy.Body.Saturn)),
    makePos('RAH', 'ராகு', rahuTrop),
    makePos('KET', 'கேது', ketuTrop),
  ];
}

export function buildBirthUtcDate(
  dob: string,
  hour12: number,
  minute: number,
  ampm: 'AM' | 'PM',
  timezone: string,
): Date {
  let hour24 = hour12 % 12;
  if (ampm === 'PM') hour24 += 12;
  const hh = String(hour24).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const refDate = new Date(`${dob}T12:00:00Z`);
  const tzOffsetMin = Math.round(
    (new Date(refDate.toLocaleString('en-US', { timeZone: timezone })).getTime() -
      new Date(refDate.toLocaleString('en-US', { timeZone: 'UTC' })).getTime()) /
      60000,
  );
  const sign = tzOffsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(tzOffsetMin);
  const offH = String(Math.floor(absMin / 60)).padStart(2, '0');
  const offM = String(absMin % 60).padStart(2, '0');
  return new Date(`${dob}T${hh}:${mm}:00${sign}${offH}:${offM}`);
}

export async function calculateBirthDetails(
  input: BirthInput,
): Promise<BirthCalculationResult> {
  const birthUtc = buildBirthUtcDate(
    input.dob,
    input.hour12,
    input.minute,
    input.ampm,
    input.timezone,
  );

  // 1. Sidereal Moon Longitude (Lahiri Ayanamsa)
  const vec = Astronomy.GeoVector(Astronomy.Body.Moon, birthUtc, true);
  const tropLon = Astronomy.Ecliptic(vec).elon;
  const ayanamsaDeg = getLahiriAyanamsaDeg(birthUtc);
  const siderealMoonLon = ((tropLon - ayanamsaDeg) % 360 + 360) % 360;

  const nakIndex = Math.floor(siderealMoonLon / (360 / 27)) % 27;
  const nakshatra = NAKSHATRA_LIST[nakIndex];
  const padham = (Math.floor((siderealMoonLon % (360 / 27)) / (360 / 108)) + 1) as
    | 1
    | 2
    | 3
    | 4;
  const rasiIndex = Math.floor(siderealMoonLon / 30) % 12;
  const rasi = RASI_LIST[rasiIndex];

  // 2. Astrological date (sunrise-to-sunrise) for Panchapakshi
  const astroDate = getAstrologicalDateString(
    birthUtc,
    input.latitude,
    input.longitude,
    input.timezone,
  );
  const isBeforeSunrise = astroDate !== input.dob;

  const solar = calculateSolarTimes(astroDate, input.latitude, input.longitude);
  if (!solar.sunrise || !solar.sunset || !solar.nextSunrise) {
    throw new Error('Unable to compute sunrise/sunset for the birth location and date.');
  }

  const [ay, am, ad] = astroDate.split('-').map(Number);
  const weekdayIndex = new Date(Date.UTC(ay, am - 1, ad, 12, 0, 0)).getUTCDay();
  const lunarPhase = calculateAstronomicalLunarPhase(solar.sunrise).phase;
  if (!lunarPhase) {
    throw new Error('Unable to determine lunar phase for the birth date.');
  }

  const effectiveBird: BirdCode = input.manualBird ?? nakshatra.bird;

  const [dailyBundle, allBirdsSlots, gowriSlots] = await Promise.all([
    runDailyCalculation({
      location: {
        id: 'birth-location',
        name: input.placeName,
        name_ta: input.placeName,
        latitude: input.latitude,
        longitude: input.longitude,
        timezone: input.timezone,
        is_default: false,
      },
      calcDate: astroDate,
      lunarPhase,
      birdCode: effectiveBird,
    }),
    calculateAllBirdsIntervals({
      sunrise: solar.sunrise,
      sunset: solar.sunset,
      nextSunrise: solar.nextSunrise,
      weekdayIndex,
      lunarPhase,
    }),
    calculateGowriSlots({
      sunrise: solar.sunrise,
      sunset: solar.sunset,
      nextSunrise: solar.nextSunrise,
      weekdayIndex,
    }),
  ]);
  const horaSlots = dailyBundle.horaSlots;

  const birthMs = birthUtc.getTime();
  const currentAll = getAllBirdsCurrentActivity(allBirdsSlots, birthMs);
  const birthBirdEntry = currentAll.find((b) => b.birdCode === effectiveBird);
  const { adhikaraBirds, padupakshiBirds } =
    getAllBirdsPeriodClassifications(currentAll);

  const hhStr = String(input.hour12).padStart(2, '0');
  const mmStr = String(input.minute).padStart(2, '0');

  const chartBodies = computeAllChartBodies(
    birthUtc,
    input.latitude,
    input.longitude,
    ayanamsaDeg,
  );

  return {
    enteredDob: input.dob,
    enteredTime12h: `${hhStr}:${mmStr} ${input.ampm}`,
    birthUtc,
    astroDate,
    ayanamsaDeg,
    siderealMoonLon,
    nakshatra,
    padham,
    rasi,
    weekdayIndex,
    lunarPhase,
    birthBird: effectiveBird,
    birthBirdActivity: birthBirdEntry?.activity ?? null,
    birthBirdSlot: birthBirdEntry?.slot ?? null,
    adhikaraBirds,
    padupakshiBirds,
    isBeforeSunrise,
    sunrise: solar.sunrise,
    sunset: solar.sunset,
    nextSunrise: solar.nextSunrise,
    birthBirdSlots: dailyBundle.panchapakshiSlots,
    horaSlots,
    gowriSlots,
    chartBodies,
  };
}
