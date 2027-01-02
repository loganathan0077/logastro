-- KAALA CHAKRAM: Birth Profiles (Jathagam)
CREATE TABLE IF NOT EXISTS pp_birth_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  birth_hour SMALLINT NOT NULL CHECK (birth_hour >= 1 AND birth_hour <= 12),
  birth_minute SMALLINT NOT NULL CHECK (birth_minute >= 0 AND birth_minute <= 59),
  birth_period TEXT NOT NULL CHECK (birth_period IN ('AM', 'PM')),
  country TEXT NOT NULL DEFAULT 'India',
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  nearby_birth_place TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  manual_personal_pakshi TEXT CHECK (manual_personal_pakshi IN ('valluru', 'aanthai', 'kagam', 'kozhi', 'mayil')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pp_birth_profiles_user_id ON pp_birth_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_pp_birth_profiles_full_name ON pp_birth_profiles(full_name);
CREATE INDEX IF NOT EXISTS idx_pp_birth_profiles_dob ON pp_birth_profiles(date_of_birth);
CREATE INDEX IF NOT EXISTS idx_pp_birth_profiles_phone ON pp_birth_profiles(phone_number);

ALTER TABLE pp_birth_profiles ENABLE ROW LEVEL SECURITY;

-- Strict user-scoped RLS policies (no public access to personal birth/phone data)
CREATE POLICY "Users can view own birth profiles"
  ON pp_birth_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own birth profiles"
  ON pp_birth_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own birth profiles"
  ON pp_birth_profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own birth profiles"
  ON pp_birth_profiles FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_pp_birth_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_pp_birth_profiles_updated_at ON pp_birth_profiles;
CREATE TRIGGER trg_pp_birth_profiles_updated_at
  BEFORE UPDATE ON pp_birth_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_pp_birth_profiles_updated_at();
