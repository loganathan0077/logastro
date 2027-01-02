import { supabase } from '../lib/supabase';
import type { DayPart, Language } from '../types/panchapakshi';

export type GowriClassification = 'excellent' | 'good' | 'moderate' | 'avoid';

export const GOWRI_QUALITY_LABELS: Record<
  GowriClassification,
  { ta: string; en: string; colorClass: string }
> = {
  excellent: { ta: 'மிகச்சிறந்தது', en: 'EXCELLENT', colorClass: 'text-emerald-400' },
  good: { ta: 'நல்லது', en: 'GOOD', colorClass: 'text-green-400' },
  moderate: { ta: 'மிதமானது', en: 'MODERATE', colorClass: 'text-amber-300' },
  avoid: { ta: 'தவிர்க்கவும்', en: 'AVOID', colorClass: 'text-rose-400' },
};

export function getGowriQualityLabel(
  classification: GowriClassification,
  lang: Language,
): { label: string; colorClass: string } {
  const key = String(classification).toLowerCase() as GowriClassification;
  const entry = GOWRI_QUALITY_LABELS[key] ?? GOWRI_QUALITY_LABELS.avoid;
  return {
    label: lang === 'ta' ? entry.ta : entry.en,
    colorClass: entry.colorClass,
  };
}

export interface GowriActivityInfo {
  activity_code: string;
  name_ta: string;
  name_en: string;
  classification: GowriClassification;
  rating: number;
  description_ta: string;
  description_en: string;
}

export interface GowriSlot {
  slotIndex: number;
  part: DayPart;
  startAt: Date;
  endAt: Date;
  activityCode: string;
  nameTa: string;
  nameEn: string;
  classification: GowriClassification;
  rating: number;
  descriptionTa: string;
  descriptionEn: string;
}

const FALLBACK_GOWRI_ACTIVITIES: GowriActivityInfo[] = [
  { activity_code: 'AMIRTHAM', name_ta: 'அமிர்தம்', name_en: 'Amirtham', classification: 'excellent', rating: 5, description_ta: 'மிகச் சிறந்த நேரம்', description_en: 'Most auspicious time' },
  { activity_code: 'LABAM', name_ta: 'லாபம்', name_en: 'Labam', classification: 'good', rating: 4, description_ta: 'லாபகரமான நேரம்', description_en: 'Profitable & favourable' },
  { activity_code: 'SUGAM', name_ta: 'சுகம்', name_en: 'Sugam', classification: 'good', rating: 4, description_ta: 'நன்மை தரும் நேரம்', description_en: 'Peaceful & good' },
  { activity_code: 'DHANAM', name_ta: 'தனம்', name_en: 'Dhanam', classification: 'good', rating: 4, description_ta: 'செல்வம் சேரும் நேரம்', description_en: 'Wealth & prosperity' },
  { activity_code: 'UTHI', name_ta: 'உத்தியோகம்', name_en: 'Uthi', classification: 'moderate', rating: 3, description_ta: 'முயற்சிகளுக்கு ஏற்ற நேரம்', description_en: 'Suitable for work & effort' },
  { activity_code: 'SORAM', name_ta: 'சோரம்', name_en: 'Soram', classification: 'avoid', rating: 1, description_ta: 'தவிர்க்க வேண்டிய நேரம்', description_en: 'Time to avoid' },
  { activity_code: 'ROGAM', name_ta: 'ரோகம்', name_en: 'Rogam', classification: 'avoid', rating: 1, description_ta: 'தவிர்க்க வேண்டிய நேரம்', description_en: 'Inauspicious / illness' },
  { activity_code: 'VISHAM', name_ta: 'விஷம்', name_en: 'Visham', classification: 'avoid', rating: 1, description_ta: 'தவிர்க்க வேண்டிய நேரம்', description_en: 'Inauspicious / poison' },
];

// Traditional 7-weekday (0=Sun..6=Sat) x 8 day + 8 night Gowri Panchangam sequence
const FALLBACK_DAY_SCHEDULES: Record<number, string[]> = {
  0: ['UTHI', 'AMIRTHAM', 'ROGAM', 'LABAM', 'DHANAM', 'SORAM', 'VISHAM', 'SUGAM'],
  1: ['AMIRTHAM', 'ROGAM', 'LABAM', 'DHANAM', 'SORAM', 'VISHAM', 'SUGAM', 'UTHI'],
  2: ['ROGAM', 'LABAM', 'DHANAM', 'SORAM', 'VISHAM', 'SUGAM', 'UTHI', 'AMIRTHAM'],
  3: ['LABAM', 'DHANAM', 'SORAM', 'VISHAM', 'SUGAM', 'UTHI', 'AMIRTHAM', 'ROGAM'],
  4: ['DHANAM', 'SORAM', 'VISHAM', 'SUGAM', 'UTHI', 'AMIRTHAM', 'ROGAM', 'LABAM'],
  5: ['SORAM', 'VISHAM', 'SUGAM', 'UTHI', 'AMIRTHAM', 'ROGAM', 'LABAM', 'DHANAM'],
  6: ['VISHAM', 'SUGAM', 'UTHI', 'AMIRTHAM', 'ROGAM', 'LABAM', 'DHANAM', 'SORAM'],
};

const FALLBACK_NIGHT_SCHEDULES: Record<number, string[]> = {
  0: ['SUGAM', 'VISHAM', 'SORAM', 'DHANAM', 'LABAM', 'ROGAM', 'AMIRTHAM', 'UTHI'],
  1: ['UTHI', 'SUGAM', 'VISHAM', 'SORAM', 'DHANAM', 'LABAM', 'ROGAM', 'AMIRTHAM'],
  2: ['AMIRTHAM', 'UTHI', 'SUGAM', 'VISHAM', 'SORAM', 'DHANAM', 'LABAM', 'ROGAM'],
  3: ['ROGAM', 'AMIRTHAM', 'UTHI', 'SUGAM', 'VISHAM', 'SORAM', 'DHANAM', 'LABAM'],
  4: ['LABAM', 'ROGAM', 'AMIRTHAM', 'UTHI', 'SUGAM', 'VISHAM', 'SORAM', 'DHANAM'],
  5: ['DHANAM', 'LABAM', 'ROGAM', 'AMIRTHAM', 'UTHI', 'SUGAM', 'VISHAM', 'SORAM'],
  6: ['SORAM', 'DHANAM', 'LABAM', 'ROGAM', 'AMIRTHAM', 'UTHI', 'SUGAM', 'VISHAM'],
};

function getFallbackSchedules(weekdayIndex: number) {
  const wd = ((weekdayIndex % 7) + 7) % 7;
  const dayCodes = FALLBACK_DAY_SCHEDULES[wd] ?? FALLBACK_DAY_SCHEDULES[0];
  const nightCodes = FALLBACK_NIGHT_SCHEDULES[wd] ?? FALLBACK_NIGHT_SCHEDULES[0];
  return [
    ...dayCodes.map((code, idx) => ({ period: 'day', slot_index: idx + 1, activity_code: code })),
    ...nightCodes.map((code, idx) => ({ period: 'night', slot_index: idx + 1, activity_code: code })),
  ];
}

/**
 * Calculates the 16 Gowri Panchangam intervals (8 daytime + 8 nighttime)
 * for a given local date's sunrise, sunset, next-day sunrise, and sunset weekdayIndex.
 */
export async function calculateGowriSlots(params: {
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  weekdayIndex: number;
}): Promise<GowriSlot[]> {
  const { sunrise, sunset, nextSunrise, weekdayIndex } = params;

  let activities: GowriActivityInfo[] = FALLBACK_GOWRI_ACTIVITIES;
  let schedules: Array<{ period: string; slot_index: number; activity_code: string }> =
    getFallbackSchedules(weekdayIndex);

  if (supabase) {
    try {
      const [{ data: actData, error: actErr }, { data: schedData, error: schedErr }] =
        await Promise.all([
          supabase
            .from('pp_gowri_activities')
            .select('activity_code, name_ta, name_en, classification, rating, description_ta, description_en'),
          supabase
            .from('pp_gowri_source_schedules')
            .select('period, slot_index, activity_code')
            .eq('weekday_index', weekdayIndex)
            .order('slot_index', { ascending: true }),
        ]);

      if (!actErr && !schedErr && actData && actData.length > 0 && schedData && schedData.length === 16) {
        activities = actData as GowriActivityInfo[];
        schedules = schedData as Array<{ period: string; slot_index: number; activity_code: string }>;
      } else {
        console.warn('Gowri Supabase query incomplete or failed; using local fallback schedule.', {
          actErr,
          schedErr,
        });
      }
    } catch (err) {
      console.warn('Gowri Supabase fetch failed; using local fallback schedule.', err);
    }
  } else {
    console.warn('Supabase client not configured; using local fallback Gowri schedule.');
  }

  const actMap = new Map<string, GowriActivityInfo>(
    activities.map((a) => [a.activity_code, a]),
  );

  const dayStepMs = (sunset.getTime() - sunrise.getTime()) / 8;
  const nightStepMs = (nextSunrise.getTime() - sunset.getTime()) / 8;

  const dayRows = schedules.filter((r) => r.period === 'day');
  const nightRows = schedules.filter((r) => r.period === 'night');

  if (dayRows.length !== 8 || nightRows.length !== 8) {
    throw new Error(
      `Expected 8 day and 8 night Gowri rows for weekday ${weekdayIndex}, got ${dayRows.length} day and ${nightRows.length} night`,
    );
  }

  const slots: GowriSlot[] = [];

  for (let i = 0; i < 8; i++) {
    const row = dayRows[i];
    const info = actMap.get(row.activity_code);
    if (!info) {
      throw new Error(`Missing pp_gowri_activities entry for ${row.activity_code}`);
    }
    const startAt = new Date(sunrise.getTime() + i * dayStepMs);
    const endAt = i === 7 ? sunset : new Date(sunrise.getTime() + (i + 1) * dayStepMs);
    slots.push({
      slotIndex: i + 1,
      part: 'day',
      startAt,
      endAt,
      activityCode: info.activity_code,
      nameTa: info.name_ta,
      nameEn: info.name_en,
      classification: info.classification,
      rating: info.rating,
      descriptionTa: info.description_ta,
      descriptionEn: info.description_en,
    });
  }

  for (let i = 0; i < 8; i++) {
    const row = nightRows[i];
    const info = actMap.get(row.activity_code);
    if (!info) {
      throw new Error(`Missing pp_gowri_activities entry for ${row.activity_code}`);
    }
    const startAt = new Date(sunset.getTime() + i * nightStepMs);
    const endAt = i === 7 ? nextSunrise : new Date(sunset.getTime() + (i + 1) * nightStepMs);
    slots.push({
      slotIndex: i + 1,
      part: 'night',
      startAt,
      endAt,
      activityCode: info.activity_code,
      nameTa: info.name_ta,
      nameEn: info.name_en,
      classification: info.classification,
      rating: info.rating,
      descriptionTa: info.description_ta,
      descriptionEn: info.description_en,
    });
  }

  return slots;
}

/**
 * Finds the next upcoming Gowri slot after `nowMs`.
 * Falls back to `nextDayFirstSlot` if all today's slots have started.
 */
export function findNextGowriSlot(
  slots: GowriSlot[],
  nowMs: number,
  nextDayFirstSlot?: GowriSlot | null,
): GowriSlot | null {
  const upcoming = slots.find((s) => s.startAt.getTime() > nowMs);
  if (upcoming) return upcoming;
  return nextDayFirstSlot ?? null;
}

export function formatGowriCountdown(
  targetMs: number,
  nowMs: number,
  lang: Language,
): string {
  const diffMin = Math.max(0, Math.ceil((targetMs - nowMs) / 60000));
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;

  if (lang === 'ta') {
    if (hrs > 0) return `தொடங்க இன்னும் ${hrs} மணி ${mins} நிமிடங்கள்`;
    return `தொடங்க இன்னும் ${mins} நிமிடங்கள்`;
  }
  if (hrs > 0) return `Starts in ${hrs}h ${mins}m`;
  return `Starts in ${mins} min`;
}

export function getGowriBadgeStyle(activityCode: string): string {
  switch (activityCode) {
    case 'AMIRTHAM':
      return 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300';
    case 'LABAM':
      return 'border-teal-500/40 bg-teal-950/35 text-teal-300';
    case 'DHANAM':
      return 'border-amber-400/40 bg-amber-950/35 text-amber-300';
    case 'UTHI':
      return 'border-sky-500/40 bg-sky-950/35 text-sky-300';
    case 'SUGAM':
      return 'border-slate-600/40 bg-slate-900/60 text-slate-200';
    case 'ROGAM':
      return 'border-rose-500/40 bg-rose-950/35 text-rose-300';
    case 'SORAM':
      return 'border-orange-500/40 bg-orange-950/35 text-orange-300';
    case 'VISHAM':
      return 'border-red-700/50 bg-red-950/45 text-red-300';
    default:
      return 'border-slate-700 bg-slate-900 text-slate-300';
  }
}
