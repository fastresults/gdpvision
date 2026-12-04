ALTER TABLE public.minister_plans
  ADD COLUMN IF NOT EXISTS kpi_id TEXT NULL;

CREATE INDEX IF NOT EXISTS minister_plans_scope_kpi_version_idx
  ON public.minister_plans (country_code, ministry_id, kpi_id, version DESC);