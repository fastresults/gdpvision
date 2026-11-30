CREATE TABLE IF NOT EXISTS public.card_tours (
  card_key TEXT PRIMARY KEY,
  script JSONB NOT NULL DEFAULT '{}'::jsonb,
  chapters JSONB NOT NULL DEFAULT '[]'::jsonb,
  video_url TEXT,
  poster_url TEXT,
  duration_sec NUMERIC,
  production_status TEXT NOT NULL DEFAULT 'idle'
    CHECK (production_status IN ('idle', 'queued', 'producing', 'ready', 'failed')),
  production_error TEXT,
  queued_at TIMESTAMPTZ,
  enabled BOOLEAN NOT NULL DEFAULT false,
  publish_when_ready BOOLEAN NOT NULL DEFAULT true,
  demo_data_used BOOLEAN NOT NULL DEFAULT false,
  demo_data_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.card_tours TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_tours TO authenticated;
GRANT ALL ON public.card_tours TO service_role;

ALTER TABLE public.card_tours ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view enabled tours"
  ON public.card_tours FOR SELECT TO anon
  USING (enabled = true);

CREATE POLICY "Authenticated and admins can view tours"
  ON public.card_tours FOR SELECT TO authenticated
  USING (enabled = true OR (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can insert tours"
  ON public.card_tours FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update tours"
  ON public.card_tours FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete tours"
  ON public.card_tours FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE IF NOT EXISTS public.demo_seed_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_table TEXT NOT NULL,
  row_id TEXT NOT NULL,
  card_key TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS demo_seed_rows_card_key_idx ON public.demo_seed_rows (card_key);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.demo_seed_rows TO authenticated;
GRANT ALL ON public.demo_seed_rows TO service_role;

ALTER TABLE public.demo_seed_rows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can select demo seed rows"
  ON public.demo_seed_rows FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can insert demo seed rows"
  ON public.demo_seed_rows FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update demo seed rows"
  ON public.demo_seed_rows FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete demo seed rows"
  ON public.demo_seed_rows FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));