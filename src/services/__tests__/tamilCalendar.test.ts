import { describe, expect, it } from 'vitest';
import { TAMIL_MONTHS, getTamilDate } from '../tamilCalendarService';
import { getNallaNeramSchedule } from '../nallaNeramService';

describe('Tamil Calendar Service', () => {
  it('supports all 12 Tamil months across the year', () => {
    const sampleDates = [
      '2026-04-20', // சித்திரை
      '2026-05-20', // வைகாசி
      '2026-06-20', // ஆனி
      '2026-07-20', // ஆடி
      '2026-08-20', // ஆவணி
      '2026-09-20', // புரட்டாசி
      '2026-10-20', // ஐப்பசி
      '2026-11-20', // கார்த்திகை
      '2026-12-20', // மார்கழி
      '2027-01-20', // தை
      '2027-02-20', // மாசி
      '2027-03-20', // பங்குனி
    ];

    const months = sampleDates.map((d) => getTamilDate(d).tamilMonth);
    expect(months).toEqual([...TAMIL_MONTHS]);
  });

  it('handles December-to-January transition (மார்கழி -> தை) and leap year', () => {
    const dec30 = getTamilDate('2026-12-30');
    expect(dec30.tamilMonth).toBe('மார்கழி');
    expect(dec30.tamilDay).toBeGreaterThanOrEqual(14);

    const jan15 = getTamilDate('2027-01-15');
    expect(jan15.tamilMonth).toBe('தை');

    const leapFeb29 = getTamilDate('2024-02-29');
    expect(leapFeb29.tamilMonth).toBe('மாசி');
    expect(leapFeb29.tamilDay).toBeGreaterThan(10);
  });

  it('returns verified Nalla Neram for Wednesday and unverified for other weekdays', () => {
    const wed = getNallaNeramSchedule(3);
    expect(wed.verification_status).toBe('verified');
    expect(wed.morning_start).toBe('09:15 AM');
    expect(wed.evening_start).toBe('04:45 PM');
    for (const w of [0, 1, 2, 4, 5, 6]) {
      expect(getNallaNeramSchedule(w).verification_status).toBe('unverified');
    }
  });
});
