-- Backward-compatible verification & provenance fields for pp_calendar_events
ALTER TABLE pp_calendar_events
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  ADD COLUMN IF NOT EXISTS calculated_year INTEGER,
  ADD COLUMN IF NOT EXISTS calculation_method TEXT,
  ADD COLUMN IF NOT EXISTS location_name TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_pp_calendar_events_date_category
  ON pp_calendar_events (event_date, category);
