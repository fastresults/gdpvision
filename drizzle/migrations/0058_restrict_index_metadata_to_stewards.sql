DROP POLICY IF EXISTS "index indicators readable" ON public.index_indicators;
CREATE POLICY "index indicators stewards read"
  ON public.index_indicators
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_indices_steward()));

DROP POLICY IF EXISTS "index pillars readable" ON public.index_pillars;
CREATE POLICY "index pillars stewards read"
  ON public.index_pillars
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_indices_steward()));

DROP POLICY IF EXISTS "index specs readable" ON public.index_specs;
CREATE POLICY "index specs stewards read"
  ON public.index_specs
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_indices_steward()));