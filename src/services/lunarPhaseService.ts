import * as SunCalc from 'suncalc';
import type { LunarPhase } from '../types/panchapakshi';

export interface LunarPhaseResult {
  phase: LunarPhase | null;
  source: 'astronomical' | 'manual' | 'unavailable';
  illuminationFraction: number | null;
  moonPhaseValue: number | null;
  note: string;
}

/**
 * Computes waxing (valarpirai) vs waning (theipirai) using SunCalc moon illumination
 * evaluated at the local sunrise reference time.
 *
 * Note: Astronomical waxing/waning (phase < 0.5 vs >= 0.5) is an approximation and
 * is not equivalent to a traditional Hindu Tithi calculation.
 */
export function calculateAstronomicalLunarPhase(
  sunrise: Date | null,
): LunarPhaseResult {
  if (!sunrise || Number.isNaN(sunrise.getTime())) {
    return {
      phase: null,
      source: 'unavailable',
      illuminationFraction: null,
      moonPhaseValue: null,
      note: 'Sunrise reference time unavailable; lunar phase cannot be determined.',
    };
  }

  const illum = SunCalc.getMoonIllumination(sunrise);
  if (
    !illum ||
    typeof illum.phase !== 'number' ||
    Number.isNaN(illum.phase)
  ) {
    return {
      phase: null,
      source: 'unavailable',
      illuminationFraction: null,
      moonPhaseValue: null,
      note: 'SunCalc moon illumination returned invalid data.',
    };
  }

  // SunCalc phase: 0.0 = New Moon, 0.25 = First Quarter, 0.5 = Full Moon, 0.75 = Last Quarter
  const phase: LunarPhase = illum.phase < 0.5 ? 'valarpirai' : 'theipirai';

  return {
    phase,
    source: 'astronomical',
    illuminationFraction: illum.fraction,
    moonPhaseValue: illum.phase,
    note: 'Astronomical waxing/waning evaluated at local sunrise (not traditional Tithi).',
  };
}
