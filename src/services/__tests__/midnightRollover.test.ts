import { describe, expect, it } from 'vitest';
import {
  calculateSolarTimes,
  getAstrologicalDateString,
} from '../solarService';
import { calculateVallooruIntervals } from '../panchapakshiEngine';
import { calculateHoraSlots, getCurrentHora } from '../horaEngine';
import { calculateGowriSlots } from '../gowriEngine';

describe('Midnight (12:00 AM) Rollover — Panchapakshi, Hora & Gowri', () => {
  const lat = 11.0168;
  const lng = 76.9558;
  const tz = 'Asia/Kolkata';

  it('keeps Thursday (2026-12-31) as the active astrological day after midnight until Friday sunrise', () => {
    const timestamps = [
      '2026-12-31T23:59:00+05:30', // 11:59 PM Thu
      '2027-01-01T00:00:00+05:30', // 12:00 AM Fri
      '2027-01-01T00:01:00+05:30', // 12:01 AM Fri
      '2027-01-01T01:00:00+05:30', // 01:00 AM Fri
      '2027-01-01T03:00:00+05:30', // 03:00 AM Fri
      '2027-01-01T05:59:00+05:30', // 05:59 AM Fri
    ];

    for (const iso of timestamps) {
      const d = new Date(iso);
      expect(getAstrologicalDateString(d, lat, lng, tz)).toBe('2026-12-31');
    }

    // At/after Friday sunrise (06:45 AM IST), switches to 2027-01-01
    const afterSunrise = new Date('2027-01-01T06:45:00+05:30');
    expect(getAstrologicalDateString(afterSunrise, lat, lng, tz)).toBe('2027-01-01');
  });

  it('returns active Panchapakshi, Hora, and Gowri slots across 11:59 PM through 05:59 AM and next sunrise', async () => {
    const solar = calculateSolarTimes('2026-12-31', lat, lng);
    const weekdayIndex = 4; // Thursday

    const [pakshiSlots, horaSlots, gowriSlots] = await Promise.all([
      calculateVallooruIntervals({
        sunrise: solar.sunrise!,
        sunset: solar.sunset!,
        nextSunrise: solar.nextSunrise!,
        weekdayIndex,
        lunarPhase: 'theipirai',
        birdCode: 'vallooru',
      }),
      calculateHoraSlots({
        sunrise: solar.sunrise!,
        sunset: solar.sunset!,
        nextSunrise: solar.nextSunrise!,
        weekdayIndex,
      }),
      calculateGowriSlots({
        sunrise: solar.sunrise!,
        sunset: solar.sunset!,
        nextSunrise: solar.nextSunrise!,
        weekdayIndex,
      }),
    ]);

    const nightCheckpoints = [
      '2026-12-31T23:59:00+05:30',
      '2027-01-01T00:00:00+05:30',
      '2027-01-01T00:01:00+05:30',
      '2027-01-01T01:00:00+05:30',
      '2027-01-01T03:00:00+05:30',
      '2027-01-01T05:59:00+05:30',
    ];

    for (const iso of nightCheckpoints) {
      const ms = new Date(iso).getTime();
      const p = pakshiSlots.find((s) => ms >= s.startAt.getTime() && ms < s.endAt.getTime());
      const h = getCurrentHora(ms, horaSlots);
      const g = gowriSlots.find((s) => ms >= s.startAt.getTime() && ms < s.endAt.getTime());

      expect(p).toBeDefined();
      expect(p?.part).toBe('night');
      expect(h).toBeDefined();
      expect(h?.part).toBe('night');
      expect(g).toBeDefined();
      expect(g?.part).toBe('night');
    }
  });
});
