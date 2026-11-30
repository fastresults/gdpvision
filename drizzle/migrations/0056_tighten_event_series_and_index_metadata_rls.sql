-- 1. event_series: only expose series publicly when they have at least one published, non-archived edition.
DROP POLICY IF EXISTS "Series are public" ON public.event_series;
CREATE POLICY "Series are public" ON public.event_series
  FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.series_id = event_series.id
      AND e.status = 'published'
      AND e.archived = false
  ));

-- 2. index_specs, index_pillars, index_indicators: require a signed-in user instead of unrestricted public reads.
REVOKE SELECT ON public.index_specs, public.index_pillars, public.index_indicators FROM anon;

DROP POLICY IF EXISTS "index specs readable" ON public.index_specs;
CREATE POLICY "index specs readable" ON public.index_specs
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "index pillars readable" ON public.index_pillars;
CREATE POLICY "index pillars readable" ON public.index_pillars
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "index indicators readable" ON public.index_indicators;
CREATE POLICY "index indicators readable" ON public.index_indicators
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IS NOT NULL);