import { supabase } from '../lib/supabase';
import type { HoraSlot, PlanetCode } from '../types/panchapakshi';

/**
 * Explicit offline-only Chaldean fallback (used ONLY when Supabase is not configured).
 */
const OFFLINE_CHALDEAN_ORDER: PlanetCode[] = [
  'sun',
  'venus',
  'mercury',
  'moon',
  'saturn',
  'jupiter',
  'mars',
];

const OFFLINE_WEEKDAY_LORD: PlanetCode[] = [
  'sun',
  'moon',
  'mars',
  'mercury',
  'jupiter',
  'venus',
  'saturn',
];

const OFFLINE_SUBHA_PLANETS = new Set<PlanetCode>([
  'venus',
  'mercury',
  'moon',
  'jupiter',
]);

export function isSubhaPlanet(planet: PlanetCode): boolean {
  return OFFLINE_SUBHA_PLANETS.has(planet);
}

/**
 * Shared single source of truth for finding the active Hora slot at `currentTimeMs`.
 */
export function getCurrentHora(
  currentTimeMs: number,
  horaSlots: HoraSlot[],
): HoraSlot | null {
  return (
    horaSlots.find(
      (h) => currentTimeMs >= h.startAt.getTime() && currentTimeMs < h.endAt.getTime(),
    ) ?? null
  );
}

/**
 * Calculates 24 Planetary Hora slots (12 daytime + 12 nighttime).
 * Primary authority: `pp_source_hora_schedules` + `pp_hora_rules` in Supabase.
 * Does NOT silently substitute fallback data if a database query fails.
 */
export async function calculateHoraSlots(params: {
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  weekdayIndex: number;
}): Promise<HoraSlot[]> {
  const { sunrise, sunset, nextSunrise, weekdayIndex } = params;

  const dayDurationMs = sunset.getTime() - sunrise.getTime();
  const nightDurationMs = nextSunrise.getTime() - sunset.getTime();
  const dayStepMs = dayDurationMs / 12;
  const nightStepMs = nightDurationMs / 12;

  let dayPlanets: Array<{ planet: PlanetCode; isSubha: boolean }> = [];
  let nightPlanets: Array<{ planet: PlanetCode; isSubha: boolean }> = [];

  if (supabase) {
    const [{ data: rulesData, error: rulesError }, { data: schedData, error: schedError }] =
      await Promise.all([
        supabase.from('pp_hora_rules').select('planet_code, name_ta, name_en, is_subha'),
        supabase
          .from('pp_source_hora_schedules')
          .select('part, slot_index, planet_code, is_subha_source')
          .eq('weekday_index', weekdayIndex)
          .order('slot_index', { ascending: true }),
      ]);

    if (rulesError) {
      throw new Error(`Failed to load pp_hora_rules: ${rulesError.message}`);
    }
    if (schedError) {
      throw new Error(`Failed to load pp_source_hora_schedules: ${schedError.message}`);
    }
    if (!schedData || schedData.length !== 24) {
      throw new Error(
        `Expected 24 rows in pp_source_hora_schedules for weekday ${weekdayIndex}, got ${schedData?.length ?? 0}`,
      );
    }

    const rulesByPlanet = new Map<
      string,
      { name_ta: string; name_en: string; is_subha: boolean }
    >(
      (rulesData ?? []).map((r) => [
        r.planet_code,
        { name_ta: r.name_ta, name_en: r.name_en, is_subha: Boolean(r.is_subha) },
      ]),
    );

    const mapRow = (r: {
      planet_code: string;
      is_subha_source: boolean;
    }) => {
      const rule = rulesByPlanet.get(r.planet_code);
      if (!rule) {
        throw new Error(`Missing pp_hora_rules entry for planet_code: ${r.planet_code}`);
      }
      if (Boolean(r.is_subha_source) !== rule.is_subha) {
        throw new Error(
          `Subha classification mismatch for ${r.planet_code}: source=${r.is_subha_source}, rule=${rule.is_subha}`,
        );
      }
      return {
        planet: r.planet_code.toLowerCase() as PlanetCode,
        isSubha: rule.is_subha,
      };
    };

    dayPlanets = schedData.filter((r) => r.part === 'day').map(mapRow);
    nightPlanets = schedData.filter((r) => r.part === 'night').map(mapRow);
  } else {
    // Explicit offline-only fallback
    const startPlanet = OFFLINE_WEEKDAY_LORD[weekdayIndex];
    const startIdx = OFFLINE_CHALDEAN_ORDER.indexOf(startPlanet);

    for (let i = 0; i < 12; i++) {
      const planet = OFFLINE_CHALDEAN_ORDER[(startIdx + i) % 7];
      dayPlanets.push({ planet, isSubha: isSubhaPlanet(planet) });
    }
    for (let i = 0; i < 12; i++) {
      const planet = OFFLINE_CHALDEAN_ORDER[(startIdx + 12 + i) % 7];
      nightPlanets.push({ planet, isSubha: isSubhaPlanet(planet) });
    }
  }

  const slots: HoraSlot[] = [];

  for (let i = 0; i < 12; i++) {
    const startAt = new Date(sunrise.getTime() + i * dayStepMs);
    const endAt = i === 11 ? sunset : new Date(sunrise.getTime() + (i + 1) * dayStepMs);
    slots.push({
      slotIndex: i + 1,
      part: 'day',
      startAt,
      endAt,
      planet: dayPlanets[i].planet,
      isSubha: dayPlanets[i].isSubha,
    });
  }

  for (let i = 0; i < 12; i++) {
    const startAt = new Date(sunset.getTime() + i * nightStepMs);
    const endAt = i === 11 ? nextSunrise : new Date(sunset.getTime() + (i + 1) * nightStepMs);
    slots.push({
      slotIndex: i + 1,
      part: 'night',
      startAt,
      endAt,
      planet: nightPlanets[i].planet,
      isSubha: nightPlanets[i].isSubha,
    });
  }

  return slots;
}
