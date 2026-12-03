CREATE TABLE IF NOT EXISTS public.ministry_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  title_override text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, country_code, ministry_id)
);

CREATE INDEX IF NOT EXISTS ministry_assignments_user_country_idx
  ON public.ministry_assignments (user_id, country_code);

CREATE INDEX IF NOT EXISTS ministry_assignments_ministry_idx
  ON public.ministry_assignments (ministry_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ministry_assignments TO authenticated;
GRANT ALL ON public.ministry_assignments TO service_role;

ALTER TABLE public.ministry_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own ministry assignments and admins read all"
  ON public.ministry_assignments
  FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Admins insert ministry assignments"
  ON public.ministry_assignments
  FOR INSERT
  TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins update ministry assignments"
  ON public.ministry_assignments
  FOR UPDATE
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins delete ministry assignments"
  ON public.ministry_assignments
  FOR DELETE
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE OR REPLACE FUNCTION public.has_ministry_access(
  _user_id uuid,
  _country_code text,
  _ministry_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    public.has_role(_user_id, 'admin'::public.app_role)
    OR EXISTS (
      SELECT 1 FROM public.ministry_assignments
      WHERE user_id = _user_id
        AND country_code = _country_code
        AND ministry_id = _ministry_id
    )
    OR (
      public.has_country_access(_user_id, _country_code)
      AND NOT EXISTS (
        SELECT 1 FROM public.ministry_assignments
        WHERE user_id = _user_id
          AND country_code = _country_code
      )
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_ministry_access(uuid, text, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_ministry_access(uuid, text, uuid) TO authenticated, service_role;