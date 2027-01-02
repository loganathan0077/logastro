import { supabase } from '../lib/supabase';
import ppSourceSchedules from '../data/pp_source_schedules.json';
import type {
  ActivityCode,
  BirdCode,
  DayPart,
  FinalStatus,
  LunarPhase,
  PanchapakshiSlot,
} from '../types/panchapakshi';

const BIRD_CODE_TO_TA: Record<BirdCode, string> = {
  vallooru: 'வல்லூறு',
  aanthai: 'ஆந்தை',
  kagam: 'காகம்',
  kozhi: 'கோழி',
  mayil: 'மயில்',
};

/**
 * Explicit offline-only fallback schedules (used ONLY when Supabase is not configured).
 */
const OFFLINE_VALLOORU_ACTIVITIES: Record<
  LunarPhase,
  Record<number, Record<DayPart, ActivityCode[]>>
> = {
  valarpirai: {
    0: {
      day: ['oon', 'nadai', 'arasu', 'thuyil', 'saavu'],
      night: ['saavu', 'nadai', 'thuyil', 'oon', 'arasu'],
    },
    1: {
      day: ['saavu', 'oon', 'nadai', 'arasu', 'thuyil'],
      night: ['nadai', 'thuyil', 'oon', 'arasu', 'saavu'],
    },
    2: {
      day: ['oon', 'nadai', 'arasu', 'thuyil', 'saavu'],
      night: ['saavu', 'nadai', 'thuyil', 'oon', 'arasu'],
    },
    3: {
      day: ['saavu', 'oon', 'nadai', 'arasu', 'thuyil'],
      night: ['nadai', 'thuyil', 'oon', 'arasu', 'saavu'],
    },
    4: {
      day: ['thuyil', 'saavu', 'oon', 'nadai', 'arasu'],
      night: ['thuyil', 'oon', 'arasu', 'saavu', 'nadai'],
    },
    5: {
      day: ['arasu', 'thuyil', 'saavu', 'oon', 'nadai'],
      night: ['oon', 'arasu', 'saavu', 'nadai', 'thuyil'],
    },
    6: {
      day: ['nadai', 'arasu', 'thuyil', 'saavu', 'oon'],
      night: ['arasu', 'saavu', 'nadai', 'thuyil', 'oon'],
    },
  },
  theipirai: {
    0: {
      day: ['nadai', 'oon', 'saavu', 'thuyil', 'arasu'],
      night: ['oon', 'thuyil', 'nadai', 'saavu', 'arasu'],
    },
    1: {
      day: ['thuyil', 'arasu', 'nadai', 'oon', 'saavu'],
      night: ['saavu', 'arasu', 'oon', 'thuyil', 'nadai'],
    },
    2: {
      day: ['nadai', 'oon', 'saavu', 'thuyil', 'arasu'],
      night: ['oon', 'thuyil', 'nadai', 'saavu', 'arasu'],
    },
    3: {
      day: ['saavu', 'thuyil', 'arasu', 'nadai', 'oon'],
      night: ['thuyil', 'nadai', 'saavu', 'arasu', 'oon'],
    },
    4: {
      day: ['arasu', 'nadai', 'oon', 'saavu', 'thuyil'],
      night: ['nadai', 'saavu', 'arasu', 'oon', 'nadai'],
    },
    5: {
      day: ['oon', 'saavu', 'thuyil', 'arasu', 'nadai'],
      night: ['arasu', 'oon', 'thuyil', 'nadai', 'saavu'],
    },
    6: {
      day: ['thuyil', 'arasu', 'nadai', 'oon', 'saavu'],
      night: ['saavu', 'arasu', 'oon', 'thuyil', 'nadai'],
    },
  },
};

const OFFLINE_PADUPAKSHI_MAP: Record<LunarPhase, Record<number, { day: boolean; night: boolean }>> = {
  valarpirai: {
    4: { day: true, night: true },
    6: { day: true, night: true },
  },
  theipirai: {
    2: { day: true, night: true },
  },
};

const OFFLINE_ADHIKARA_MAP: Record<LunarPhase, Record<number, { day: boolean; night: boolean }>> = {
  valarpirai: {
    0: { day: true, night: false },
    2: { day: true, night: false },
    5: { day: false, night: true },
  },
  theipirai: {
    0: { day: false, night: true },
    5: { day: true, night: false },
  },
};

const ACTIVITY_TA_TO_CODE: Record<string, ActivityCode> = {
  அரசு: 'arasu',
  ஊண்: 'oon',
  நடை: 'nadai',
  துயில்: 'thuyil',
  சாவு: 'saavu',
};

const WEEKDAY_TA = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];

export function normalizeFillHex(hex?: string | null): string {
  return (hex ?? '').trim().toUpperCase().replace(/^#/, '');
}

export function isYellowFillHex(hex?: string | null): boolean {
  const norm = normalizeFillHex(hex);
  return norm === 'FFF200' || norm === 'FFFFF200';
}

export function isRedFillHex(hex?: string | null): boolean {
  const norm = normalizeFillHex(hex);
  return norm === 'FF2020' || norm === 'FFFF2020';
}

export type SourceClassification = 'padupakshi' | 'adhikara' | 'unverified';

/**
 * Authoritative classification from `pp_source_schedules.padupakshi_raw`.
 * Completely ignores `fill_hex`, `colour_note_ta`, and `activity_ta`.
 */
export function classifyPadupakshiRaw(
  raw: string | null | undefined,
): SourceClassification {
  const trimmed = raw?.trim();
  if (trimmed === 'ஆம்') return 'padupakshi';
  if (trimmed === 'இல்லை') return 'adhikara';
  return 'unverified';
}

function resolveFinalStatus(
  activity: ActivityCode,
  isPadupakshi: boolean,
  isAdhikaraPakshi: boolean,
): FinalStatus {
  if (isPadupakshi) return 'padupakshi';
  if (activity === 'arasu') {
    return isAdhikaraPakshi ? 'adhikara_arasu' : 'ordinary_arasu';
  }
  return 'normal';
}

/**
 * Computes the 10 Panchapakshi intervals (5 daytime + 5 nighttime) for Vallooru.
 * Primary authority: `pp_source_schedules` + `pp_padupakshi_rules` in Supabase.
 * Does NOT silently substitute fallback data if a database query fails.
 */
export async function calculateVallooruIntervals(params: {
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  weekdayIndex: number;
  lunarPhase: LunarPhase;
  birdCode?: BirdCode;
}): Promise<PanchapakshiSlot[]> {
  const {
    sunrise,
    sunset,
    nextSunrise,
    weekdayIndex,
    lunarPhase,
    birdCode = 'vallooru',
  } = params;
  const birdTa = BIRD_CODE_TO_TA[birdCode];

  const dayDurationMs = sunset.getTime() - sunrise.getTime();
  const nightDurationMs = nextSunrise.getTime() - sunset.getTime();
  const dayStepMs = dayDurationMs / 5;
  const nightStepMs = nightDurationMs / 5;

  let dayActivities: ActivityCode[];
  let nightActivities: ActivityCode[];
  let paduDay = false;
  let paduNight = false;
  let adhikaraDay = false;
  let adhikaraNight = false;

  if (supabase) {
    const weekdayTa = WEEKDAY_TA[weekdayIndex];

    const [{ data: schedData, error: schedError }, { data: rulesData, error: rulesError }] =
      await Promise.all([
        supabase
          .from('pp_source_schedules')
          .select('part_ta, slot_index, activity_ta, fill_hex, colour_note_ta, padupakshi_raw')
          .eq('bird_ta', birdTa)
          .eq('lunar_phase_ta', lunarPhase)
          .eq('weekday_ta', weekdayTa)
          .order('slot_index', { ascending: true }),
        supabase
          .from('pp_padupakshi_rules')
          .select('part, is_padupakshi, is_adhikara_pakshi')
          .eq('bird_code', birdCode)
          .eq('lunar_phase', lunarPhase)
          .eq('weekday_index', weekdayIndex),
      ]);

    if (schedError) {
      throw new Error(`Failed to load pp_source_schedules: ${schedError.message}`);
    }
    if (rulesError) {
      throw new Error(`Failed to load pp_padupakshi_rules: ${rulesError.message}`);
    }
    if (!schedData || schedData.length !== 10) {
      throw new Error(
        `Expected 10 rows in pp_source_schedules for ${lunarPhase} ${weekdayTa}, got ${schedData?.length ?? 0}`,
      );
    }

    const dayRows = schedData.filter((r) => r.part_ta === 'பகல்');
    const nightRows = schedData.filter((r) => r.part_ta === 'இரவு');

    if (dayRows.length !== 5 || nightRows.length !== 5) {
      throw new Error(
        `Expected 5 day and 5 night rows for ${lunarPhase} ${weekdayTa}, got ${dayRows.length} day and ${nightRows.length} night`,
      );
    }

    dayActivities = dayRows.map((r) => ACTIVITY_TA_TO_CODE[r.activity_ta]);
    nightActivities = nightRows.map((r) => ACTIVITY_TA_TO_CODE[r.activity_ta]);

    paduDay = dayRows.some((r) => r.padupakshi_raw?.trim() === 'ஆம்');
    paduNight = nightRows.some((r) => r.padupakshi_raw?.trim() === 'ஆம்');
    adhikaraDay = dayRows.some((r) => r.colour_note_ta?.trim() === 'ஆம்');
    adhikaraNight = nightRows.some((r) => r.colour_note_ta?.trim() === 'ஆம்');
  } else {
    const weekdayTa = WEEKDAY_TA[weekdayIndex];
    const offlineRows = (
      ppSourceSchedules as Array<{
        bird_ta: string;
        lunar_phase_ta: string;
        weekday_ta: string;
        part_ta: string;
        slot_index: number;
        activity_ta: string;
        colour_note_ta: string | null;
        padupakshi_raw: string | null;
      }>
    ).filter(
      (r) =>
        r.bird_ta === birdTa &&
        r.lunar_phase_ta === lunarPhase &&
        r.weekday_ta === weekdayTa,
    );

    const dayRows = offlineRows
      .filter((r) => r.part_ta === 'பகல்')
      .sort((a, b) => a.slot_index - b.slot_index);
    const nightRows = offlineRows
      .filter((r) => r.part_ta === 'இரவு')
      .sort((a, b) => a.slot_index - b.slot_index);

    if (dayRows.length !== 5 || nightRows.length !== 5) {
      throw new Error(
        `Expected 5 day and 5 night offline rows for ${birdTa} ${lunarPhase} ${weekdayTa}, got ${dayRows.length} day and ${nightRows.length} night`,
      );
    }

    dayActivities = dayRows.map((r) => ACTIVITY_TA_TO_CODE[r.activity_ta]);
    nightActivities = nightRows.map((r) => ACTIVITY_TA_TO_CODE[r.activity_ta]);

    paduDay = dayRows.some((r) => r.padupakshi_raw?.trim() === 'ஆம்');
    paduNight = nightRows.some((r) => r.padupakshi_raw?.trim() === 'ஆம்');
    adhikaraDay = dayRows.some((r) => r.colour_note_ta?.trim() === 'ஆம்');
    adhikaraNight = nightRows.some((r) => r.colour_note_ta?.trim() === 'ஆம்');
  }

  const slots: PanchapakshiSlot[] = [];

  for (let i = 0; i < 5; i++) {
    const startAt = new Date(sunrise.getTime() + i * dayStepMs);
    const endAt = i === 4 ? sunset : new Date(sunrise.getTime() + (i + 1) * dayStepMs);
    const activity = dayActivities[i];
    slots.push({
      slotIndex: i + 1,
      part: 'day',
      startAt,
      endAt,
      activity,
      isPadupakshi: paduDay,
      isAdhikaraPakshi: adhikaraDay,
      finalStatus: resolveFinalStatus(activity, paduDay, adhikaraDay),
    });
  }

  for (let i = 0; i < 5; i++) {
    const startAt = new Date(sunset.getTime() + i * nightStepMs);
    const endAt = i === 4 ? nextSunrise : new Date(sunset.getTime() + (i + 1) * nightStepMs);
    const activity = nightActivities[i];
    slots.push({
      slotIndex: i + 1,
      part: 'night',
      startAt,
      endAt,
      activity,
      isPadupakshi: paduNight,
      isAdhikaraPakshi: adhikaraNight,
      finalStatus: resolveFinalStatus(activity, paduNight, adhikaraNight),
    });
  }

  return slots;
}

export const ALL_BIRD_CODES: BirdCode[] = [
  'vallooru',
  'aanthai',
  'kagam',
  'kozhi',
  'mayil',
];

export const ACTIVITY_STRENGTH: Record<ActivityCode, number> = {
  arasu: 100,
  oon: 80,
  nadai: 60,
  thuyil: 30,
  saavu: 0,
};

export type AllBirdsSlotsMap = Record<BirdCode, PanchapakshiSlot[]>;

export interface BirdCurrentActivity {
  birdCode: BirdCode;
  activity: ActivityCode | null;
  strength: number | null;
  slot: PanchapakshiSlot | null;
}

/**
 * Fetches and calculates the 10 Panchapakshi intervals for all 5 birds in parallel
 * using the existing `calculateVallooruIntervals` engine and Supabase source schedules.
 */
export async function calculateAllBirdsIntervals(params: {
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  weekdayIndex: number;
  lunarPhase: LunarPhase;
}): Promise<AllBirdsSlotsMap> {
  const results = await Promise.all(
    ALL_BIRD_CODES.map((birdCode) =>
      calculateVallooruIntervals({ ...params, birdCode }),
    ),
  );
  return {
    vallooru: results[0],
    aanthai: results[1],
    kagam: results[2],
    kozhi: results[3],
    mayil: results[4],
  };
}

/**
 * Returns the active Panchapakshi activity and traditional strength percentage
 * for all 5 birds at `nowMs`.
 */
export function getAllBirdsCurrentActivity(
  allSlots: Partial<AllBirdsSlotsMap> | null | undefined,
  nowMs: number,
): BirdCurrentActivity[] {
  return ALL_BIRD_CODES.map((birdCode) => {
    const slots = allSlots?.[birdCode] ?? [];
    const slot =
      slots.find((s) => nowMs >= s.startAt.getTime() && nowMs < s.endAt.getTime()) ??
      null;
    return {
      birdCode,
      activity: slot?.activity ?? null,
      strength: slot ? ACTIVITY_STRENGTH[slot.activity] : null,
      slot,
    };
  });
}

export interface AllBirdsFullDayClassifications {
  adhikaraDay: BirdCode[];
  adhikaraNight: BirdCode[];
  paduDay: BirdCode[];
  paduNight: BirdCode[];
}

/**
 * Identifies which of the 5 birds have Adhikara Pakshi (yellow FFF200)
 * and Padupakshi (red FF2020) classifications for daytime (`part === 'day'`)
 * and nighttime (`part === 'night'`) from `allBirdsSlots`.
 * Strictly uses `slot.isAdhikaraPakshi` and `slot.isPadupakshi` from source schedules.
 */
export function getAllBirdsFullDayClassifications(
  allSlots: Partial<AllBirdsSlotsMap> | null | undefined,
): AllBirdsFullDayClassifications {
  const adhikaraDay: BirdCode[] = [];
  const adhikaraNight: BirdCode[] = [];
  const paduDay: BirdCode[] = [];
  const paduNight: BirdCode[] = [];

  for (const birdCode of ALL_BIRD_CODES) {
    const slots = allSlots?.[birdCode] ?? [];
    const daySlot = slots.find((s) => s.part === 'day');
    const nightSlot = slots.find((s) => s.part === 'night');
    if (daySlot?.isAdhikaraPakshi) adhikaraDay.push(birdCode);
    if (nightSlot?.isAdhikaraPakshi) adhikaraNight.push(birdCode);
    if (daySlot?.isPadupakshi) paduDay.push(birdCode);
    if (nightSlot?.isPadupakshi) paduNight.push(birdCode);
  }

  return { adhikaraDay, adhikaraNight, paduDay, paduNight };
}

export interface AllBirdsPeriodClassifications {
  adhikaraBirds: BirdCode[];
  padupakshiBirds: BirdCode[];
}

/**
 * Identifies which of the 5 birds have Adhikara Pakshi (yellow FFF200)
 * and Padupakshi (red FF2020) classifications during the active period.
 * Strictly uses `slot.isAdhikaraPakshi` and `slot.isPadupakshi` from source schedules,
 * never inferring from activity names.
 */
export function getAllBirdsPeriodClassifications(
  allBirdsCurrent: BirdCurrentActivity[],
): AllBirdsPeriodClassifications {
  return {
    adhikaraBirds: allBirdsCurrent
      .filter((item) => item.slot?.isAdhikaraPakshi === true)
      .map((item) => item.birdCode),
    padupakshiBirds: allBirdsCurrent
      .filter((item) => item.slot?.isPadupakshi === true)
      .map((item) => item.birdCode),
  };
}
