-- User Personal Pakshi Preferences (Nakshatra & Akshara Pakshi)
CREATE TABLE IF NOT EXISTS pp_user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT UNIQUE NOT NULL,
  selection_method TEXT NOT NULL DEFAULT 'nakshatra' CHECK (selection_method IN ('nakshatra', 'akshara')),
  nakshatra_id TEXT NOT NULL DEFAULT 'ashwini',
  akshara_name TEXT NOT NULL DEFAULT '',
  akshara_letter TEXT NOT NULL DEFAULT 'அ',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE pp_user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read pp_user_preferences" ON pp_user_preferences FOR SELECT USING (TRUE);
CREATE POLICY "Public upsert pp_user_preferences" ON pp_user_preferences FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Public update pp_user_preferences" ON pp_user_preferences FOR UPDATE USING (TRUE);
