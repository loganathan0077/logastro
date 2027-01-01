import * as SunCalc from 'suncalc';

export interface SolarTimesResult {
  calcDate: string; // YYYY-MM-DD in target timezone
  sunrise: Date | null;
  sunset: Date | null;
  nextSunrise: Date | null;
  available: boolean;
  error?: string;
}

/**
 * Parses a YYYY-MM-DD string into a UTC noon Date for SunCalc,
 * avoiding local-browser timezone shifts.
 */
function parseDateAtNoonUtc(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

function addDays(dateStr: string, days: number): string {
  const dt = parseDateAtNoonUtc(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/**
 * Calculates sunrise, sunset for `dateStr` (YYYY-MM-DD) and next day's sunrise
 * using SunCalc. Never fabricates values if solar events are unavailable.
 */
export function calculateSolarTimes(
  dateStr: string,
  latitude: number,
  longitude: number,
): SolarTimesResult {
  const todayUtc = parseDateAtNoonUtc(dateStr);
  const tomorrowUtc = parseDateAtNoonUtc(addDays(dateStr, 1));

  if (Number.isNaN(todayUtc.getTime()) || Number.isNaN(tomorrowUtc.getTime())) {
    return {
      calcDate: dateStr,
      sunrise: null,
      sunset: null,
      nextSunrise: null,
      available: false,
      error: 'Invalid date provided.',
    };
  }

  const todayTimes = SunCalc.getTimes(todayUtc, latitude, longitude);
  const tomorrowTimes = SunCalc.getTimes(tomorrowUtc, latitude, longitude);

  const sunrise =
    todayTimes.sunrise && !Number.isNaN(todayTimes.sunrise.getTime())
      ? todayTimes.sunrise
      : null;
  const sunset =
    todayTimes.sunset && !Number.isNaN(todayTimes.sunset.getTime())
      ? todayTimes.sunset
      : null;
  const nextSunrise =
    tomorrowTimes.sunrise && !Number.isNaN(tomorrowTimes.sunrise.getTime())
      ? tomorrowTimes.sunrise
      : null;

  if (!sunrise || !sunset || !nextSunrise) {
    return {
      calcDate: dateStr,
      sunrise,
      sunset,
      nextSunrise,
      available: false,
      error: 'Sunrise or sunset unavailable for this location and date.',
    };
  }

  return {
    calcDate: dateStr,
    sunrise,
    sunset,
    nextSunrise,
    available: true,
  };
}

/**
 * Returns YYYY-MM-DD in the given IANA timezone (e.g. 'Asia/Kolkata').
 */
export function getLocalDateString(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Returns the active astrological calendar date (YYYY-MM-DD) for `now`
 * at the given location. In Tamil Panchangam / Jyotisha, a day runs from
 * sunrise to the next day's sunrise; therefore, between 00:00 AM and
 * today's sunrise, the active astrological day is yesterday.
 */
export function getAstrologicalDateString(
  now: Date,
  latitude: number,
  longitude: number,
  timezone: string,
): string {
  const todayStr = getLocalDateString(now, timezone);
  const todaySolar = calculateSolarTimes(todayStr, latitude, longitude);
  if (todaySolar.sunrise && now.getTime() < todaySolar.sunrise.getTime()) {
    const [y, m, d] = todayStr.split('-').map(Number);
    const prev = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
    return prev.toISOString().slice(0, 10);
  }
  return todayStr;
}

/**
 * Formats a Date in the specified IANA timezone.
 */
export function formatTimeInZone(
  date: Date | null,
  timezone: string,
  lang: 'ta' | 'en' = 'en',
  includeSeconds = true,
): string {
  if (!date) return '--:--';
  return date.toLocaleTimeString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hour12: true,
    timeZone: timezone,
  });
}
