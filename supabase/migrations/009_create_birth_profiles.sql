-- KAALA CHAKRAM: Dedicated Saved Birth Profiles table
-- Isolated from pp_* tables and existing auth configuration.

CREATE TABLE IF NOT EXISTS public.birth_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  birth_time TIME NOT NULL,
  country TEXT NOT NULL DEFAULT 'India',
  state TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  village TEXT NOT NULL DEFAULT '',
  birth_place TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  phone TEXT NOT NULL DEFAULT '',
  personal_bird_code TEXT CHECK (
    personal_bird_code IS NULL
    OR personal_bird_code IN ('vallooru', 'aanthai', 'kagam', 'kozhi', 'mayil')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes scoped for user isolation and fast search
CREATE INDEX IF NOT EXISTS idx_birth_profiles_user_id
  ON public.birth_profiles(user_id);

CREATE INDEX IF NOT EXISTS idx_birth_profiles_user_name
  ON public.birth_profiles(user_id, full_name);

CREATE INDEX IF NOT EXISTS idx_birth_profiles_user_dob
  ON public.birth_profiles(user_id, date_of_birth);

CREATE INDEX IF NOT EXISTS idx_birth_profiles_user_phone
  ON public.birth_profiles(user_id, phone);

-- Enable Row Level Security
ALTER TABLE public.birth_profiles ENABLE ROW LEVEL SECURITY;

-- Strict user-scoped RLS policies
CREATE POLICY "birth_profiles_select_own"
  ON public.birth_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "birth_profiles_insert_own"
  ON public.birth_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "birth_profiles_update_own"
  ON public.birth_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "birth_profiles_delete_own"
  ON public.birth_profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Automatically update updated_at on modification
CREATE OR REPLACE FUNCTION public.set_birth_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_birth_profiles_updated_at ON public.birth_profiles;
CREATE TRIGGER trg_birth_profiles_updated_at
  BEFORE UPDATE ON public.birth_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_birth_profiles_updated_at();
