import { describe, expect, it } from 'vitest';
import {
  ACTIVITY_STRENGTH,
  ALL_BIRD_CODES,
  calculateAllBirdsIntervals,
  classifyPadupakshiRaw,
  getAllBirdsCurrentActivity,
  getAllBirdsFullDayClassifications,
  getAllBirdsPeriodClassifications,
} from '../panchapakshiEngine';

describe('All-Birds Pancha Pakshi Current Activity', () => {
  it('calculates distinct daytime and nighttime intervals for all 5 birds across Valarpirai & Theipirai', async () => {
    const sunrise = new Date('2026-12-30T01:09:00.000Z'); // 06:39 AM IST
    const sunset = new Date('2026-12-30T12:39:00.000Z');  // 06:09 PM IST
    const nextSunrise = new Date('2026-12-31T01:09:30.000Z');

    const valarpiraiWed = await calculateAllBirdsIntervals({
      sunrise,
      sunset,
      nextSunrise,
      weekdayIndex: 3, // Wednesday
      lunarPhase: 'valarpirai',
    });

    const theipiraiThu = await calculateAllBirdsIntervals({
      sunrise,
      sunset,
      nextSunrise,
      weekdayIndex: 4, // Thursday
      lunarPhase: 'theipirai',
    });

    for (const bird of ALL_BIRD_CODES) {
      expect(valarpiraiWed[bird]).toHaveLength(10);
      expect(theipiraiThu[bird]).toHaveLength(10);
    }

    // Daytime check (10:00 AM IST = 04:30 UTC)
    const dayMs = new Date('2026-12-30T04:30:00.000Z').getTime();
    const dayStatus = getAllBirdsCurrentActivity(valarpiraiWed, dayMs);
    expect(dayStatus).toHaveLength(5);
    const dayActivities = new Set(dayStatus.map((s) => s.activity));
    expect(dayActivities.size).toBeGreaterThan(1);
    for (const item of dayStatus) {
      expect(item.activity).not.toBeNull();
      expect(item.strength).toBe(ACTIVITY_STRENGTH[item.activity!]);
    }

    // Nighttime check (09:00 PM IST = 15:30 UTC)
    const nightMs = new Date('2026-12-30T15:30:00.000Z').getTime();
    const nightStatus = getAllBirdsCurrentActivity(valarpiraiWed, nightMs);
    expect(nightStatus).toHaveLength(5);
    for (const item of nightStatus) {
      expect(item.slot?.part).toBe('night');
      expect(item.strength).toBe(ACTIVITY_STRENGTH[item.activity!]);
    }
  });

  it('identifies Adhikara Pakshi and Padupakshi strictly from source classifications (including multiple or none)', () => {
    const baseSlot = {
      slotIndex: 1,
      part: 'day' as const,
      startAt: new Date('2026-12-30T01:09:00.000Z'),
      endAt: new Date('2026-12-30T03:27:00.000Z'),
      finalStatus: 'normal' as const,
    };

    // Case 1: Multiple matching birds, and one bird doing 'arasu' WITHOUT isAdhikaraPakshi
    const mixed = getAllBirdsCurrentActivity(
      {
        vallooru: [{ ...baseSlot, activity: 'arasu', isAdhikaraPakshi: false, isPadupakshi: false }],
        aanthai: [{ ...baseSlot, activity: 'oon', isAdhikaraPakshi: true, isPadupakshi: false }],
        kagam: [{ ...baseSlot, activity: 'nadai', isAdhikaraPakshi: true, isPadupakshi: false }],
        kozhi: [{ ...baseSlot, activity: 'thuyil', isAdhikaraPakshi: false, isPadupakshi: true }],
        mayil: [{ ...baseSlot, activity: 'saavu', isAdhikaraPakshi: false, isPadupakshi: true }],
      },
      new Date('2026-12-30T02:00:00.000Z').getTime(),
    );

    const mixedClass = getAllBirdsPeriodClassifications(mixed);
    expect(mixedClass.adhikaraBirds).toEqual(['aanthai', 'kagam']);
    expect(mixedClass.padupakshiBirds).toEqual(['kozhi', 'mayil']);

    // Case 2: No matching classifications
    const noneClass = getAllBirdsPeriodClassifications(
      getAllBirdsCurrentActivity(
        {
          vallooru: [{ ...baseSlot, activity: 'arasu', isAdhikaraPakshi: false, isPadupakshi: false }],
          aanthai: [{ ...baseSlot, activity: 'oon', isAdhikaraPakshi: false, isPadupakshi: false }],
          kagam: [{ ...baseSlot, activity: 'nadai', isAdhikaraPakshi: false, isPadupakshi: false }],
          kozhi: [{ ...baseSlot, activity: 'thuyil', isAdhikaraPakshi: false, isPadupakshi: false }],
          mayil: [{ ...baseSlot, activity: 'saavu', isAdhikaraPakshi: false, isPadupakshi: false }],
        },
        new Date('2026-12-30T02:00:00.000Z').getTime(),
      ),
    );
    expect(noneClass.adhikaraBirds).toEqual([]);
    expect(noneClass.padupakshiBirds).toEqual([]);
  });

  it('computes full-day day/night Adhikara and Padupakshi for Thursday + Theipirai from live source schedules', async () => {
    const sunrise = new Date('2026-12-31T01:09:30.000Z');
    const sunset = new Date('2026-12-31T12:39:30.000Z');
    const nextSunrise = new Date('2027-01-01T01:10:00.000Z');

    const thuTheipirai = await calculateAllBirdsIntervals({
      sunrise,
      sunset,
      nextSunrise,
      weekdayIndex: 4, // Thursday
      lunarPhase: 'theipirai',
    });

    const fullDay = getAllBirdsFullDayClassifications(thuTheipirai);
    expect(fullDay.adhikaraDay).toEqual(['aanthai']);
    expect(fullDay.adhikaraNight).toEqual(['kagam']);
    expect(fullDay.paduDay).toEqual(['kozhi']);
    expect(fullDay.paduNight).toEqual(['kozhi']);
  });

  it('identifies வல்லூறு as Adhikara Pakshi for Friday + Theipirai + Daytime (colour_note_ta = ஆம்)', async () => {
    const sunrise = new Date('2027-01-01T01:09:30.000Z');
    const sunset = new Date('2027-01-01T12:40:00.000Z');
    const nextSunrise = new Date('2027-01-02T01:10:00.000Z');

    const friTheipirai = await calculateAllBirdsIntervals({
      sunrise,
      sunset,
      nextSunrise,
      weekdayIndex: 5, // Friday
      lunarPhase: 'theipirai',
    });

    const fullDay = getAllBirdsFullDayClassifications(friTheipirai);
    expect(fullDay.adhikaraDay).toContain('vallooru');
  });

  it('classifies padupakshi_raw states (ஆம் -> padupakshi, இல்லை -> adhikara, சரிபார்க்கப்படவில்லை/null -> unverified)', () => {
    expect(classifyPadupakshiRaw('ஆம்')).toBe('padupakshi');
    expect(classifyPadupakshiRaw('இல்லை')).toBe('adhikara');
    expect(classifyPadupakshiRaw('சரிபார்க்கப்படவில்லை')).toBe('unverified');
    expect(classifyPadupakshiRaw(null)).toBe('unverified');
    expect(classifyPadupakshiRaw(undefined)).toBe('unverified');
  });
});
