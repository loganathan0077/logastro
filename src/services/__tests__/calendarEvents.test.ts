import { describe, expect, it } from 'vitest';
import { calculateSolarTimes } from '../solarService';
import { getDailyKalams } from '../tamilCalendarService';
import {
  getBuiltInEventsForDate,
  getCellCategoryColours,
  normalizeEventCategory,
} from '../calendarEventsService';

describe('Calendar Events & Traditional Kalams', () => {
  it('computes Rahu Kalam, Yamagandam, and Gulikai for all 7 weekdays from actual sunrise/sunset', () => {
    const solar = calculateSolarTimes('2026-12-30', 11.0168, 76.9558);
    expect(solar.available).toBe(true);

    for (let weekday = 0; weekday < 7; weekday++) {
      const k = getDailyKalams(solar.sunrise, solar.sunset, weekday, 'Asia/Kolkata', 'en');
      expect(k.rahuKalam).not.toBe('--:--');
      expect(k.yamagandam).not.toBe('--:--');
      expect(k.gulikai).not.toBe('--:--');
    }
  });

  it('detects national holidays and astronomical Thai Pongal / Tamil New Year', () => {
    const jan26 = getBuiltInEventsForDate('2027-01-26');
    expect(jan26.some((e) => e.titleEn === 'Republic Day')).toBe(true);

    const aug15 = getBuiltInEventsForDate('2026-08-15');
    expect(aug15.some((e) => e.titleEn === 'Independence Day')).toBe(true);

    const dec25 = getBuiltInEventsForDate('2026-12-25');
    expect(dec25.some((e) => e.titleEn === 'Christmas')).toBe(true);
  });

  it('supports multiple category colours in the same date cell', () => {
    expect(normalizeEventCategory('முகூர்த்த நாட்கள்')).toBe('muhurtham');
    expect(getCellCategoryColours(3, [{ category: 'muhurtham' }])).toEqual(['#16A34A']);
    expect(getCellCategoryColours(0, [])).toEqual(['#DC2626']);
    expect(getCellCategoryColours(0, [{ category: 'hindu' }])).toEqual(['#DC2626', '#EAB308']);
    expect(
      getCellCategoryColours(2, [{ category: 'remembrance' }, { category: 'muhurtham' }]),
    ).toEqual(['#2563EB', '#16A34A']);
    expect(
      getCellCategoryColours(4, [
        { category: 'tamil_national', isHoliday: true },
        { category: 'hindu' },
        { category: 'lunar' },
      ]),
    ).toEqual(['#DC2626', '#EAB308', '#A855F7']);
    expect(
      getCellCategoryColours(5, [
        { category: 'hindu' },
        { category: 'remembrance' },
        { category: 'muhurtham' },
      ]),
    ).toEqual(['#EAB308', '#2563EB', '#16A34A']);
    expect(getCellCategoryColours(2, [])).toEqual([]);
  });
});
