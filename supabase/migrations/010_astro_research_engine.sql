-- ASTRO RESEARCH ENGINE – Complete Schema & Admin-Only RLS
-- Reuses existing admin authorization: (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'

CREATE TABLE IF NOT EXISTS public.astro_research_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_code TEXT UNIQUE NOT NULL,
  subject_label TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  birth_time TIME NOT NULL,
  birth_place TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  d1_validation_status TEXT NOT NULL DEFAULT 'unverified' CHECK (d1_validation_status IN ('verified', 'mismatch', 'unverified')),
  d3_validation_status TEXT NOT NULL DEFAULT 'unverified' CHECK (d3_validation_status IN ('verified', 'mismatch', 'unverified')),
  validation_notes TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.astro_house_research (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.astro_research_cases(id) ON DELETE CASCADE,
  house_number SMALLINT NOT NULL CHECK (house_number >= 1 AND house_number <= 12),
  house_significance TEXT NOT NULL DEFAULT '',
  d1_analysis TEXT NOT NULL DEFAULT '',
  divisional_analysis TEXT NOT NULL DEFAULT '',
  house_lord_position TEXT NOT NULL DEFAULT '',
  planetary_placements TEXT NOT NULL DEFAULT '',
  planetary_conjunctions TEXT NOT NULL DEFAULT '',
  planetary_aspects TEXT NOT NULL DEFAULT '',
  research_conclusion TEXT NOT NULL DEFAULT '',
  confidence_level TEXT NOT NULL DEFAULT 'unverified' CHECK (confidence_level IN ('high', 'moderate', 'low', 'unverified')),
  research_status TEXT NOT NULL DEFAULT 'pending' CHECK (research_status IN ('pending', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (case_id, house_number)
);

CREATE TABLE IF NOT EXISTS public.astro_chart_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.astro_research_cases(id) ON DELETE CASCADE,
  house_number SMALLINT NOT NULL CHECK (house_number >= 1 AND house_number <= 12),
  chart_type TEXT NOT NULL CHECK (chart_type IN ('D1', 'D3', 'D9')),
  source_kind TEXT NOT NULL CHECK (source_kind IN ('calculated', 'supplied_unverified')),
  rasi_name TEXT NOT NULL,
  planets TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.astro_traditional_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  house_number SMALLINT NOT NULL CHECK (house_number >= 1 AND house_number <= 12),
  rule_title TEXT NOT NULL,
  rule_text TEXT NOT NULL,
  source_reference TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.astro_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  house_research_id UUID NOT NULL REFERENCES public.astro_house_research(id) ON DELETE CASCADE,
  rule_id UUID REFERENCES public.astro_traditional_rules(id) ON DELETE SET NULL,
  prediction_topic TEXT NOT NULL,
  original_prediction TEXT NOT NULL,
  supporting_indicators TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.astro_actual_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.astro_research_cases(id) ON DELETE CASCADE,
  house_number SMALLINT NOT NULL CHECK (house_number >= 1 AND house_number <= 12),
  observation_key TEXT NOT NULL,
  observation_value TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.astro_prediction_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id UUID NOT NULL REFERENCES public.astro_predictions(id) ON DELETE CASCADE,
  observation_id UUID REFERENCES public.astro_actual_observations(id) ON DELETE SET NULL,
  comparison_status TEXT NOT NULL CHECK (comparison_status IN ('Correct', 'Incorrect', 'Partially Aligned', 'Unverified', 'Pending')),
  explanation TEXT NOT NULL DEFAULT '',
  research_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.astro_research_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.astro_research_cases(id) ON DELETE CASCADE,
  house_number SMALLINT CHECK (house_number >= 1 AND house_number <= 12),
  action_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_astro_house_research_case ON public.astro_house_research(case_id, house_number);
CREATE INDEX IF NOT EXISTS idx_astro_chart_indicators_case ON public.astro_chart_indicators(case_id, chart_type);
CREATE INDEX IF NOT EXISTS idx_astro_predictions_house ON public.astro_predictions(house_research_id);
CREATE INDEX IF NOT EXISTS idx_astro_observations_case ON public.astro_actual_observations(case_id, house_number);
CREATE INDEX IF NOT EXISTS idx_astro_comparisons_pred ON public.astro_prediction_comparisons(prediction_id);
CREATE INDEX IF NOT EXISTS idx_astro_history_case ON public.astro_research_history(case_id, created_at DESC);

-- Enable RLS on all astro_* tables
ALTER TABLE public.astro_research_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_house_research ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_chart_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_traditional_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_actual_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_prediction_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.astro_research_history ENABLE ROW LEVEL SECURITY;

-- Admin-only policies using existing app_metadata.role = 'admin'
CREATE POLICY "Admin all astro_research_cases" ON public.astro_research_cases FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_house_research" ON public.astro_house_research FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_chart_indicators" ON public.astro_chart_indicators FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_traditional_rules" ON public.astro_traditional_rules FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_predictions" ON public.astro_predictions FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_actual_observations" ON public.astro_actual_observations FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_prediction_comparisons" ON public.astro_prediction_comparisons FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admin all astro_research_history" ON public.astro_research_history FOR ALL
  TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
