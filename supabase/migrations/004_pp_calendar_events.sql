-- Calendar Events & Custom Remembrance Days (pp_ prefix)
CREATE TABLE IF NOT EXISTS pp_calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date DATE NOT NULL,
  title_ta TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ta TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  category TEXT NOT NULL CHECK (
    category IN (
      'tamil_national',
      'hindu',
      'muslim',
      'christian',
      'remembrance',
      'lunar',
      'other'
    )
  ),
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  source_name TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pp_calendar_events_date ON pp_calendar_events (event_date);

ALTER TABLE pp_calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active pp_calendar_events"
  ON pp_calendar_events FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Authenticated manage pp_calendar_events"
  ON pp_calendar_events FOR ALL
  USING (auth.role() = 'authenticated');
