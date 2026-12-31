import type { LunarPhase } from '../types/panchapakshi';

export type SarakaliType = 'chandrakalai' | 'suryakalai';

export interface SarakaliResult {
  weekdayIndex: number;
  lunarPhase: LunarPhase;
  type: SarakaliType;
  nameTa: string;
  nameEn: string;
  nostrilTa: string;
  nostrilEn: string;
  symbol: '🌙' | '☀️';
  descriptionTa: string;
  descriptionEn: string;
}

const SARAKALI_MAP: Record<LunarPhase, Record<number, SarakaliType>> = {
  valarpirai: {
    0: 'suryakalai',   // Sunday
    1: 'chandrakalai', // Monday
    2: 'suryakalai',   // Tuesday
    3: 'chandrakalai', // Wednesday
    4: 'chandrakalai', // Thursday
    5: 'chandrakalai', // Friday
    6: 'suryakalai',   // Saturday
  },
  theipirai: {
    0: 'suryakalai',   // Sunday
    1: 'chandrakalai', // Monday
    2: 'suryakalai',   // Tuesday
    3: 'chandrakalai', // Wednesday
    4: 'suryakalai',   // Thursday
    5: 'chandrakalai', // Friday
    6: 'suryakalai',   // Saturday
  },
};

/**
 * Returns the traditionally expected Sarakali (Swara Yoga) for the given
 * Gregorian date and lunar phase. This is a traditional calendar indication
 * and does not measure physical breathing.
 */
export function getSarakaliForDate(
  selectedDate: Date,
  lunarPhase: LunarPhase,
): SarakaliResult {
  const weekdayIndex = selectedDate.getDay();
  const type = SARAKALI_MAP[lunarPhase][weekdayIndex] ?? 'suryakalai';

  if (type === 'chandrakalai') {
    return {
      weekdayIndex,
      lunarPhase,
      type,
      nameTa: 'சந்திரகலை',
      nameEn: 'Chandrakalai',
      nostrilTa: 'இடது நாசி',
      nostrilEn: 'Left Nostril',
      symbol: '🌙',
      descriptionTa: 'பாரம்பரிய சரகலை கணிப்பு (இடது நாசி)',
      descriptionEn: 'Traditional Sarakali indication (Left Nostril)',
    };
  }

  return {
    weekdayIndex,
    lunarPhase,
    type,
    nameTa: 'சூரியகலை',
    nameEn: 'Suryakalai',
    nostrilTa: 'வலது நாசி',
    nostrilEn: 'Right Nostril',
    symbol: '☀️',
    descriptionTa: 'பாரம்பரிய சரகலை கணிப்பு (வலது நாசி)',
    descriptionEn: 'Traditional Sarakali indication (Right Nostril)',
  };
}
