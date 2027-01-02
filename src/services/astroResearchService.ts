import { supabase } from '../lib/supabase';
import { calculateBirthDetails, RASI_LIST, type BirthInput } from './birthCalculatorService';

export type ComparisonStatus =
  | 'Correct'
  | 'Incorrect'
  | 'Partially Aligned'
  | 'Unverified'
  | 'Pending';

export type ResearchStatus = 'pending' | 'in_progress' | 'completed';

export interface ChartValidationResult {
  d1Status: 'verified' | 'mismatch';
  d3Status: 'verified' | 'mismatch';
  calculatedD1: Record<string, string>;
  calculatedD3: Record<string, string>;
  mismatches: string[];
}

export interface AstroResearchCase {
  id: string;
  case_code: string;
  subject_label: string;
  date_of_birth: string;
  birth_time: string;
  birth_place: string;
  latitude: number;
  longitude: number;
  timezone: string;
  d1_validation_status: 'verified' | 'mismatch' | 'unverified';
  d3_validation_status: 'verified' | 'mismatch' | 'unverified';
  validation_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AstroHouseResearch {
  id: string;
  case_id: string;
  house_number: number;
  house_significance: string;
  d1_analysis: string;
  divisional_analysis: string;
  house_lord_position: string;
  planetary_placements: string;
  planetary_conjunctions: string;
  planetary_aspects: string;
  research_conclusion: string;
  confidence_level: 'high' | 'moderate' | 'low' | 'unverified';
  research_status: ResearchStatus;
  updated_at: string;
}

export interface AstroTraditionalRule {
  id: string;
  house_number: number;
  rule_title: string;
  rule_text: string;
  source_reference: string;
}

export interface AstroPredictionComparison {
  id: string;
  prediction_id: string;
  observation_id: string | null;
  comparison_status: ComparisonStatus;
  explanation: string;
  research_date: string;
}

export interface AstroResearchHistoryItem {
  id: string;
  case_id: string;
  house_number: number | null;
  action_type: string;
  summary: string;
  created_at: string;
}

const RASI_EN_NAMES = RASI_LIST.map((r) => r.en.split(' ')[0]);

export function computeD3RasiIndex(siderealLon: number): number {
  const d1Rasi = Math.floor(siderealLon / 30) % 12;
  const degInSign = siderealLon % 30;
  const decan = Math.floor(degInSign / 10); // 0, 1, 2
  return (d1Rasi + decan * 4) % 12;
}

export async function validateChartPlacements(
  input: BirthInput,
  suppliedD1: Record<string, string>,
  suppliedD3: Record<string, string>,
): Promise<ChartValidationResult> {
  const calc = await calculateBirthDetails(input);
  const calculatedD1: Record<string, string> = {};
  const calculatedD3: Record<string, string> = {};
  const mismatches: string[] = [];

  for (const body of calc.chartBodies) {
    const d1Name = RASI_EN_NAMES[body.d1Rasi] ?? String(body.d1Rasi);
    const d3Idx = computeD3RasiIndex(body.siderealLon);
    const d3Name = RASI_EN_NAMES[d3Idx] ?? String(d3Idx);
    calculatedD1[body.code] = d1Name;
    calculatedD3[body.code] = d3Name;
  }

  let d1Mismatch = false;
  for (const [body, expectedRasi] of Object.entries(suppliedD1)) {
    const actual = calculatedD1[body];
    if (actual && actual.toLowerCase() !== expectedRasi.toLowerCase()) {
      d1Mismatch = true;
      mismatches.push(`D1 ${body}: supplied=${expectedRasi}, calculated=${actual}`);
    }
  }

  let d3Mismatch = false;
  for (const [body, expectedRasi] of Object.entries(suppliedD3)) {
    const actual = calculatedD3[body];
    if (actual && actual.toLowerCase() !== expectedRasi.toLowerCase()) {
      d3Mismatch = true;
      mismatches.push(`D3 ${body}: supplied=${expectedRasi}, calculated=${actual}`);
    }
  }

  return {
    d1Status: d1Mismatch ? 'mismatch' : 'verified',
    d3Status: d3Mismatch ? 'mismatch' : 'verified',
    calculatedD1,
    calculatedD3,
    mismatches,
  };
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return false;
  return data.user.app_metadata?.role === 'admin';
}

export async function fetchResearchCases(): Promise<AstroResearchCase[]> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('astro_research_cases')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AstroResearchCase[];
}

export async function fetchHouseResearchForCase(caseId: string): Promise<AstroHouseResearch[]> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('astro_house_research')
    .select('*')
    .eq('case_id', caseId)
    .order('house_number', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as AstroHouseResearch[];
}

export async function fetchTraditionalRules(): Promise<AstroTraditionalRule[]> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('astro_traditional_rules')
    .select('*')
    .order('house_number', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as AstroTraditionalRule[];
}

export async function fetchComparisons(): Promise<AstroPredictionComparison[]> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('astro_prediction_comparisons')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AstroPredictionComparison[];
}

export async function fetchResearchHistory(): Promise<AstroResearchHistoryItem[]> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('astro_research_history')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as AstroResearchHistoryItem[];
}
