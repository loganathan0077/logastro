-- Restrict pp_muhurtham_references management to authorized administrators via JWT app_metadata.role = 'admin'
DROP POLICY IF EXISTS "Authenticated manage pp_muhurtham_references" ON pp_muhurtham_references;

CREATE POLICY "Admin manage pp_muhurtham_references"
  ON pp_muhurtham_references FOR ALL
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
