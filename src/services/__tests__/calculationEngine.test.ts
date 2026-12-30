import { describe, expect, it } from 'vitest';
import { calculateSolarTimes } from '../solarService';
import {
  calculateVallooruIntervals,
  isRedFillHex,
  isYellowFillHex,
} from '../panchapakshiEngine';
import { calculateHoraSlots, getCurrentHora } from '../horaEngine';
import { computeTimelinePercent } from '../../components/CombinedLiveTimeline';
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

  it('calculates distinct sunrise and sunset for Dec 29, 30, and 31, 2026 in Coimbatore', () => {
    const d29 = calculateSolarTimes('2026-12-29', 11.0168, 76.9558);
    const d30 = calculateSolarTimes('2026-12-30', 11.0168, 76.9558);
    const d31 = calculateSolarTimes('2026-12-31', 11.0168, 76.9558);

    expect(d29.available).toBe(true);
    expect(d30.available).toBe(true);
    expect(d31.available).toBe(true);

    expect(d29.sunrise!.getTime()).not.toBe(d30.sunrise!.getTime());
    expect(d30.sunrise!.getTime()).not.toBe(d31.sunrise!.getTime());
    expect(d29.sunset!.getTime()).not.toBe(d30.sunset!.getTime());
    expect(d30.sunset!.getTime()).not.toBe(d31.sunset!.getTime());
  });

  it('identifies next Hora across daytime, sunset, and nighttime transitions', async () => {
    const solar = calculateSolarTimes('2026-12-30', 11.0168, 76.9558);
    const horas = await calculateHoraSlots({
      sunrise: solar.sunrise!,
      sunset: solar.sunset!,
      nextSunrise: solar.nextSunrise!,
      weekdayIndex: 3, // Wednesday
    });

    // Daytime slot 1 -> slot 2
    const midSlot1 = horas[0].startAt.getTime() + 1000;
    const nextAfterSlot1 = horas.find((h) => h.startAt.getTime() > midSlot1);
    expect(nextAfterSlot1?.slotIndex).toBe(2);
    expect(nextAfterSlot1?.part).toBe('day');

    // Sunset transition: daytime slot 12 -> nighttime slot 1
    const midSlot12 = horas[11].startAt.getTime() + 1000;
    const nextAfterSunset = horas.find((h) => h.startAt.getTime() > midSlot12);
    expect(nextAfterSunset?.slotIndex).toBe(1);
    expect(nextAfterSunset?.part).toBe('night');
    expect(nextAfterSunset?.startAt.getTime()).toBe(solar.sunset!.getTime());

    // Nighttime slot 1 -> slot 2
    const midNight1 = horas[12].startAt.getTime() + 1000;
    const nextAfterNight1 = horas.find((h) => h.startAt.getTime() > midNight1);
    expect(nextAfterNight1?.slotIndex).toBe(2);
    expect(nextAfterNight1?.part).toBe('night');
  });

  it('aligns getCurrentHora with CombinedLiveTimeline marker across all 24 slots', async () => {
    const solar = calculateSolarTimes('2026-12-30', 11.0168, 76.9558);
    const horas = await calculateHoraSlots({
      sunrise: solar.sunrise!,
      sunset: solar.sunset!,
      nextSunrise: solar.nextSunrise!,
      weekdayIndex: 3,
    });

    const startMs = solar.sunrise!.getTime();
    const totalMs = solar.nextSunrise!.getTime() - startMs;

    for (const slot of horas) {
      const midMs = (slot.startAt.getTime() + slot.endAt.getTime()) / 2;
      const active = getCurrentHora(midMs, horas);
      expect(active?.part).toBe(slot.part);
      expect(active?.slotIndex).toBe(slot.slotIndex);
      expect(active?.planet).toBe(slot.planet);

      const markerPct = computeTimelinePercent(midMs, startMs, totalMs);
      const leftPct = computeTimelinePercent(slot.startAt.getTime(), startMs, totalMs);
      const rightPct = computeTimelinePercent(slot.endAt.getTime(), startMs, totalMs);
      expect(markerPct).toBeGreaterThanOrEqual(leftPct);
      expect(markerPct).toBeLessThanOrEqual(rightPct);
    }
  });

  it('returns neither Padupakshi nor Adhikara (இல்லை) for 2026-12-30 Wednesday Theipirai Vallooru', async () => {
    const bundle = await runDailyCalculation({
      location: DEFAULT_COIMBATORE_LOCATION,
      calcDate: '2026-12-30',
      lunarPhase: 'theipirai',
      birdCode: 'vallooru',
    });

    const daySlots = bundle.panchapakshiSlots.filter((s) => s.part === 'day');
    const nightSlots = bundle.panchapakshiSlots.filter((s) => s.part === 'night');
    expect(daySlots.some((s) => s.isPadupakshi)).toBe(false);
    expect(daySlots.some((s) => s.isAdhikaraPakshi)).toBe(false);
    expect(nightSlots.some((s) => s.isPadupakshi)).toBe(false);
    expect(nightSlots.some((s) => s.isAdhikaraPakshi)).toBe(false);
  });

  it('normalizes fill_hex for Yellow (FFF200 / #FFF200), Red (FF2020 / #FF2020), and NULL/unmarked', () => {
    expect(isYellowFillHex('FFF200')).toBe(true);
    expect(isYellowFillHex(' #fff200 ')).toBe(true);
    expect(isYellowFillHex(null)).toBe(false);
    expect(isYellowFillHex('')).toBe(false);

    expect(isRedFillHex('FF2020')).toBe(true);
    expect(isRedFillHex(' #ff2020 ')).toBe(true);
    expect(isRedFillHex(null)).toBe(false);
    expect(isRedFillHex('')).toBe(false);
  });
});
