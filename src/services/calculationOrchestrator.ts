import { supabase } from '../lib/supabase';
import type {
  BirdCode,
  FavourableWindow,
  HoraSlot,
  LunarPhase,
  PanchapakshiSlot,
} from '../types/panchapakshi';
import type { LocationConfig } from './locationService';
import { calculateSolarTimes, type SolarTimesResult } from './solarService';
import { calculateVallooruIntervals } from './panchapakshiEngine';
import { calculateHoraSlots } from './horaEngine';

export interface DailyCalculationBundle {
  location: LocationConfig;
  calcDate: string;
  weekdayIndex: number;
  lunarPhase: LunarPhase;
  birdCode: BirdCode;
  solar: SolarTimesResult;
  panchapakshiSlots: PanchapakshiSlot[];
  horaSlots: HoraSlot[];
  favourableWindows: FavourableWindow[];
}

/**
 * Computes exact intersections between Arasu (non-Padupakshi) and Subha Hora slots.
 */
export function computeFavourableOverlaps(
  panchapakshiSlots: PanchapakshiSlot[],
  horaSlots: HoraSlot[],
): FavourableWindow[] {
  const windows: FavourableWindow[] = [];

  for (const pSlot of panchapakshiSlots) {
    if (pSlot.isPadupakshi || pSlot.activity !== 'arasu') continue;

    for (const hSlot of horaSlots) {
      if (!hSlot.isSubha) continue;

      const startMs = Math.max(pSlot.startAt.getTime(), hSlot.startAt.getTime());
      const endMs = Math.min(pSlot.endAt.getTime(), hSlot.endAt.getTime());

      if (endMs > startMs) {
        const durationMinutes = Math.round((endMs - startMs) / 60000);
        if (durationMinutes > 0) {
          windows.push({
            startAt: new Date(startMs),
            endAt: new Date(endMs),
            durationMinutes,
            activity: pSlot.activity,
            planet: hSlot.planet,
            isAdhikaraPakshi: pSlot.isAdhikaraPakshi,
          });
        }
      }
    }
  }

  return windows;
}

/**
 * Runs the complete daily calculation for a given date, location, and lunar phase,
 * and persists results to Supabase if configured.
 */
export async function runDailyCalculation(params: {
  location: LocationConfig;
  calcDate: string; // YYYY-MM-DD
  lunarPhase: LunarPhase;
  birdCode?: BirdCode;
}): Promise<DailyCalculationBundle> {
  const { location, calcDate, lunarPhase, birdCode = 'vallooru' } = params;
  const [y, m, d] = calcDate.split('-').map(Number);
  const weekdayIndex = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();

  const solar = calculateSolarTimes(calcDate, location.latitude, location.longitude);

  if (!solar.available || !solar.sunrise || !solar.sunset || !solar.nextSunrise) {
    return {
      location,
      calcDate,
      weekdayIndex,
      lunarPhase,
      birdCode,
      solar,
      panchapakshiSlots: [],
      horaSlots: [],
      favourableWindows: [],
    };
  }

  const panchapakshiSlots = await calculateVallooruIntervals({
    sunrise: solar.sunrise,
    sunset: solar.sunset,
    nextSunrise: solar.nextSunrise,
    weekdayIndex,
    lunarPhase,
    birdCode,
  });

  const horaSlots = await calculateHoraSlots({
    sunrise: solar.sunrise,
    sunset: solar.sunset,
    nextSunrise: solar.nextSunrise,
    weekdayIndex,
  });

  const favourableWindows = computeFavourableOverlaps(panchapakshiSlots, horaSlots);

  // Persist to Supabase using idempotent upserts
  if (supabase && location.id) {
    await supabase.from('pp_sunrise_sunset').upsert(
      {
        location_id: location.id,
        calc_date: calcDate,
        sunrise_at: solar.sunrise.toISOString(),
        sunset_at: solar.sunset.toISOString(),
        next_sunrise_at: solar.nextSunrise.toISOString(),
        source: 'suncalc',
      },
      { onConflict: 'location_id,calc_date' },
    );

    const { data: dailyCalc } = await supabase
      .from('pp_daily_calculations')
      .upsert(
        {
          location_id: location.id,
          calc_date: calcDate,
          bird_code: birdCode,
          lunar_phase: lunarPhase,
          weekday_index: weekdayIndex,
          sunrise_at: solar.sunrise.toISOString(),
          sunset_at: solar.sunset.toISOString(),
          next_sunrise_at: solar.nextSunrise.toISOString(),
        },
        { onConflict: 'location_id,calc_date,bird_code' },
      )
      .select('id')
      .single();

    if (dailyCalc?.id) {
      await supabase.from('pp_time_intervals').upsert(
        panchapakshiSlots.map((s) => ({
          daily_calc_id: dailyCalc.id,
          part: s.part,
          slot_index: s.slotIndex,
          start_at: s.startAt.toISOString(),
          end_at: s.endAt.toISOString(),
          activity_code: s.activity,
          is_padupakshi: s.isPadupakshi,
          is_adhikara_pakshi: s.isAdhikaraPakshi,
          final_status: s.finalStatus,
        })),
        { onConflict: 'daily_calc_id,part,slot_index' },
      );

      await supabase.from('pp_hora_slots').upsert(
        horaSlots.map((h) => ({
          daily_calc_id: dailyCalc.id,
          part: h.part,
          slot_index: h.slotIndex,
          start_at: h.startAt.toISOString(),
          end_at: h.endAt.toISOString(),
          planet_code: h.planet,
          is_subha: h.isSubha,
        })),
        { onConflict: 'daily_calc_id,part,slot_index' },
      );

      await supabase.rpc('pp_replace_favourable_windows', {
        p_daily_calc_id: dailyCalc.id,
        p_windows: favourableWindows.map((w) => ({
          start_at: w.startAt.toISOString(),
          end_at: w.endAt.toISOString(),
          duration_minutes: w.durationMinutes,
          activity_code: w.activity,
          planet_code: w.planet,
          is_adhikara_pakshi: w.isAdhikaraPakshi,
        })),
      });
    }
  }

  return {
    location,
    calcDate,
    weekdayIndex,
    lunarPhase,
    birdCode,
    solar,
    panchapakshiSlots,
    horaSlots,
    favourableWindows,
  };
}
