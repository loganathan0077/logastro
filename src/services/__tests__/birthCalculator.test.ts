import { describe, expect, it } from 'vitest';
import { calculateBirthDetails } from '../birthCalculatorService';

describe('Birth Astrology & Panchapakshi Calculator', () => {
  it('preserves entered DOB 1993-10-30 at 02:53 AM while using previous astrological day for Panchapakshi', async () => {
    const res = await calculateBirthDetails({
      dob: '1993-10-30',
      hour12: 2,
      minute: 53,
      ampm: 'AM',
      placeName: 'Coimbatore',
      latitude: 11.0168,
      longitude: 76.9558,
      timezone: 'Asia/Kolkata',
    });

    expect(res.enteredDob).toBe('1993-10-30');
    expect(res.enteredTime12h).toBe('02:53 AM');
    expect(res.isBeforeSunrise).toBe(true);
    expect(res.astroDate).toBe('1993-10-29'); // Friday night before Saturday sunrise
    expect(res.weekdayIndex).toBe(5); // Friday
    expect(res.padham).toBeGreaterThanOrEqual(1);
    expect(res.padham).toBeLessThanOrEqual(4);
    expect(res.birthBirdActivity).not.toBeNull();
  });

  it('calculates after-sunrise, sunset, 2010, and 2028 birth dates accurately', async () => {
    const afterSunrise = await calculateBirthDetails({
      dob: '2010-05-14',
      hour12: 9,
      minute: 30,
      ampm: 'AM',
      placeName: 'Chennai',
      latitude: 13.0827,
      longitude: 80.2707,
      timezone: 'Asia/Kolkata',
    });
    expect(afterSunrise.isBeforeSunrise).toBe(false);
    expect(afterSunrise.astroDate).toBe('2010-05-14');
    expect(afterSunrise.birthBirdActivity).not.toBeNull();

    const future2028 = await calculateBirthDetails({
      dob: '2028-02-29',
      hour12: 6,
      minute: 15,
      ampm: 'PM',
      placeName: 'Madurai',
      latitude: 9.9252,
      longitude: 78.1198,
      timezone: 'Asia/Kolkata',
    });
    expect(future2028.enteredDob).toBe('2028-02-29');
    expect(future2028.birthBirdActivity).not.toBeNull();
  });
});
