import type { ActivityCode, BirdCode, LunarPhase, PlanetCode } from '../types/panchapakshi';

export const BIRD_LABELS: Record<BirdCode, { ta: string; en: string }> = {
  vallooru: { ta: 'வல்லூறு', en: 'Vallooru (Vulture)' },
  aanthai: { ta: 'ஆந்தை', en: 'Aanthai (Owl)' },
  kagam: { ta: 'காகம்', en: 'Kagam (Crow)' },
  kozhi: { ta: 'கோழி', en: 'Kozhi (Rooster)' },
  mayil: { ta: 'மயில்', en: 'Mayil (Peacock)' },
};

export const ACTIVITY_LABELS: Record<ActivityCode, { ta: string; en: string }> = {
  arasu: { ta: 'அரசு', en: 'Arasu' },
  oon: { ta: 'ஊண்', en: 'Oon' },
  nadai: { ta: 'நடை', en: 'Nadai' },
  thuyil: { ta: 'துயில்', en: 'Thuyil' },
  saavu: { ta: 'சாவு', en: 'Saavu' },
};

export const PLANET_LABELS: Record<PlanetCode, { ta: string; en: string }> = {
  sun: { ta: 'சூரியன்', en: 'Sun' },
  moon: { ta: 'சந்திரன்', en: 'Moon' },
  mars: { ta: 'செவ்வாய்', en: 'Mars' },
  mercury: { ta: 'புதன்', en: 'Mercury' },
  jupiter: { ta: 'குரு (வியாழன்)', en: 'Jupiter' },
  venus: { ta: 'சுக்கிரன்', en: 'Venus' },
  saturn: { ta: 'சனி', en: 'Saturn' },
};

export const LUNAR_PHASE_LABELS: Record<LunarPhase, { ta: string; en: string }> = {
  valarpirai: { ta: 'வளர்பிறை', en: 'Valarpirai (Waxing)' },
  theipirai: { ta: 'தேய்பிறை', en: 'Theipirai (Waning)' },
};

export const WEEKDAY_LABELS: Array<{ ta: string; en: string }> = [
  { ta: 'ஞாயிறு', en: 'Sunday' },
  { ta: 'திங்கள்', en: 'Monday' },
  { ta: 'செவ்வாய்', en: 'Tuesday' },
  { ta: 'புதன்', en: 'Wednesday' },
  { ta: 'வியாழன்', en: 'Thursday' },
  { ta: 'வெள்ளி', en: 'Friday' },
  { ta: 'சனி', en: 'Saturday' },
];
