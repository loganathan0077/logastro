import { describe, expect, it } from 'vitest';
import { calculateSolarTimes } from './solarService';
import {
  calculateGowriSlots,
  findNextGowriSlot,
  formatGowriCountdown,
} from './gowriEngine';
import { computeTimelinePercent } from '../components/CombinedLiveTimeline';

describe('Gowri Panchangam Engine (Live Supabase)', () => {
  it('loads all 7 weekdays (112 entries: 8 day + 8 night per weekday) with no gaps or overlaps', async () => {
    const solar = calculateSolarTimes('2026-12-30', 11.0168, 76.9558);
    expect(solar.available).toBe(true);

    let totalSlots = 0;
    for (let weekday = 0; weekday < 7; weekday++) {
      const slots = await calculateGowriSlots({
        sunrise: solar.sunrise!,
        sunset: solar.sunset!,
        nextSunrise: solar.nextSunrise!,
        weekdayIndex: weekday,
      });

      expect(slots).toHaveLength(16);
      const day = slots.filter((s) => s.part === 'day');
      const night = slots.filter((s) => s.part === 'night');
      expect(day).toHaveLength(8);
      expect(night).toHaveLength(8);

      expect(day[0].startAt.getTime()).toBe(solar.sunrise!.getTime());
      expect(day[7].endAt.getTime()).toBe(solar.sunset!.getTime());
      expect(night[0].startAt.getTime()).toBe(solar.sunset!.getTime());
      expect(night[7].endAt.getTime()).toBe(solar.nextSunrise!.getTime());

      for (let i = 0; i < slots.length - 1; i++) {
        expect(slots[i].endAt.getTime()).toBe(slots[i + 1].startAt.getTime());
      }
      totalSlots += slots.length;
    }

    expect(totalSlots).toBe(112);
  });

  it('finds Next Gowri across daytime, sunset, midnight, and next-day sunrise transitions', async () => {
    const solar = calculateSolarTimes('2026-12-30', 11.0168, 76.9558);
    const todaySlots = await calculateGowriSlots({
      sunrise: solar.sunrise!,
      sunset: solar.sunset!,
      nextSunrise: solar.nextSunrise!,
      weekdayIndex: 3, // Wednesday
    });

    const nextSolar = calculateSolarTimes('2026-12-31', 11.0168, 76.9558);
    const tomorrowSlots = await calculateGowriSlots({
      sunrise: nextSolar.sunrise!,
      sunset: nextSolar.sunset!,
      nextSunrise: nextSolar.nextSunrise!,
      weekdayIndex: 4, // Thursday
    });

    // Daytime slot 1 -> slot 2
    const nextDay2 = findNextGowriSlot(
      todaySlots,
      todaySlots[0].startAt.getTime() + 1000,
      tomorrowSlots[0],
    );
    expect(nextDay2?.part).toBe('day');
    expect(nextDay2?.slotIndex).toBe(2);

    // Sunset transition: day slot 8 -> night slot 1
    const nextNight1 = findNextGowriSlot(
      todaySlots,
      todaySlots[7].startAt.getTime() + 1000,
      tomorrowSlots[0],
    );
    expect(nextNight1?.part).toBe('night');
    expect(nextNight1?.slotIndex).toBe(1);

    // After night slot 8 starts -> next day's first daytime slot
    const nextMorning = findNextGowriSlot(
      todaySlots,
      todaySlots[15].startAt.getTime() + 1000,
      tomorrowSlots[0],
    );
    expect(nextMorning?.part).toBe('day');
    expect(nextMorning?.slotIndex).toBe(1);
    expect(nextMorning?.startAt.getTime()).toBe(nextSolar.sunrise!.getTime());
  });

  it('formats Tamil and English countdowns accurately', () => {
    const now = 1_700_000_000_000;
    const in25Min = now + 25 * 60_000;
    expect(formatGowriCountdown(in25Min, now, 'ta')).toBe('தொடங்க இன்னும் 25 நிமிடங்கள்');
    expect(formatGowriCountdown(in25Min, now, 'en')).toBe('Starts in 25 min');
  });

  it('computes shared timeline percentage accurately across sunrise, sunset, and next sunrise', () => {
    const start = 1_000_000;
    const total = 86_400_000;
    expect(computeTimelinePercent(start, start, total)).toBe(0);
    expect(computeTimelinePercent(start + total / 2, start, total)).toBe(50);
    expect(computeTimelinePercent(start + total, start, total)).toBe(100);
    expect(computeTimelinePercent(start - 5000, start, total)).toBe(0);
  });
});
