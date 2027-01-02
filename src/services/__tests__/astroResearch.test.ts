import { describe, expect, it } from 'vitest';
import { computeD3RasiIndex, validateChartPlacements } from '../astroResearchService';

describe('Astro Research Engine – D1 & D3 Chart Validation', () => {
  it('computes Parashari D3 (Drekkana) rasi index accurately', () => {
    expect(computeD3RasiIndex(5)).toBe(0);   // 5 deg Aries -> 1st decan -> Aries (0)
    expect(computeD3RasiIndex(15)).toBe(4);  // 15 deg Aries -> 2nd decan -> Leo (4)
    expect(computeD3RasiIndex(25)).toBe(8);  // 25 deg Aries -> 3rd decan -> Sagittarius (8)
  });

  it('validates the initial 1993-10-30 01:47 AM Coimbatore case and reports any D1/D3 mismatches', async () => {
    const res = await validateChartPlacements(
      {
        dob: '1993-10-30',
        hour12: 1,
        minute: 47,
        ampm: 'AM',
        placeName: 'Coimbatore',
        latitude: 11.0168,
        longitude: 76.9558,
        timezone: 'Asia/Kolkata',
      },
      {
        LAG: 'Simmam',
        Su: 'Thulaam',
        Ma: 'Viruchigam',
        Me: 'Viruchigam',
        Ju: 'Thulaam',
        Ve: 'Kanni',
      },
      {
        LAG: 'Simmam',
        Ju: 'Thulaam',
        Ma: 'Mithunam',
        Me: 'Mithunam',
        Sa: 'Kanni',
        Ke: 'Kanni',
      },
    );

    expect(res.calculatedD1.LAG).toBe('Simmam');
    expect(res.d1Status).toBe('verified');
  });
});
