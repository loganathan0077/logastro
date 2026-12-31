import { describe, expect, it } from 'vitest';
import {
  AKSHARA_LETTERS,
  DEFAULT_PERSONAL_PAKSHI_PREFS,
  NAKSHATRA_LIST,
  getBirdForAkshara,
  getBirdForNakshatra,
  getPakshiRelationships,
  resolvePersonalBird,
} from '../personalPakshiService';

describe('Personal Pakshi Selection (Nakshatra & Akshara Pakshi)', () => {
  it('maps all 27 Nakshatras to the 5 birds accurately', () => {
    expect(NAKSHATRA_LIST).toHaveLength(27);

    // வல்லூறு (5)
    for (const id of ['ashwini', 'bharani', 'krittika', 'rohini', 'mrigashira']) {
      expect(getBirdForNakshatra(id)).toBe('vallooru');
    }
    // ஆந்தை (6)
    for (const id of ['ardra', 'punarvasu', 'pushya', 'ashlesha', 'magha', 'purva_phalguni']) {
      expect(getBirdForNakshatra(id)).toBe('aanthai');
    }
    // காகம் (5)
    for (const id of ['uttara_phalguni', 'hasta', 'chitra', 'swati', 'vishakha']) {
      expect(getBirdForNakshatra(id)).toBe('kagam');
    }
    // கோழி (5)
    for (const id of ['anuradha', 'jyeshtha', 'mula', 'purva_ashadha', 'uttara_ashadha']) {
      expect(getBirdForNakshatra(id)).toBe('kozhi');
    }
    // மயில் (6)
    for (const id of ['shravana', 'dhanishta', 'shatabhisha', 'purva_bhadrapada', 'uttara_bhadrapada', 'revati']) {
      expect(getBirdForNakshatra(id)).toBe('mayil');
    }
  });

  it('maps all 10 Akshara Pakshi letters across Valarpirai and Theipirai', () => {
    expect(AKSHARA_LETTERS).toHaveLength(10);

    // Valarpirai
    expect(getBirdForAkshara('அ', 'valarpirai')).toBe('vallooru');
    expect(getBirdForAkshara('ஆ', 'valarpirai')).toBe('vallooru');
    expect(getBirdForAkshara('இ', 'valarpirai')).toBe('aanthai');
    expect(getBirdForAkshara('ஈ', 'valarpirai')).toBe('aanthai');
    expect(getBirdForAkshara('உ', 'valarpirai')).toBe('kagam');
    expect(getBirdForAkshara('ஊ', 'valarpirai')).toBe('kagam');
    expect(getBirdForAkshara('எ', 'valarpirai')).toBe('kozhi');
    expect(getBirdForAkshara('ஏ', 'valarpirai')).toBe('kozhi');
    expect(getBirdForAkshara('ஒ', 'valarpirai')).toBe('mayil');
    expect(getBirdForAkshara('ஓ', 'valarpirai')).toBe('mayil');

    // Theipirai
    expect(getBirdForAkshara('அ', 'theipirai')).toBe('kozhi');
    expect(getBirdForAkshara('ஆ', 'theipirai')).toBe('kozhi');
    expect(getBirdForAkshara('இ', 'theipirai')).toBe('vallooru');
    expect(getBirdForAkshara('ஈ', 'theipirai')).toBe('vallooru');
    expect(getBirdForAkshara('உ', 'theipirai')).toBe('aanthai');
    expect(getBirdForAkshara('ஊ', 'theipirai')).toBe('aanthai');
    expect(getBirdForAkshara('எ', 'theipirai')).toBe('mayil');
    expect(getBirdForAkshara('ஏ', 'theipirai')).toBe('mayil');
    expect(getBirdForAkshara('ஒ', 'theipirai')).toBe('kagam');
    expect(getBirdForAkshara('ஓ', 'theipirai')).toBe('kagam');
  });

  it('recalculates Akshara Pakshi when lunar phase changes without overwriting the letter', () => {
    const prefs = {
      ...DEFAULT_PERSONAL_PAKSHI_PREFS,
      method: 'akshara' as const,
      aksharaLetter: 'அ' as const,
    };

    expect(resolvePersonalBird(prefs, 'valarpirai')).toBe('vallooru');
    expect(resolvePersonalBird(prefs, 'theipirai')).toBe('kozhi');
    expect(prefs.aksharaLetter).toBe('அ');
  });

  it('returns 2 friendly and 2 enemy birds for all 5 Personal Pakshi options under both lunar phases', () => {
    const birds = ['vallooru', 'aanthai', 'kagam', 'kozhi', 'mayil'] as const;
    const phases = ['valarpirai', 'theipirai'] as const;

    // Verify documented example: வல்லூறு + தேய்பிறை
    const example = getPakshiRelationships('vallooru', 'theipirai');
    expect(example.friends).toEqual(['mayil', 'kagam']);
    expect(example.enemies).toEqual(['aanthai', 'kozhi']);

    for (const phase of phases) {
      for (const bird of birds) {
        const rel = getPakshiRelationships(bird, phase);
        expect(rel.friends).toHaveLength(2);
        expect(rel.enemies).toHaveLength(2);
        const all = new Set([bird, ...rel.friends, ...rel.enemies]);
        expect(all.size).toBe(5);
      }
    }
  });
});
