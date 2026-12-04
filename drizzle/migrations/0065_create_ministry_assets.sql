CREATE TABLE IF NOT EXISTS public.ministry_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  ministry_slug text NOT NULL,
  folder text NOT NULL DEFAULT 'other',
  title text NOT NULL,
  file_name text NOT NULL,
  storage_path text NOT NULL,
  thumbnail_path text,
  mime_type text NOT NULL DEFAULT 'application/octet-stream',
  kind text NOT NULL DEFAULT 'other',
  size_bytes bigint NOT NULL DEFAULT 0,
  sha256 text NOT NULL,
  sensitivity text NOT NULL DEFAULT 'internal',
  tags text[] NOT NULL DEFAULT '{}'::text[],
  starred boolean NOT NULL DEFAULT false,
  version integer NOT NULL DEFAULT 1,
  parent_asset_id uuid REFERENCES public.ministry_assets(id) ON DELETE SET NULL,
  uploaded_by uuid NOT NULL,
  uploaded_by_name text,
  brain_status text NOT NULL DEFAULT 'not_sent',
  brain_source_id uuid,
  chamber_refs text[] NOT NULL DEFAULT '{}'::text[],
  notes text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ministry_assets_scope_created_idx
  ON public.ministry_assets (country_code, ministry_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ministry_assets_uploaded_by_idx
  ON public.ministry_assets (uploaded_by);

CREATE INDEX IF NOT EXISTS ministry_assets_parent_idx
  ON public.ministry_assets (parent_asset_id);

CREATE UNIQUE INDEX IF NOT EXISTS ministry_assets_active_sha256_uniq
  ON public.ministry_assets (country_code, ministry_id, sha256)
  WHERE archived_at IS NULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ministry_assets TO authenticated;
GRANT ALL ON public.ministry_assets TO service_role;

ALTER TABLE public.ministry_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry members read ministry assets"
  ON public.ministry_assets
  FOR SELECT
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members insert ministry assets"
  ON public.ministry_assets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by = (select auth.uid())
    AND public.has_ministry_access((select auth.uid()), country_code, ministry_id)
  );

CREATE POLICY "Ministry members update ministry assets"
  ON public.ministry_assets
  FOR UPDATE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members delete ministry assets"
  ON public.ministry_assets
  FOR DELETE
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE TABLE IF NOT EXISTS public.ministry_asset_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id uuid NOT NULL REFERENCES public.ministry_assets(id) ON DELETE CASCADE,
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL,
  event_type text NOT NULL,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ministry_asset_events_asset_idx
  ON public.ministry_asset_events (asset_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ministry_asset_events_scope_idx
  ON public.ministry_asset_events (country_code, ministry_id, created_at DESC);

GRANT SELECT, INSERT ON public.ministry_asset_events TO authenticated;
GRANT ALL ON public.ministry_asset_events TO service_role;

ALTER TABLE public.ministry_asset_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry members read asset events"
  ON public.ministry_asset_events
  FOR SELECT
  TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry members insert asset events"
  ON public.ministry_asset_events
  FOR INSERT
  TO authenticated
  WITH CHECK (
    actor_id = (select auth.uid())
    AND public.has_ministry_access((select auth.uid()), country_code, ministry_id)
  );

CREATE OR REPLACE FUNCTION public.has_ministry_slug_access(
  _user_id uuid,
  _country_code text,
  _ministry_slug text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.ministries m
    WHERE m.country_code = _country_code
      AND m.slug = _ministry_slug
      AND public.has_ministry_access(_user_id, m.country_code, m.id)
  );
$$;

REVOKE EXECUTE ON FUNCTION public.has_ministry_slug_access(uuid, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_ministry_slug_access(uuid, text, text) TO authenticated, service_role;

CREATE POLICY "Ministry members read ministry-assets files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'ministry-assets'
    AND public.has_ministry_slug_access(
      (select auth.uid()),
      (storage.foldername(name))[1],
      (storage.foldername(name))[2]
    )
  );

CREATE POLICY "Ministry members upload ministry-assets files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'ministry-assets'
    AND public.has_ministry_slug_access(
      (select auth.uid()),
      (storage.foldername(name))[1],
      (storage.foldername(name))[2]
    )
  );

CREATE POLICY "Ministry members update ministry-assets files"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'ministry-assets'
    AND public.has_ministry_slug_access(
      (select auth.uid()),
      (storage.foldername(name))[1],
      (storage.foldername(name))[2]
    )
  )
  WITH CHECK (
    bucket_id = 'ministry-assets'
    AND public.has_ministry_slug_access(
      (select auth.uid()),
      (storage.foldername(name))[1],
      (storage.foldername(name))[2]
    )
  );

CREATE POLICY "Ministry members delete ministry-assets files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'ministry-assets'
    AND public.has_ministry_slug_access(
      (select auth.uid()),
      (storage.foldername(name))[1],
      (storage.foldername(name))[2]
    )
  );
