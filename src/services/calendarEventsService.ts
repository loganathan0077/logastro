import * as SunCalc from 'suncalc';
import { supabase } from '../lib/supabase';
import { getTamilDate } from './tamilCalendarService';
import { calculateSolarTimes } from './solarService';

export type CalendarEventCategory =
  | 'tamil_national'
  | 'hindu'
  | 'muslim'
  | 'christian'
  | 'remembrance'
  | 'lunar'
  | 'muhurtham'
  | 'other';

export interface CalendarEventItem {
  id: string;
  eventDate: string; // YYYY-MM-DD
  titleTa: string;
  titleEn: string;
  descriptionTa?: string;
  descriptionEn?: string;
  category: CalendarEventCategory;
  isHoliday?: boolean;
  sourceName: string;
}

export function getEventColourHex(
  event: Pick<CalendarEventItem, 'category' | 'isHoliday'>,
): '#DC2626' | '#EAB308' | '#2563EB' | '#A855F7' | '#16A34A' {
  if (event.isHoliday) return '#DC2626';
  if (event.category === 'remembrance') return '#2563EB';
  if (event.category === 'lunar') return '#A855F7';
  if (event.category === 'muhurtham') return '#16A34A';
  return '#EAB308';
}

export const EVENT_CATEGORY_META: Record<
  CalendarEventCategory,
  { ta: string; en: string; dotClass: string; badgeClass: string }
> = {
  tamil_national: {
    ta: 'தமிழ் / தேசிய',
    en: 'Tamil / National',
    dotClass: 'bg-amber-400',
    badgeClass: 'border-amber-500/30 bg-amber-950/30 text-amber-300',
  },
  hindu: {
    ta: 'இந்து',
    en: 'Hindu',
    dotClass: 'bg-orange-400',
    badgeClass: 'border-orange-500/30 bg-orange-950/30 text-orange-300',
  },
  muslim: {
    ta: 'இஸ்லாமிய',
    en: 'Muslim',
    dotClass: 'bg-emerald-400',
    badgeClass: 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300',
  },
  christian: {
    ta: 'கிறிஸ்தவ',
    en: 'Christian',
    dotClass: 'bg-sky-400',
    badgeClass: 'border-sky-500/30 bg-sky-950/30 text-sky-300',
  },
  remembrance: {
    ta: 'நினைவு நாள்',
    en: 'Remembrance',
    dotClass: 'bg-purple-400',
    badgeClass: 'border-purple-500/30 bg-purple-950/30 text-purple-300',
  },
  lunar: {
    ta: 'அமாவாசை / பௌர்ணமி',
    en: 'Amavasai / Pournami',
    dotClass: 'bg-slate-200',
    badgeClass: 'border-slate-500/30 bg-slate-800/60 text-slate-200',
  },
  muhurtham: {
    ta: 'முகூர்த்த நாட்கள்',
    en: 'Muhurtham Days',
    dotClass: 'bg-green-600',
    badgeClass: 'border-green-500/30 bg-green-950/30 text-green-300',
  },
  other: {
    ta: 'மற்றவை',
    en: 'Other',
    dotClass: 'bg-teal-400',
    badgeClass: 'border-teal-500/30 bg-teal-950/30 text-teal-300',
  },
};

const FIXED_ANNUAL_EVENTS: Array<{
  mmdd: string;
  titleTa: string;
  titleEn: string;
  category: CalendarEventCategory;
  isHoliday?: boolean;
}> = [
    { mmdd: '01-01', titleTa: 'ஆங்கிலப் புத்தாண்டு', titleEn: "New Year's Day", category: 'christian', isHoliday: true },
    { mmdd: '01-26', titleTa: 'குடியரசு தினம்', titleEn: 'Republic Day', category: 'tamil_national', isHoliday: true },
    { mmdd: '05-01', titleTa: 'உழைப்பாளர் தினம்', titleEn: 'May Day', category: 'tamil_national', isHoliday: true },
    { mmdd: '08-15', titleTa: 'சுதந்திர தினம்', titleEn: 'Independence Day', category: 'tamil_national', isHoliday: true },
    { mmdd: '10-02', titleTa: 'காந்தி ஜெயந்தி', titleEn: 'Gandhi Jayanti', category: 'tamil_national', isHoliday: true },
    { mmdd: '12-25', titleTa: 'கிறிஸ்துமஸ்', titleEn: 'Christmas', category: 'christian', isHoliday: true },
  ];

/**
 * Returns deterministic solar, fixed-national, and astronomical lunar events for a given date.
 */
export function getBuiltInEventsForDate(
  dateStr: string,
  latitude = 11.0168,
  longitude = 76.9558,
): CalendarEventItem[] {
  const events: CalendarEventItem[] = [];
  const mmdd = dateStr.slice(5);

  for (const fixed of FIXED_ANNUAL_EVENTS) {
    if (fixed.mmdd === mmdd) {
      events.push({
        id: `fixed-${dateStr}-${fixed.mmdd}`,
        eventDate: dateStr,
        titleTa: fixed.titleTa,
        titleEn: fixed.titleEn,
        category: fixed.category,
        isHoliday: fixed.isHoliday,
        sourceName: 'official_calendar',
      });
    }
  }

  // Astronomical Tamil Solar Events (Pongal = தை 1, Tamil New Year = சித்திரை 1)
  const tamil = getTamilDate(dateStr, latitude, longitude);
  if (tamil.tamilMonth === 'தை' && tamil.tamilDay === 1) {
    events.push({
      id: `solar-pongal-${dateStr}`,
      eventDate: dateStr,
      titleTa: 'தைப் பொங்கல்',
      titleEn: 'Thai Pongal',
      category: 'tamil_national',
      sourceName: 'astronomical_solar',
    });
  }
  if (tamil.tamilMonth === 'சித்திரை' && tamil.tamilDay === 1) {
    events.push({
      id: `solar-puthandu-${dateStr}`,
      eventDate: dateStr,
      titleTa: 'தமிழ் புத்தாண்டு',
      titleEn: 'Tamil New Year (Puthandu)',
      category: 'tamil_national',
      sourceName: 'astronomical_solar',
    });
  }

  // Astronomical Lunar Events (Amavasai & Pournami)
  const solar = calculateSolarTimes(dateStr, latitude, longitude);
  if (solar.sunrise) {
    const illum = SunCalc.getMoonIllumination(solar.sunrise);
    if (illum.phase < 0.02 || illum.phase > 0.98) {
      events.push({
        id: `lunar-amavasai-${dateStr}`,
        eventDate: dateStr,
        titleTa: 'அமாவாசை',
        titleEn: 'Amavasai (New Moon)',
        category: 'lunar',
        sourceName: 'suncalc_lunar',
      });
    } else if (Math.abs(illum.phase - 0.5) < 0.02) {
      events.push({
        id: `lunar-pournami-${dateStr}`,
        eventDate: dateStr,
        titleTa: 'பௌர்ணமி',
        titleEn: 'Pournami (Full Moon)',
        category: 'lunar',
        sourceName: 'suncalc_lunar',
      });
    }
  }

  return events;
}

/**
 * Fetches custom/admin events from `pp_calendar_events` for a given YYYY-MM month.
 */
export async function fetchMonthCustomEvents(
  year: number,
  month0Based: number,
): Promise<CalendarEventItem[]> {
  if (!supabase) return [];

  const startStr = `${year}-${String(month0Based + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(year, month0Based + 1, 0)).getUTCDate();
  const endStr = `${year}-${String(month0Based + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const { data, error } = await supabase
    .from('pp_calendar_events')
    .select('id, event_date, title_ta, title_en, description_ta, description_en, category, source_name')
    .eq('is_active', true)
    .gte('event_date', startStr)
    .lte('event_date', endStr);

  if (error || !data) return [];

  return data.map((r) => ({
    id: r.id,
    eventDate: r.event_date,
    titleTa: r.title_ta,
    titleEn: r.title_en,
    descriptionTa: r.description_ta,
    descriptionEn: r.description_en,
    category: r.category as CalendarEventCategory,
    sourceName: r.source_name ?? 'admin',
  }));
}
