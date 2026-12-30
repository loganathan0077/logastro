import { describe, expect, it } from 'vitest';
import {
  generateMuhurthamCandidates,
  getKaranaNameFromHalfTithi,
} from '../muhurthamEngine';
import {
  compareCandidateWithReference,
  parseMuhurthamReferenceCsv,
} from '../muhurthamValidationService';
import { DEFAULT_COIMBATORE_LOCATION } from '../locationService';

describe('Annual Muhurtham Calculation Engine', () => {
  it('generates year-specific candidates for 2027 and 2028 with pending status', () => {
    const c2027 = generateMuhurthamCandidates(2027, DEFAULT_COIMBATORE_LOCATION);
    const c2028 = generateMuhurthamCandidates(2028, DEFAULT_COIMBATORE_LOCATION);

    expect(c2027.length).toBeGreaterThan(20);
    expect(c2028.length).toBeGreaterThan(20);
    expect(c2027.every((c) => c.verificationStatus === 'pending')).toBe(true);
    expect(c2027.every((c) => c.eventDate.startsWith('2027-'))).toBe(true);
    expect(c2028.every((c) => c.eventDate.startsWith('2028-'))).toBe(true);
  });

  it('excludes avoided Tamil months, Tuesdays, Saturdays, and Rikta/Amavasai/Pournami Tithis', () => {
    const c2027 = generateMuhurthamCandidates(2027, DEFAULT_COIMBATORE_LOCATION);
    for (const c of c2027) {
      expect(['ஆடி', 'புரட்டாசி', 'மார்கழி']).not.toContain(c.tamilDate.tamilMonth);
      expect([2, 6]).not.toContain(c.weekdayIndex);
      expect([1, 4, 8, 9, 14, 15, 16, 19, 23, 24, 29, 30]).not.toContain(c.tithi);
      expect(c.tithiInterval.startAt.getTime()).toBeLessThan(c.tithiInterval.endAt.getTime());
      expect(c.nakshatraInterval.startAt.getTime()).toBeLessThan(
        c.nakshatraInterval.endAt.getTime(),
      );
      expect(['valarpirai', 'theipirai']).toContain(c.lunarPhase);
      expect(c.yoga).toBeGreaterThanOrEqual(1);
      expect(c.yoga).toBeLessThanOrEqual(27);
      expect(c.yogaInterval.startAt.getTime()).toBeLessThan(c.yogaInterval.endAt.getTime());
    }
  });

  it('maps all 60 half-Tithi positions to the traditional 11 Karanas', () => {
    expect(getKaranaNameFromHalfTithi(1)).toBe('Kimstughna');
    expect(getKaranaNameFromHalfTithi(2)).toBe('Bava');
    expect(getKaranaNameFromHalfTithi(8)).toBe('Vishti');
    expect(getKaranaNameFromHalfTithi(9)).toBe('Bava');
    expect(getKaranaNameFromHalfTithi(57)).toBe('Vishti');
    expect(getKaranaNameFromHalfTithi(58)).toBe('Shakuni');
    expect(getKaranaNameFromHalfTithi(59)).toBe('Chatushpada');
    expect(getKaranaNameFromHalfTithi(60)).toBe('Naga');
  });

  it('compares candidates against reference records (Match, Partial match, Mismatch, Unavailable)', () => {
    const [sample] = generateMuhurthamCandidates(2027);
    expect(sample).toBeDefined();

    expect(compareCandidateWithReference(sample, null).status).toBe('Reference unavailable');
    expect(
      compareCandidateWithReference(sample, {
        event_date: sample.eventDate,
        tithi: sample.tithi,
        nakshatra: sample.nakshatra,
        yoga: sample.yoga,
        karana: sample.karanaName,
        is_muhurtham: true,
        source_name: 'Maha Calendar',
      }).status,
    ).toBe('Match');

    expect(
      compareCandidateWithReference(sample, {
        event_date: sample.eventDate,
        tithi: sample.tithi + 1,
        nakshatra: sample.nakshatra,
        yoga: sample.yoga,
        karana: sample.karanaName,
        is_muhurtham: true,
        source_name: 'Maha Calendar',
      }).status,
    ).toBe('Partial match');

    expect(
      compareCandidateWithReference(sample, {
        event_date: sample.eventDate,
        tithi: 99,
        nakshatra: 99,
        yoga: 99,
        karana: 'Unknown',
        is_muhurtham: false,
        source_name: 'Maha Calendar',
      }).status,
    ).toBe('Mismatch');
  });

  it('parses reference CSV, detects duplicates, and flags missing fields', () => {
    const csv = [
      'event_date,tithi,nakshatra,yoga,karana,is_muhurtham,source_name,notes',
      '2027-01-21,14,12,5,Gara,true,Maha Calendar,Note',
      '2027-01-21,14,12,5,Gara,true,Maha Calendar,Duplicate',
      '2027-02-10,5,,3,Bava,true,Maha Calendar,Missing nakshatra',
    ].join('\n');

    const res = parseMuhurthamReferenceCsv(csv);
    expect(res.records).toHaveLength(1);
    expect(res.duplicates).toEqual(['2027-01-21']);
    expect(res.errors).toHaveLength(1);
  });
});
