-- Atomic replacement of pp_favourable_windows for a given daily_calc_id
CREATE OR REPLACE FUNCTION pp_replace_favourable_windows(
  p_daily_calc_id UUID,
  p_windows JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM pp_favourable_windows
  WHERE daily_calc_id = p_daily_calc_id;

  IF p_windows IS NOT NULL AND jsonb_array_length(p_windows) > 0 THEN
    INSERT INTO pp_favourable_windows (
      daily_calc_id,
      start_at,
      end_at,
      duration_minutes,
      activity_code,
      planet_code,
      is_adhikara_pakshi
    )
    SELECT
      p_daily_calc_id,
      (w->>'start_at')::TIMESTAMPTZ,
      (w->>'end_at')::TIMESTAMPTZ,
      (w->>'duration_minutes')::INTEGER,
      w->>'activity_code',
      w->>'planet_code',
      COALESCE((w->>'is_adhikara_pakshi')::BOOLEAN, FALSE)
    FROM jsonb_array_elements(p_windows) AS w;
  END IF;
END;
$$;
