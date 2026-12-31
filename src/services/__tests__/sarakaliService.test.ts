import { describe, expect, it } from 'vitest';
import { getSarakaliForDate } from '../sarakaliService';

describe('Sarakali (சரகலை) Traditional Mapping', () => {
  // 2026-12-27 = Sunday (0) .. 2027-01-02 = Saturday (6)
  const datesByWeekday = [
    new Date('2026-12-27T12:00:00+05:30'), // 0: Sunday
    new Date('2026-12-28T12:00:00+05:30'), // 1: Monday
    new Date('2026-12-29T12:00:00+05:30'), // 2: Tuesday
    new Date('2026-12-30T12:00:00+05:30'), // 3: Wednesday
    new Date('2026-12-31T12:00:00+05:30'), // 4: Thursday
    new Date('2027-01-01T12:00:00+05:30'), // 5: Friday
    new Date('2027-01-02T12:00:00+05:30'), // 6: Saturday
  ];

  it('returns the exact traditional Sarakali for all 7 weekdays under Valarpirai', () => {
    const expected = [
      'suryakalai',   // Sun
      'chandrakalai', // Mon
      'suryakalai',   // Tue
      'chandrakalai', // Wed
      'chandrakalai', // Thu
      'chandrakalai', // Fri
      'suryakalai',   // Sat
    ];
    datesByWeekday.forEach((d, idx) => {
      const res = getSarakaliForDate(d, 'valarpirai');
      expect(res.type).toBe(expected[idx]);
    });
  });

  it('returns the exact traditional Sarakali for all 7 weekdays under Theipirai', () => {
    const expected = [
      'suryakalai',   // Sun
      'chandrakalai', // Mon
      'suryakalai',   // Tue
      'chandrakalai', // Wed
      'suryakalai',   // Thu
      'chandrakalai', // Fri
      'suryakalai',   // Sat
    ];
    datesByWeekday.forEach((d, idx) => {
      const res = getSarakaliForDate(d, 'theipirai');
      expect(res.type).toBe(expected[idx]);
    });
  });

  it('verifies Thursday Valarpirai = Chandrakalai (🌙) and Thursday Theipirai = Suryakalai (☀️)', () => {
    const thu = datesByWeekday[4];
    const valar = getSarakaliForDate(thu, 'valarpirai');
    expect(valar.type).toBe('chandrakalai');
    expect(valar.symbol).toBe('🌙');
    expect(valar.nameTa).toBe('சந்திரகலை');
    expect(valar.nostrilTa).toBe('இடது நாசி');

    const thei = getSarakaliForDate(thu, 'theipirai');
    expect(thei.type).toBe('suryakalai');
    expect(thei.symbol).toBe('☀️');
    expect(thei.nameTa).toBe('சூரியகலை');
    expect(thei.nostrilTa).toBe('வலது நாசி');
  });
});
