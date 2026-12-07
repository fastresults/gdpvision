CREATE TABLE public.office_directives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  user_role text NOT NULL DEFAULT 'user',
  input_mode text NOT NULL DEFAULT 'keyboard' CHECK (input_mode IN ('keyboard','voice')),
  directive_text text NOT NULL CHECK (char_length(directive_text) BETWEEN 1 AND 8000),
  transcript text,
  audio_path text,
  status text NOT NULL DEFAULT 'planning' CHECK (status IN ('planning','needs_clarification','awaiting_confirmation','running','complete','complete_with_failures','cancelled','plan_failed')),
  clarifying_question text,
  clarification_answer text,
  error_message text,
  summary text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX office_directives_ministry_idx ON public.office_directives (country_code, ministry_id, created_at DESC);
CREATE INDEX office_directives_ministry_id_idx ON public.office_directives (ministry_id);
GRANT SELECT, INSERT, UPDATE ON public.office_directives TO authenticated;
GRANT ALL ON public.office_directives TO service_role;
ALTER TABLE public.office_directives ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ministry users read directives" ON public.office_directives FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users create own directives" ON public.office_directives FOR INSERT TO authenticated
  WITH CHECK (created_by = (select auth.uid()) AND public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users update directives" ON public.office_directives FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.office_directive_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  directive_id uuid NOT NULL REFERENCES public.office_directives(id) ON DELETE CASCADE,
  country_code text NOT NULL,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','superseded','cancelled')),
  planner_model text,
  context_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (directive_id, version)
);
CREATE INDEX office_directive_plans_ministry_id_idx ON public.office_directive_plans (ministry_id);
GRANT SELECT, INSERT, UPDATE ON public.office_directive_plans TO authenticated;
GRANT ALL ON public.office_directive_plans TO service_role;
ALTER TABLE public.office_directive_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ministry users read directive plans" ON public.office_directive_plans FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users create directive plans" ON public.office_directive_plans FOR INSERT TO authenticated
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users update directive plans" ON public.office_directive_plans FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.office_directive_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.office_directive_plans(id) ON DELETE CASCADE,
  directive_id uuid NOT NULL REFERENCES public.office_directives(id) ON DELETE CASCADE,
  country_code text NOT NULL,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  task_key text NOT NULL,
  position integer NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  tool text NOT NULL,
  stage text NOT NULL CHECK (stage IN ('retrieval','analysis','synthesis','communication','filing')),
  inputs jsonb NOT NULL DEFAULT '{}'::jsonb,
  depends_on text[] NOT NULL DEFAULT '{}',
  expected_output text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','complete','failed','blocked','cancelled')),
  attempts integer NOT NULL DEFAULT 0,
  failure_reason text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, task_key)
);
CREATE INDEX office_directive_tasks_plan_idx ON public.office_directive_tasks (plan_id, position);
CREATE INDEX office_directive_tasks_directive_idx ON public.office_directive_tasks (directive_id);
CREATE INDEX office_directive_tasks_ministry_id_idx ON public.office_directive_tasks (ministry_id);
CREATE INDEX office_directive_tasks_status_idx ON public.office_directive_tasks (status) WHERE status IN ('queued','running');
GRANT SELECT, INSERT, UPDATE, DELETE ON public.office_directive_tasks TO authenticated;
GRANT ALL ON public.office_directive_tasks TO service_role;
ALTER TABLE public.office_directive_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ministry users read directive tasks" ON public.office_directive_tasks FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users create directive tasks" ON public.office_directive_tasks FOR INSERT TO authenticated
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users update directive tasks" ON public.office_directive_tasks FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users delete directive tasks" ON public.office_directive_tasks FOR DELETE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.office_directive_outputs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL UNIQUE REFERENCES public.office_directive_tasks(id) ON DELETE CASCADE,
  directive_id uuid NOT NULL REFERENCES public.office_directives(id) ON DELETE CASCADE,
  country_code text NOT NULL,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  title text NOT NULL,
  output_type text NOT NULL,
  content_markdown text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_data jsonb NOT NULL DEFAULT '[]'::jsonb,
  asset_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX office_directive_outputs_directive_idx ON public.office_directive_outputs (directive_id);
CREATE INDEX office_directive_outputs_ministry_id_idx ON public.office_directive_outputs (ministry_id);
GRANT SELECT ON public.office_directive_outputs TO authenticated;
GRANT ALL ON public.office_directive_outputs TO service_role;
ALTER TABLE public.office_directive_outputs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ministry users read directive outputs" ON public.office_directive_outputs FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.office_directive_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  directive_id uuid NOT NULL REFERENCES public.office_directives(id) ON DELETE CASCADE,
  task_id uuid REFERENCES public.office_directive_tasks(id) ON DELETE SET NULL,
  country_code text NOT NULL,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  actor_id uuid,
  event_type text NOT NULL,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX office_directive_events_directive_idx ON public.office_directive_events (directive_id, created_at);
CREATE INDEX office_directive_events_task_idx ON public.office_directive_events (task_id);
CREATE INDEX office_directive_events_ministry_id_idx ON public.office_directive_events (ministry_id);
GRANT SELECT, INSERT ON public.office_directive_events TO authenticated;
GRANT ALL ON public.office_directive_events TO service_role;
ALTER TABLE public.office_directive_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ministry users read directive events" ON public.office_directive_events FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));
CREATE POLICY "Ministry users add own directive events" ON public.office_directive_events FOR INSERT TO authenticated
  WITH CHECK (actor_id = (select auth.uid()) AND public.has_ministry_access((select auth.uid()), country_code, ministry_id));