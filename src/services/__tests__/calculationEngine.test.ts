import { describe, expect, it } from 'vitest';
import { calculateSolarTimes } from '../solarService';
import { calculateVallooruIntervals } from '../panchapakshiEngine';
import { calculateHoraSlots } from '../horaEngine';
import {
  DEFAULT_COIMBATORE_LOCATION,
  requestBrowserGps,
} from '../locationService';
import { runDailyCalculation } from '../calculationOrchestrator';
import { ACTIVITY_LABELS, PLANET_LABELS } from '../../i18n/labels';
import { calculateAstronomicalLunarPhase } from '../lunarPhaseService';

describe('Stage 4 — Astronomical, Panchapakshi & Hora Engine', () => {
  it('calculates Coimbatore solar times for multiple dates without fixed 6AM/6PM', () => {
    const june = calculateSolarTimes('2026-06-21', 11.0168, 76.9558);
    const dec = calculateSolarTimes('2026-12-21', 11.0168, 76.9558);

    expect(june.available).toBe(true);
    expect(dec.available).toBe(true);
    expect(june.sunrise).not.toBeNull();
    expect(june.sunset).not.toBeNull();
    expect(june.nextSunrise).not.toBeNull();
    // Day length in June is longer than in December in Coimbatore
    const juneDayMs = june.sunset!.getTime() - june.sunrise!.getTime();
    const decDayMs = dec.sunset!.getTime() - dec.sunrise!.getTime();
    expect(juneDayMs).toBeGreaterThan(decDayMs);
  });

  it('produces exactly 10 Panchapakshi intervals with no gaps or overlaps', async () => {
    const solar = calculateSolarTimes('2026-12-29', 11.0168, 76.9558);
    const slots = await calculateVallooruIntervals({
      sunrise: solar.sunrise!,
      sunset: solar.sunset!,
      nextSunrise: solar.nextSunrise!,
      weekdayIndex: 2, // Tuesday
      lunarPhase: 'valarpirai',
    });

    expect(slots).toHaveLength(10);
    expect(slots[0].startAt.getTime()).toBe(solar.sunrise!.getTime());
    expect(slots[4].endAt.getTime()).toBe(solar.sunset!.getTime());
    expect(slots[5].startAt.getTime()).toBe(solar.sunset!.getTime());
    expect(slots[9].endAt.getTime()).toBe(solar.nextSunrise!.getTime());

    for (let i = 0; i < slots.length - 1; i++) {
      expect(slots[i].endAt.getTime()).toBe(slots[i + 1].startAt.getTime());
    }
  });

  it('produces exactly 24 Hora slots with no gaps or overlaps and correct weekday lord', async () => {
    const solar = calculateSolarTimes('2026-12-29', 11.0168, 76.9558);
    const horas = await calculateHoraSlots({
      sunrise: solar.sunrise!,
      sunset: solar.sunset!,
      nextSunrise: solar.nextSunrise!,
      weekdayIndex: 2, // Tuesday -> Mars first
    });

    expect(horas).toHaveLength(24);
    expect(horas[0].planet).toBe('mars');
    expect(horas[0].isSubha).toBe(false);
    expect(horas[0].startAt.getTime()).toBe(solar.sunrise!.getTime());
    expect(horas[11].endAt.getTime()).toBe(solar.sunset!.getTime());
    expect(horas[12].startAt.getTime()).toBe(solar.sunset!.getTime());
    expect(horas[23].endAt.getTime()).toBe(solar.nextSunrise!.getTime());

    for (let i = 0; i < horas.length - 1; i++) {
      expect(horas[i].endAt.getTime()).toBe(horas[i + 1].startAt.getTime());
    }
  });

  it('enforces Padupakshi override over Arasu and Subha Hora overlap', async () => {
    // Valarpirai Thursday (weekdayIndex = 4) is Padupakshi
    const bundle = await runDailyCalculation({
      location: DEFAULT_COIMBATORE_LOCATION,
      calcDate: '2026-12-31', // Thursday
      lunarPhase: 'valarpirai',
    });

    expect(bundle.panchapakshiSlots.every((s) => s.isPadupakshi)).toBe(true);
    expect(bundle.panchapakshiSlots.every((s) => s.finalStatus === 'padupakshi')).toBe(true);
    expect(bundle.favourableWindows).toHaveLength(0);
  });

  it('provides bilingual Tamil and English labels', () => {
    expect(ACTIVITY_LABELS.arasu.ta).toBe('அரசு');
    expect(ACTIVITY_LABELS.arasu.en).toBe('Arasu');
    expect(PLANET_LABELS.jupiter.ta).toContain('குரு');
    expect(PLANET_LABELS.jupiter.en).toBe('Jupiter');
  });

  it('handles repeat calculations idempotently without duplicating slots', async () => {
    const first = await runDailyCalculation({
      location: DEFAULT_COIMBATORE_LOCATION,
      calcDate: '2026-12-29',
      lunarPhase: 'valarpirai',
    });
    const second = await runDailyCalculation({
      location: DEFAULT_COIMBATORE_LOCATION,
      calcDate: '2026-12-29',
      lunarPhase: 'valarpirai',
    });

    expect(first.panchapakshiSlots).toHaveLength(10);
    expect(second.panchapakshiSlots).toHaveLength(10);
    expect(first.horaSlots).toHaveLength(24);
    expect(second.horaSlots).toHaveLength(24);
  });

  it('handles unavailable solar events and GPS denial gracefully', async () => {
    // Polar night at 89°N in December -> sunrise/sunset unavailable
    const polar = calculateSolarTimes('2026-12-21', 89.0, 0.0);
    expect(polar.available).toBe(false);
    expect(polar.sunrise).toBeNull();

    const gps = await requestBrowserGps();
    expect(gps.coords).toBeNull();
    expect(gps.error).toBeTruthy();

    const unavailableLunar = calculateAstronomicalLunarPhase(null);
    expect(unavailableLunar.phase).toBeNull();
    expect(unavailableLunar.source).toBe('unavailable');
  });

  it('calculates astronomical lunar phase at local sunrise', () => {
    const solar = calculateSolarTimes('2026-12-29', 11.0168, 76.9558);
    const lunar = calculateAstronomicalLunarPhase(solar.sunrise);
    expect(lunar.source).toBe('astronomical');
    expect(['valarpirai', 'theipirai']).toContain(lunar.phase);
  });
});
