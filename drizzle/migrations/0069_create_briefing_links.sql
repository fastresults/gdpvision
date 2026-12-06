CREATE TABLE public.briefing_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  client_label text NOT NULL,
  created_by uuid NOT NULL,
  created_by_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '72 hours'),
  revoked_at timestamptz,
  open_count integer NOT NULL DEFAULT 0,
  last_opened_at timestamptz
);

CREATE INDEX briefing_links_created_at_idx ON public.briefing_links (created_at DESC);
CREATE INDEX briefing_links_expires_at_idx ON public.briefing_links (expires_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.briefing_links TO authenticated;
GRANT ALL ON public.briefing_links TO service_role;

ALTER TABLE public.briefing_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage briefing links"
  ON public.briefing_links
  FOR ALL
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));