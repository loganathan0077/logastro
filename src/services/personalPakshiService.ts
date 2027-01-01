import type { BirdCode, LunarPhase } from '../types/panchapakshi';

export type PakshiSelectionMethod = 'direct' | 'nakshatra' | 'akshara';

export interface NakshatraOption {
  id: string;
  ta: string;
  en: string;
  bird: BirdCode;
}

export const NAKSHATRA_LIST: NakshatraOption[] = [
  // வல்லூறு (5)
  { id: 'ashwini', ta: 'அசுவினி', en: 'Ashwini', bird: 'vallooru' },
  { id: 'bharani', ta: 'பரணி', en: 'Bharani', bird: 'vallooru' },
  { id: 'krittika', ta: 'கார்த்திகை', en: 'Krittika', bird: 'vallooru' },
  { id: 'rohini', ta: 'ரோகிணி', en: 'Rohini', bird: 'vallooru' },
  { id: 'mrigashira', ta: 'மிருகசீரிடம்', en: 'Mrigashira', bird: 'vallooru' },
  // ஆந்தை (6)
  { id: 'ardra', ta: 'திருவாதிரை', en: 'Ardra', bird: 'aanthai' },
  { id: 'punarvasu', ta: 'புனர்பூசம்', en: 'Punarvasu', bird: 'aanthai' },
  { id: 'pushya', ta: 'பூசம்', en: 'Pushya', bird: 'aanthai' },
  { id: 'ashlesha', ta: 'ஆயில்யம்', en: 'Ashlesha', bird: 'aanthai' },
  { id: 'magha', ta: 'மகம்', en: 'Magha', bird: 'aanthai' },
  { id: 'purva_phalguni', ta: 'பூரம்', en: 'Purva Phalguni', bird: 'aanthai' },
  // காகம் (5)
  { id: 'uttara_phalguni', ta: 'உத்திரம்', en: 'Uttara Phalguni', bird: 'kagam' },
  { id: 'hasta', ta: 'ஹஸ்தம்', en: 'Hasta', bird: 'kagam' },
  { id: 'chitra', ta: 'சித்திரை', en: 'Chitra', bird: 'kagam' },
  { id: 'swati', ta: 'சுவாதி', en: 'Swati', bird: 'kagam' },
  { id: 'vishakha', ta: 'விசாகம்', en: 'Vishakha', bird: 'kagam' },
  // கோழி (5)
  { id: 'anuradha', ta: 'அனுஷம்', en: 'Anuradha', bird: 'kozhi' },
  { id: 'jyeshtha', ta: 'கேட்டை', en: 'Jyeshtha', bird: 'kozhi' },
  { id: 'mula', ta: 'மூலம்', en: 'Mula', bird: 'kozhi' },
  { id: 'purva_ashadha', ta: 'பூராடம்', en: 'Purva Ashadha', bird: 'kozhi' },
  { id: 'uttara_ashadha', ta: 'உத்திராடம்', en: 'Uttara Ashadha', bird: 'kozhi' },
  // மயில் (6)
  { id: 'shravana', ta: 'திருவோணம்', en: 'Shravana', bird: 'mayil' },
  { id: 'dhanishta', ta: 'அவிட்டம்', en: 'Dhanishta', bird: 'mayil' },
  { id: 'shatabhisha', ta: 'சதயம்', en: 'Shatabhisha', bird: 'mayil' },
  { id: 'purva_bhadrapada', ta: 'பூரட்டாதி', en: 'Purva Bhadrapada', bird: 'mayil' },
  { id: 'uttara_bhadrapada', ta: 'உத்திரட்டாதி', en: 'Uttara Bhadrapada', bird: 'mayil' },
  { id: 'revati', ta: 'ரேவதி', en: 'Revati', bird: 'mayil' },
];

export const AKSHARA_LETTERS = ['அ', 'ஆ', 'இ', 'ஈ', 'உ', 'ஊ', 'எ', 'ஏ', 'ஒ', 'ஓ'] as const;
export type AksharaLetter = (typeof AKSHARA_LETTERS)[number];

const AKSHARA_VALARPIRAI: Record<AksharaLetter, BirdCode> = {
  அ: 'vallooru',
  ஆ: 'vallooru',
  இ: 'aanthai',
  ஈ: 'aanthai',
  உ: 'kagam',
  ஊ: 'kagam',
  எ: 'kozhi',
  ஏ: 'kozhi',
  ஒ: 'mayil',
  ஓ: 'mayil',
};

const AKSHARA_THEIPIRAI: Record<AksharaLetter, BirdCode> = {
  அ: 'kozhi',
  ஆ: 'kozhi',
  இ: 'vallooru',
  ஈ: 'vallooru',
  உ: 'aanthai',
  ஊ: 'aanthai',
  எ: 'mayil',
  ஏ: 'mayil',
  ஒ: 'kagam',
  ஓ: 'kagam',
};

export interface PersonalPakshiPrefs {
  method: PakshiSelectionMethod;
  directBird?: BirdCode;
  nakshatraId: string;
  aksharaName: string;
  aksharaLetter: AksharaLetter;
}

export const DEFAULT_PERSONAL_PAKSHI_PREFS: PersonalPakshiPrefs = {
  method: 'nakshatra',
  directBird: 'vallooru',
  nakshatraId: 'ashwini',
  aksharaName: '',
  aksharaLetter: 'அ',
};

const STORAGE_KEY = 'pp_personal_pakshi_prefs_v1';

export function loadPersonalPakshiPrefs(): PersonalPakshiPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONAL_PAKSHI_PREFS;
    return { ...DEFAULT_PERSONAL_PAKSHI_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PERSONAL_PAKSHI_PREFS;
  }
}

export function savePersonalPakshiPrefs(prefs: PersonalPakshiPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function getBirdForNakshatra(nakshatraId: string): BirdCode {
  return NAKSHATRA_LIST.find((n) => n.id === nakshatraId)?.bird ?? 'vallooru';
}

export function getBirdForAkshara(letter: AksharaLetter, lunarPhase: LunarPhase): BirdCode {
  return lunarPhase === 'valarpirai'
    ? AKSHARA_VALARPIRAI[letter]
    : AKSHARA_THEIPIRAI[letter];
}

export function resolvePersonalBird(
  prefs: PersonalPakshiPrefs,
  lunarPhase: LunarPhase,
): BirdCode {
  if (prefs.method === 'direct') {
    return prefs.directBird ?? 'vallooru';
  }
  if (prefs.method === 'nakshatra') {
    return getBirdForNakshatra(prefs.nakshatraId);
  }
  return getBirdForAkshara(prefs.aksharaLetter, lunarPhase);
}

export interface PakshiRelationships {
  friends: [BirdCode, BirdCode];
  enemies: [BirdCode, BirdCode];
}

const PAKSHI_RELATIONSHIPS: Record<LunarPhase, Record<BirdCode, PakshiRelationships>> = {
  valarpirai: {
    vallooru: { friends: ['aanthai', 'kagam'], enemies: ['kozhi', 'mayil'] },
    aanthai: { friends: ['vallooru', 'mayil'], enemies: ['kagam', 'kozhi'] },
    kagam: { friends: ['vallooru', 'kozhi'], enemies: ['aanthai', 'mayil'] },
    kozhi: { friends: ['kagam', 'mayil'], enemies: ['vallooru', 'aanthai'] },
    mayil: { friends: ['aanthai', 'kozhi'], enemies: ['vallooru', 'kagam'] },
  },
  theipirai: {
    vallooru: { friends: ['mayil', 'kagam'], enemies: ['aanthai', 'kozhi'] },
    aanthai: { friends: ['kagam', 'kozhi'], enemies: ['vallooru', 'mayil'] },
    kagam: { friends: ['vallooru', 'aanthai'], enemies: ['kozhi', 'mayil'] },
    kozhi: { friends: ['aanthai', 'mayil'], enemies: ['vallooru', 'kagam'] },
    mayil: { friends: ['vallooru', 'kozhi'], enemies: ['aanthai', 'kagam'] },
  },
};

/**
 * Returns the 2 friendly birds (நட்பு பட்சிகள்) and 2 enemy birds (பகை பட்சிகள்)
 * for the given Personal Pakshi and lunar phase.
 */
export function getPakshiRelationships(
  birdCode: BirdCode,
  lunarPhase: LunarPhase,
): PakshiRelationships {
  return PAKSHI_RELATIONSHIPS[lunarPhase][birdCode];
}
