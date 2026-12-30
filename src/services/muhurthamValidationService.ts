import { supabase } from '../lib/supabase';
import type { MuhurthamCandidate } from './muhurthamEngine';

export interface MuhurthamReferenceRecord {
  event_date: string;
  tamil_date?: string;
  weekday?: string;
  tithi: number;
  nakshatra: number;
  yoga: number;
  karana: string;
  is_muhurtham: boolean;
  source_name: string;
  notes?: string;
}

export type ValidationMatchStatus =
  | 'Match'
  | 'Partial match'
  | 'Mismatch'
  | 'Reference unavailable';

export interface ReferenceComparisonResult {
  eventDate: string;
  status: ValidationMatchStatus;
  tithiMatch: boolean;
  nakshatraMatch: boolean;
  yogaMatch: boolean;
  karanaMatch: boolean;
  details: string[];
}

/**
 * Compares a calculated MuhurthamCandidate against an external Panchangam reference record.
 * Never modifies calculated values to force a match.
 */
export function compareCandidateWithReference(
  candidate: MuhurthamCandidate,
  reference: MuhurthamReferenceRecord | null | undefined,
): ReferenceComparisonResult {
  if (!reference) {
    return {
      eventDate: candidate.eventDate,
      status: 'Reference unavailable',
      tithiMatch: false,
      nakshatraMatch: false,
      yogaMatch: false,
      karanaMatch: false,
      details: ['No reference record supplied for this date.'],
    };
  }

  const tithiMatch = candidate.tithi === reference.tithi;
  const nakshatraMatch = candidate.nakshatra === reference.nakshatra;
  const yogaMatch = candidate.yoga === reference.yoga;
  const karanaMatch =
    candidate.karanaName.toLowerCase() === reference.karana.trim().toLowerCase();

  const matches = [tithiMatch, nakshatraMatch, yogaMatch, karanaMatch].filter(Boolean).length;
  const status: ValidationMatchStatus =
    matches === 4 ? 'Match' : matches === 0 ? 'Mismatch' : 'Partial match';

  const details: string[] = [];
  if (!tithiMatch) details.push(`Tithi: calc=${candidate.tithi}, ref=${reference.tithi}`);
  if (!nakshatraMatch) details.push(`Nakshatra: calc=${candidate.nakshatra}, ref=${reference.nakshatra}`);
  if (!yogaMatch) details.push(`Yoga: calc=${candidate.yoga}, ref=${reference.yoga}`);
  if (!karanaMatch) details.push(`Karana: calc=${candidate.karanaName}, ref=${reference.karana}`);

  return {
    eventDate: candidate.eventDate,
    status,
    tithiMatch,
    nakshatraMatch,
    yogaMatch,
    karanaMatch,
    details,
  };
}

export interface CsvImportResult {
  records: MuhurthamReferenceRecord[];
  duplicates: string[];
  errors: string[];
}

/**
 * Parses CSV reference rows:
 * event_date,tithi,nakshatra,yoga,karana,is_muhurtham,source_name,notes
 */
export function parseMuhurthamReferenceCsv(csvText: string): CsvImportResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const records: MuhurthamReferenceRecord[] = [];
  const duplicates: string[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line.toLowerCase().startsWith('event_date')) continue;

    const cols = line.split(',').map((c) => c.trim());
    const [event_date, tithiStr, nakStr, yogaStr, karana, isMuhStr, source_name, notes] = cols;

    if (!event_date || !tithiStr || !nakStr || !yogaStr || !karana || !source_name) {
      errors.push(`Line ${i + 1}: Missing required field(s).`);
      continue;
    }

    if (seen.has(event_date)) {
      duplicates.push(event_date);
      continue;
    }
    seen.add(event_date);

    const tithi = Number(tithiStr);
    const nakshatra = Number(nakStr);
    const yoga = Number(yogaStr);
    if ([tithi, nakshatra, yoga].some((n) => Number.isNaN(n))) {
      errors.push(`Line ${i + 1}: Invalid numeric Tithi/Nakshatra/Yoga.`);
      continue;
    }

    records.push({
      event_date,
      tithi,
      nakshatra,
      yoga,
      karana,
      is_muhurtham: isMuhStr?.toLowerCase() !== 'false',
      source_name,
      notes: notes ?? '',
    });
  }

  return { records, duplicates, errors };
}

export async function fetchSavedMuhurthamReferences(): Promise<MuhurthamReferenceRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('pp_muhurtham_references')
    .select('event_date, tamil_date, weekday, tithi, nakshatra, yoga, karana, is_muhurtham, source_name, notes')
    .order('event_date', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as MuhurthamReferenceRecord[];
}

export async function saveMuhurthamReferences(
  records: MuhurthamReferenceRecord[],
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (records.length === 0) return;

  const { error } = await supabase
    .from('pp_muhurtham_references')
    .upsert(records, { onConflict: 'event_date', ignoreDuplicates: true });
  if (error) throw new Error(error.message);
}
