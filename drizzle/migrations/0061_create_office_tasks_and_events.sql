CREATE TABLE IF NOT EXISTS public.office_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  chamber text NOT NULL,
  kind text NOT NULL,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'proposed',
  request_text text NOT NULL,
  plan_summary text,
  result_summary text,
  result_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  output_ref text,
  requires_approval boolean NOT NULL DEFAULT false,
  approved_by uuid,
  approved_at timestamptz,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS office_tasks_ministry_created_idx
  ON public.office_tasks (ministry_id, created_at DESC);

CREATE INDEX IF NOT EXISTS office_tasks_country_ministry_status_idx
  ON public.office_tasks (country_code, ministry_id, status);

CREATE INDEX IF NOT EXISTS office_tasks_created_by_idx
  ON public.office_tasks (created_by, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.office_tasks TO authenticated;
GRANT ALL ON public.office_tasks TO service_role;

ALTER TABLE public.office_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read office tasks"
  ON public.office_tasks
  FOR SELECT
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins create office tasks"
  ON public.office_tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_ministry_access((select auth.uid()), country_code, ministry_id)
    AND created_by = (select auth.uid())
  );

CREATE POLICY "Ministry users and admins update office tasks"
  ON public.office_tasks
  FOR UPDATE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins delete office tasks"
  ON public.office_tasks
  FOR DELETE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE IF NOT EXISTS public.office_task_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.office_tasks(id) ON DELETE CASCADE,
  country_code text NOT NULL,
  ministry_id uuid NOT NULL,
  event_type text NOT NULL,
  actor_id uuid,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS office_task_events_task_created_idx
  ON public.office_task_events (task_id, created_at ASC);

CREATE INDEX IF NOT EXISTS office_task_events_ministry_idx
  ON public.office_task_events (country_code, ministry_id);

GRANT SELECT, INSERT ON public.office_task_events TO authenticated;
GRANT ALL ON public.office_task_events TO service_role;

ALTER TABLE public.office_task_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read office task events"
  ON public.office_task_events
  FOR SELECT
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins insert office task events"
  ON public.office_task_events
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));