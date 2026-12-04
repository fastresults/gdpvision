CREATE TABLE public.minister_aliases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  alias text NOT NULL CHECK (char_length(alias) BETWEEN 1 AND 120),
  kind text NOT NULL DEFAULT 'name' CHECK (kind IN ('name', 'title', 'handle', 'nickname')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ministry_id, alias)
);

CREATE INDEX minister_aliases_country_ministry_idx
  ON public.minister_aliases (country_code, ministry_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.minister_aliases TO authenticated;
GRANT ALL ON public.minister_aliases TO service_role;

ALTER TABLE public.minister_aliases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read aliases"
  ON public.minister_aliases FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins create aliases"
  ON public.minister_aliases FOR INSERT TO authenticated
  WITH CHECK (
    public.has_ministry_access((select auth.uid()), country_code, ministry_id)
    AND created_by = (select auth.uid())
  );

CREATE POLICY "Ministry users and admins update aliases"
  ON public.minister_aliases FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins delete aliases"
  ON public.minister_aliases FOR DELETE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.reputation_mentions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  channel text NOT NULL CHECK (channel IN ('press', 'x', 'facebook', 'instagram', 'linkedin', 'youtube', 'tiktok', 'other')),
  url text NOT NULL,
  normalized_url text NOT NULL,
  author_handle text,
  title text NOT NULL,
  excerpt text,
  published_at timestamptz NOT NULL DEFAULT now(),
  reach integer NOT NULL DEFAULT 0 CHECK (reach >= 0),
  source_tier text NOT NULL DEFAULT 'S3' CHECK (source_tier IN ('S1', 'S2', 'S3', 'S4', 'S5')),
  sentiment text NOT NULL DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  sentiment_score numeric(4,2) NOT NULL DEFAULT 0 CHECK (sentiment_score BETWEEN -1 AND 1),
  priority text NOT NULL DEFAULT 'P3' CHECK (priority IN ('P1', 'P2', 'P3', 'P4')),
  risk_level text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'crisis')),
  recommended_action text NOT NULL DEFAULT 'monitor' CHECK (recommended_action IN ('respond', 'correct', 'amplify', 'brief', 'monitor', 'ignore')),
  action_reason text,
  topic text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'triaged', 'replied', 'dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ministry_id, normalized_url)
);

CREATE INDEX reputation_mentions_ministry_published_idx
  ON public.reputation_mentions (ministry_id, published_at DESC);
CREATE INDEX reputation_mentions_country_ministry_idx
  ON public.reputation_mentions (country_code, ministry_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.reputation_mentions TO authenticated;
GRANT ALL ON public.reputation_mentions TO service_role;

ALTER TABLE public.reputation_mentions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read mentions"
  ON public.reputation_mentions FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins create mentions"
  ON public.reputation_mentions FOR INSERT TO authenticated
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins update mentions"
  ON public.reputation_mentions FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins delete mentions"
  ON public.reputation_mentions FOR DELETE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.reputation_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  mention_id uuid NOT NULL REFERENCES public.reputation_mentions(id) ON DELETE CASCADE,
  draft_text text NOT NULL CHECK (char_length(draft_text) BETWEEN 1 AND 4000),
  mode text NOT NULL DEFAULT 'approve' CHECK (mode IN ('suggest', 'approve', 'auto_send')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'sent', 'rejected')),
  created_by uuid NOT NULL,
  approved_by uuid,
  approved_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reputation_replies_mention_idx
  ON public.reputation_replies (mention_id, created_at DESC);
CREATE INDEX reputation_replies_country_ministry_idx
  ON public.reputation_replies (country_code, ministry_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.reputation_replies TO authenticated;
GRANT ALL ON public.reputation_replies TO service_role;

ALTER TABLE public.reputation_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read replies"
  ON public.reputation_replies FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins create replies"
  ON public.reputation_replies FOR INSERT TO authenticated
  WITH CHECK (
    public.has_ministry_access((select auth.uid()), country_code, ministry_id)
    AND created_by = (select auth.uid())
  );

CREATE POLICY "Ministry users and admins update replies"
  ON public.reputation_replies FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins delete replies"
  ON public.reputation_replies FOR DELETE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE public.reputation_channel_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('press', 'x', 'facebook', 'instagram', 'linkedin', 'youtube', 'tiktok', 'other')),
  reply_mode text NOT NULL DEFAULT 'approve' CHECK (reply_mode IN ('suggest', 'approve', 'auto_send')),
  auto_send_categories text[] NOT NULL DEFAULT ARRAY['thanks', 'event_info', 'service_link'],
  updated_by uuid NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ministry_id, channel)
);

CREATE INDEX reputation_channel_settings_country_ministry_idx
  ON public.reputation_channel_settings (country_code, ministry_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.reputation_channel_settings TO authenticated;
GRANT ALL ON public.reputation_channel_settings TO service_role;

ALTER TABLE public.reputation_channel_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read channel settings"
  ON public.reputation_channel_settings FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins create channel settings"
  ON public.reputation_channel_settings FOR INSERT TO authenticated
  WITH CHECK (
    public.has_ministry_access((select auth.uid()), country_code, ministry_id)
    AND updated_by = (select auth.uid())
  );

CREATE POLICY "Ministry users and admins update channel settings"
  ON public.reputation_channel_settings FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins delete channel settings"
  ON public.reputation_channel_settings FOR DELETE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));