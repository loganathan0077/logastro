import { supabase } from '../lib/supabase';
import type { BirdCode } from '../types/panchapakshi';

export interface BirthProfileInput {
  full_name: string;
  phone_number: string;
  date_of_birth: string; // YYYY-MM-DD
  birth_hour: number; // 1..12
  birth_minute: number; // 0..59
  birth_period: 'AM' | 'PM';
  country: string;
  state: string;
  district: string;
  city: string;
  nearby_birth_place: string;
  latitude: number;
  longitude: number;
  timezone: string;
  manual_personal_pakshi?: BirdCode | null;
}

export interface BirthProfile extends BirthProfileInput {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface BirthProfileSearchQuery {
  name?: string;
  dob?: string;
  phone?: string;
}

interface BirthProfileRow {
  id: string;
  user_id: string;
  full_name: string;
  date_of_birth: string;
  birth_time: string;
  country: string;
  state: string;
  district: string;
  city: string;
  village: string;
  birth_place: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  phone: string;
  personal_bird_code: BirdCode | null;
  created_at: string;
  updated_at: string;
}

function to24HourTimeString(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;
}

function from24HourTimeString(timeStr: string): {
  birth_hour: number;
  birth_minute: number;
  birth_period: 'AM' | 'PM';
} {
  const [hStr = '0', mStr = '0'] = timeStr.split(':');
  const h24 = Number(hStr);
  const minute = Number(mStr);
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { birth_hour: hour12, birth_minute: minute, birth_period: period };
}

function mapRowToProfile(row: BirthProfileRow): BirthProfile {
  const { birth_hour, birth_minute, birth_period } = from24HourTimeString(row.birth_time);
  return {
    id: row.id,
    user_id: row.user_id,
    full_name: row.full_name,
    phone_number: row.phone,
    date_of_birth: row.date_of_birth,
    birth_hour,
    birth_minute,
    birth_period,
    country: row.country,
    state: row.state,
    district: row.district,
    city: row.city,
    nearby_birth_place: row.birth_place || row.village,
    latitude: row.latitude ?? 0,
    longitude: row.longitude ?? 0,
    timezone: row.timezone,
    manual_personal_pakshi: row.personal_bird_code ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function saveBirthProfile(
  input: BirthProfileInput,
  existingId?: string | null
): Promise<BirthProfile> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Authentication required to save birth profiles.');
  }

  const payload = {
    full_name: input.full_name,
    date_of_birth: input.date_of_birth,
    birth_time: to24HourTimeString(input.birth_hour, input.birth_minute, input.birth_period),
    country: input.country,
    state: input.state,
    district: input.district,
    city: input.city,
    village: '',
    birth_place: input.nearby_birth_place,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    phone: input.phone_number,
    personal_bird_code: input.manual_personal_pakshi ?? null,
  };

  if (existingId) {
    const { data, error } = await supabase
      .from('birth_profiles')
      .update(payload)
      .eq('id', existingId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return mapRowToProfile(data as BirthProfileRow);
  }

  const { data, error } = await supabase
    .from('birth_profiles')
    .insert({
      ...payload,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return mapRowToProfile(data as BirthProfileRow);
}

export async function searchBirthProfiles(
  query: BirthProfileSearchQuery
): Promise<BirthProfile[]> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Authentication required to search birth profiles.');
  }

  let req = supabase
    .from('birth_profiles')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(50);

  if (query.name && query.name.trim() !== '') {
    req = req.ilike('full_name', `%${query.name.trim()}%`);
  }
  if (query.dob && query.dob.trim() !== '') {
    req = req.eq('date_of_birth', query.dob.trim());
  }
  if (query.phone && query.phone.trim() !== '') {
    req = req.ilike('phone', `%${query.phone.trim()}%`);
  }

  const { data, error } = await req;
  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as BirthProfileRow[]).map(mapRowToProfile);
}

export async function deleteBirthProfile(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Authentication required to delete birth profiles.');
  }

  const { error } = await supabase
    .from('birth_profiles')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(error.message);
  }
}
