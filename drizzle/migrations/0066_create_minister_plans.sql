ALTER TABLE public.ministry_assets
  ADD COLUMN IF NOT EXISTS extracted_text text;

CREATE TABLE IF NOT EXISTS public.minister_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  ministry_slug text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'approved', 'archived')),
  governing_message text NOT NULL DEFAULT '',
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  generation_status text NOT NULL DEFAULT 'idle' CHECK (generation_status IN ('idle', 'running', 'completed', 'failed')),
  generation_step text,
  created_by uuid NOT NULL,
  submitted_by uuid,
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS minister_plans_scope_version_idx
  ON public.minister_plans (country_code, ministry_id, version DESC);

CREATE INDEX IF NOT EXISTS minister_plans_created_by_idx
  ON public.minister_plans (created_by);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.minister_plans TO authenticated;
GRANT ALL ON public.minister_plans TO service_role;

ALTER TABLE public.minister_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry members read minister plans"
  ON public.minister_plans
  FOR SELECT
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members insert minister plans"
  ON public.minister_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (
    created_by = (select auth.uid())
    AND public.has_ministry_access((select auth.uid()), country_code, ministry_id)
  );

CREATE POLICY "Ministry members update minister plans"
  ON public.minister_plans
  FOR UPDATE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members delete minister plans"
  ON public.minister_plans
  FOR DELETE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE IF NOT EXISTS public.minister_plan_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.minister_plans(id) ON DELETE CASCADE,
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  kpi_id text NOT NULL,
  kpi_label text NOT NULL,
  kpi_unit text,
  sort_order integer NOT NULL DEFAULT 0,
  current_value numeric,
  target_value numeric,
  proposed_target numeric,
  direction text NOT NULL DEFAULT 'up',
  confidence text NOT NULL DEFAULT 'medium' CHECK (confidence IN ('high', 'medium', 'low')),
  illustration_key text NOT NULL DEFAULT 'cover',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  minister_intention text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, kpi_id)
);

CREATE INDEX IF NOT EXISTS minister_plan_sections_plan_order_idx
  ON public.minister_plan_sections (plan_id, sort_order ASC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.minister_plan_sections TO authenticated;
GRANT ALL ON public.minister_plan_sections TO service_role;

ALTER TABLE public.minister_plan_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry members read minister plan sections"
  ON public.minister_plan_sections
  FOR SELECT
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members insert minister plan sections"
  ON public.minister_plan_sections
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members update minister plan sections"
  ON public.minister_plan_sections
  FOR UPDATE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members delete minister plan sections"
  ON public.minister_plan_sections
  FOR DELETE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));