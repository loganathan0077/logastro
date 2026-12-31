import { describe, expect, it } from 'vitest';
import { TAMIL_MONTHS, getTamilDate } from '../tamilCalendarService';
import { calculateNallaNeram } from '../nallaNeramEngine';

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

  it('calculates traditional Tamil Nalla Neram for all 7 weekdays and matches approved schedule', () => {
    const sun = calculateNallaNeram(0);
    expect(sun.morningStart).toBe('07:45 AM');
    expect(sun.morningEnd).toBe('08:45 AM');
    expect(sun.eveningStart).toBe('03:15 PM');
    expect(sun.eveningEnd).toBe('04:15 PM');

    const wed = calculateNallaNeram(3);
    expect(wed.morningStart).toBe('09:15 AM');
    expect(wed.morningEnd).toBe('10:15 AM');
    expect(wed.eveningStart).toBe('04:45 PM');
    expect(wed.eveningEnd).toBe('05:45 PM');

    const thu = calculateNallaNeram(4);
    expect(thu.morningStart).toBe('10:45 AM');
    expect(thu.morningEnd).toBe('11:45 AM');
    expect(thu.eveningStart).toBe('12:15 PM');
    expect(thu.eveningEnd).toBe('01:15 PM');

    for (let w = 0; w < 7; w++) {
      const nn = calculateNallaNeram(w);
      expect(nn.morningStart).toContain('AM');
      expect(nn.eveningStart).toContain('PM');
    }
  });
});
