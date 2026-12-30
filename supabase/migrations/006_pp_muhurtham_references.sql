-- Dedicated Muhurtham Reference Table for Panchangam Comparison (pp_ prefix)
CREATE TABLE IF NOT EXISTS pp_muhurtham_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date DATE UNIQUE NOT NULL,
  tamil_date TEXT,
  weekday TEXT,
  tithi INTEGER NOT NULL,
  nakshatra INTEGER NOT NULL,
  yoga INTEGER NOT NULL,
  karana TEXT NOT NULL,
  is_muhurtham BOOLEAN NOT NULL DEFAULT TRUE,
  source_name TEXT NOT NULL,
  notes TEXT DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE pp_muhurtham_references ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated manage pp_muhurtham_references"
  ON pp_muhurtham_references FOR ALL
  USING (auth.role() = 'authenticated');
