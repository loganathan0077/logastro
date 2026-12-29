-- Pancha Pakshi Calculator — Isolated Schema (pp_ prefix)
-- All tables use the pp_ prefix to remain isolated from other Supabase projects.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Locations
CREATE TABLE IF NOT EXISTS pp_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ta TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Immutable Source Files
CREATE TABLE IF NOT EXISTS pp_source_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL, -- 'hora', 'panchapakshi_excel', 'reference_pdf'
  filename TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0',
  checksum TEXT,
  notes TEXT,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Immutable Raw Source Schedules (from Excel)
CREATE TABLE IF NOT EXISTS pp_source_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_file_id UUID REFERENCES pp_source_files(id) ON DELETE CASCADE,
  bird_ta TEXT NOT NULL,
  lunar_phase_ta TEXT NOT NULL, -- 'வளர்பிறை' | 'தேய்பிறை'
  weekday_ta TEXT NOT NULL,
  part_ta TEXT NOT NULL,        -- 'பகல்' | 'இரவு'
  slot_index INTEGER NOT NULL CHECK (slot_index BETWEEN 1 AND 5),
  ref_start_time TEXT NOT NULL,
  ref_end_time TEXT NOT NULL,
  activity_ta TEXT NOT NULL,
  colour_note_ta TEXT,
  padupakshi_raw TEXT,
  fill_hex TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Approved Birds & Activities
CREATE TABLE IF NOT EXISTS pp_birds (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name_ta TEXT NOT NULL,
  name_en TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS pp_activities (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name_ta TEXT NOT NULL,
  name_en TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

-- 5. Approved Padupakshi & Adhikara Rules
CREATE TABLE IF NOT EXISTS pp_padupakshi_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bird_code TEXT NOT NULL REFERENCES pp_birds(code),
  lunar_phase TEXT NOT NULL CHECK (lunar_phase IN ('valarpirai', 'theipirai')),
  weekday_index INTEGER NOT NULL CHECK (weekday_index BETWEEN 0 AND 6), -- 0=Sun..6=Sat
  part TEXT NOT NULL CHECK (part IN ('day', 'night')),
  is_padupakshi BOOLEAN NOT NULL DEFAULT FALSE,
  is_adhikara_pakshi BOOLEAN NOT NULL DEFAULT FALSE,
  source_reference TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (bird_code, lunar_phase, weekday_index, part)
);

-- 6. Approved Hora Rules
CREATE TABLE IF NOT EXISTS pp_hora_rules (
  id SERIAL PRIMARY KEY,
  planet_code TEXT UNIQUE NOT NULL,
  name_ta TEXT NOT NULL,
  name_en TEXT NOT NULL,
  is_subha BOOLEAN NOT NULL DEFAULT FALSE,
  activity_notes_ta TEXT,
  activity_notes_en TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Daily Sunrise / Sunset Cache
CREATE TABLE IF NOT EXISTS pp_sunrise_sunset (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES pp_locations(id),
  calc_date DATE NOT NULL,
  sunrise_at TIMESTAMPTZ NOT NULL,
  sunset_at TIMESTAMPTZ NOT NULL,
  next_sunrise_at TIMESTAMPTZ NOT NULL,
  source TEXT NOT NULL DEFAULT 'astronomical',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (location_id, calc_date)
);

-- 8. Daily Calculations & Intervals
CREATE TABLE IF NOT EXISTS pp_daily_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES pp_locations(id),
  calc_date DATE NOT NULL,
  bird_code TEXT NOT NULL REFERENCES pp_birds(code),
  lunar_phase TEXT NOT NULL CHECK (lunar_phase IN ('valarpirai', 'theipirai')),
  weekday_index INTEGER NOT NULL CHECK (weekday_index BETWEEN 0 AND 6),
  sunrise_at TIMESTAMPTZ NOT NULL,
  sunset_at TIMESTAMPTZ NOT NULL,
  next_sunrise_at TIMESTAMPTZ NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (location_id, calc_date, bird_code)
);

CREATE TABLE IF NOT EXISTS pp_time_intervals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_calc_id UUID NOT NULL REFERENCES pp_daily_calculations(id) ON DELETE CASCADE,
  part TEXT NOT NULL CHECK (part IN ('day', 'night')),
  slot_index INTEGER NOT NULL CHECK (slot_index BETWEEN 1 AND 5),
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  activity_code TEXT NOT NULL,
  is_padupakshi BOOLEAN NOT NULL DEFAULT FALSE,
  is_adhikara_pakshi BOOLEAN NOT NULL DEFAULT FALSE,
  final_status TEXT NOT NULL -- 'padupakshi' | 'adhikara_arasu' | 'ordinary_arasu' | 'normal'
);

CREATE TABLE IF NOT EXISTS pp_hora_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_calc_id UUID NOT NULL REFERENCES pp_daily_calculations(id) ON DELETE CASCADE,
  part TEXT NOT NULL CHECK (part IN ('day', 'night')),
  slot_index INTEGER NOT NULL CHECK (slot_index BETWEEN 1 AND 12),
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  planet_code TEXT NOT NULL REFERENCES pp_hora_rules(planet_code),
  is_subha BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS pp_favourable_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_calc_id UUID NOT NULL REFERENCES pp_daily_calculations(id) ON DELETE CASCADE,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,
  activity_code TEXT NOT NULL,
  planet_code TEXT NOT NULL,
  is_adhikara_pakshi BOOLEAN NOT NULL DEFAULT FALSE
);

-- 9. Notifications (FCM)
CREATE TABLE IF NOT EXISTS pp_notification_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fcm_token TEXT UNIQUE NOT NULL,
  device_platform TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pp_notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES pp_notification_subscriptions(id) ON DELETE CASCADE,
  daily_report_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  daily_report_time TIME NOT NULL DEFAULT '06:00:00',
  advance_alert_minutes INTEGER NOT NULL DEFAULT 15,
  notify_transition BOOLEAN NOT NULL DEFAULT TRUE,
  notify_arasu BOOLEAN NOT NULL DEFAULT TRUE,
  notify_favourable_overlap BOOLEAN NOT NULL DEFAULT TRUE,
  notify_padupakshi BOOLEAN NOT NULL DEFAULT TRUE,
  quiet_hours_start TIME,
  quiet_hours_end TIME,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pp_notification_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  subscription_id UUID REFERENCES pp_notification_subscriptions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  scheduled_for TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'sent' | 'failed' | 'skipped'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pp_notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id UUID REFERENCES pp_notification_queue(id) ON DELETE SET NULL,
  status TEXT NOT NULL,
  provider_response JSONB,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Admin Audit Logs
CREATE TABLE IF NOT EXISTS pp_admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  previous_value JSONB,
  new_value JSONB,
  reason TEXT,
  admin_identity TEXT NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security (RLS)
ALTER TABLE pp_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pp_daily_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pp_time_intervals ENABLE ROW LEVEL SECURITY;
ALTER TABLE pp_hora_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE pp_favourable_windows ENABLE ROW LEVEL SECURITY;

-- Public read access for calculated schedules & locations
CREATE POLICY "Public read pp_locations" ON pp_locations FOR SELECT USING (TRUE);
CREATE POLICY "Public read pp_daily_calculations" ON pp_daily_calculations FOR SELECT USING (TRUE);
CREATE POLICY "Public read pp_time_intervals" ON pp_time_intervals FOR SELECT USING (TRUE);
CREATE POLICY "Public read pp_hora_slots" ON pp_hora_slots FOR SELECT USING (TRUE);
CREATE POLICY "Public read pp_favourable_windows" ON pp_favourable_windows FOR SELECT USING (TRUE);
