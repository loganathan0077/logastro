import { supabase } from '../lib/supabase';

export interface LocationConfig {
  id?: string;
  name: string;
  name_ta: string;
  latitude: number;
  longitude: number;
  timezone: string;
  is_default?: boolean;
}

export const DEFAULT_COIMBATORE_LOCATION: LocationConfig = {
  name: 'Coimbatore, Tamil Nadu',
  name_ta: 'கோயம்புத்தூர், தமிழ்நாடு',
  latitude: 11.0168,
  longitude: 76.9558,
  timezone: 'Asia/Kolkata',
  is_default: true,
};

/**
 * Reads the default location from `pp_locations`, falling back to Coimbatore.
 */
export async function getDefaultLocation(): Promise<LocationConfig> {
  if (!supabase) return DEFAULT_COIMBATORE_LOCATION;

  const { data, error } = await supabase
    .from('pp_locations')
    .select('id, name, name_ta, latitude, longitude, timezone, is_default')
    .eq('is_default', true)
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_COIMBATORE_LOCATION;
  }

  return data as LocationConfig;
}

/**
 * Saves or updates a manual/GPS location in `pp_locations`.
 */
export async function saveLocation(loc: LocationConfig): Promise<LocationConfig> {
  if (!supabase) return loc;

  const { data, error } = await supabase
    .from('pp_locations')
    .upsert(
      {
        id: loc.id,
        name: loc.name,
        name_ta: loc.name_ta,
        latitude: loc.latitude,
        longitude: loc.longitude,
        timezone: loc.timezone,
        is_default: loc.is_default ?? false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    )
    .select('id, name, name_ta, latitude, longitude, timezone, is_default')
    .single();

  if (error || !data) return loc;
  return data as LocationConfig;
}

/**
 * Requests browser GPS coordinates. Returns null with an error message if denied or unavailable.
 */
export function requestBrowserGps(): Promise<{
  coords: { latitude: number; longitude: number } | null;
  error: string | null;
}> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ coords: null, error: 'Geolocation is not supported by this browser.' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          coords: {
            latitude: Number(pos.coords.latitude.toFixed(4)),
            longitude: Number(pos.coords.longitude.toFixed(4)),
          },
          error: null,
        });
      },
      (err) => {
        resolve({
          coords: null,
          error: err.message || 'Location permission denied.',
        });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  });
}
