import * as SunCalc from 'suncalc';
import { supabase } from '../lib/supabase';
import { getTamilDate } from './tamilCalendarService';
import { calculateSolarTimes } from './solarService';
import { getCachedMuhurthamForDate } from './muhurthamEngine';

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

export function normalizeEventCategory(raw: string): CalendarEventCategory {
  const val = raw.trim().toLowerCase();
  if (val === 'muhurtham' || val === 'muhurtham days' || raw.includes('முகூர்த்த')) {
    return 'muhurtham';
  }
  if (val === 'remembrance' || raw.includes('நினைவு')) return 'remembrance';
  if (val === 'lunar' || raw.includes('அமாவாசை') || raw.includes('பௌர்ணமி')) return 'lunar';
  if (val === 'tamil_national' || val === 'hindu' || val === 'muslim' || val === 'christian') {
    return val;
  }
  return 'other';
}

export function getCellCategoryColours(
  dayOfWeek: number,
  events: Array<Pick<CalendarEventItem, 'category' | 'isHoliday'>>,
): string[] {
  const colours: string[] = [];
  if (dayOfWeek === 0 || events.some((e) => e.isHoliday)) {
    colours.push('#DC2626');
  }
  if (
    events.some(
      (e) =>
        !e.isHoliday &&
        e.category !== 'remembrance' &&
        e.category !== 'lunar' &&
        e.category !== 'muhurtham',
    )
  ) {
    colours.push('#EAB308');
  }
  if (events.some((e) => e.category === 'remembrance')) {
    colours.push('#2563EB');
  }
  if (events.some((e) => e.category === 'lunar')) {
    colours.push('#A855F7');
  }
  if (events.some((e) => e.category === 'muhurtham')) {
    colours.push('#16A34A');
  }
  return colours;
}

export function buildCellBackground(colours: string[]): string | undefined {
  if (colours.length === 0) return undefined;
  if (colours.length === 1) return colours[0];
  const step = 100 / colours.length;
  const stops = colours
    .map((c, idx) => `${c} ${(idx * step).toFixed(2)}% ${((idx + 1) * step).toFixed(2)}%`)
    .join(', ');
  return `linear-gradient(to bottom, ${stops})`;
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

  // Automatic Muhurtham calculation (cached per year & location)
  const autoMuhurtham = getCachedMuhurthamForDate(dateStr, latitude, longitude);
  if (autoMuhurtham) {
    events.push({
      id: `auto-muhurtham-${dateStr}`,
      eventDate: dateStr,
      titleTa: 'சுப முகூர்த்தம்',
      titleEn: 'Subha Muhurtham',
      descriptionTa: `${autoMuhurtham.tamilDate.tamilMonth} ${autoMuhurtham.tamilDate.tamilDay} • ${autoMuhurtham.karanaName}`,
      descriptionEn: `${autoMuhurtham.tamilDate.tamilMonth} ${autoMuhurtham.tamilDate.tamilDay} • Tithi #${autoMuhurtham.tithi}, Nakshatra #${autoMuhurtham.nakshatra}`,
      category: 'muhurtham',
      sourceName: autoMuhurtham.calculationMethod,
    });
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
    .select('id, event_date, title_ta, title_en, description_ta, description_en, category, source_name, verification_status')
    .eq('is_active', true)
    .gte('event_date', startStr)
    .lte('event_date', endStr);

  if (error || !data) return [];

  return data
    .filter((r) => {
      const status = (r as { verification_status?: string | null }).verification_status;
      return status !== 'pending' && status !== 'rejected';
    })
    .map((r) => ({
    id: r.id,
    eventDate: r.event_date,
    titleTa: r.title_ta,
    titleEn: r.title_en,
    descriptionTa: r.description_ta,
    descriptionEn: r.description_en,
    category: normalizeEventCategory(r.category),
    sourceName: r.source_name ?? 'admin',
  }));
}

export interface MuhurthamAdminRecord {
  id?: string;
  event_date: string;
  title_ta: string;
  title_en: string;
  description_ta: string;
  description_en: string;
  source_name: string;
  is_active: boolean;
}

export async function fetchAllMuhurthamEvents(): Promise<MuhurthamAdminRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('pp_calendar_events')
    .select('id, event_date, title_ta, title_en, description_ta, description_en, source_name, is_active')
    .eq('category', 'muhurtham')
    .order('event_date', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as MuhurthamAdminRecord[];
}

export async function upsertMuhurthamEvent(record: MuhurthamAdminRecord): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    throw new Error('Administrator sign-in required.');
  }

  const payload = {
    ...(record.id ? { id: record.id } : {}),
    event_date: record.event_date,
    title_ta: record.title_ta.trim(),
    title_en: record.title_en.trim(),
    description_ta: record.description_ta.trim(),
    description_en: record.description_en.trim(),
    source_name: record.source_name.trim(),
    is_active: record.is_active,
    category: 'muhurtham',
    verification_status: 'verified',
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('pp_calendar_events').upsert(payload);
  if (error) throw new Error(error.message);
}

export async function deactivateMuhurthamEvent(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    throw new Error('Administrator sign-in required.');
  }

  const { error } = await supabase
    .from('pp_calendar_events')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('category', 'muhurtham');

  if (error) throw new Error(error.message);
}
