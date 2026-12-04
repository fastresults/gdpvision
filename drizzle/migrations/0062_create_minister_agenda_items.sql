CREATE TABLE public.minister_agenda_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'todo' CHECK (kind IN ('meeting', 'todo', 'deadline')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 2000),
  starts_at timestamptz,
  ends_at timestamptz,
  due_on date,
  done_at timestamptz,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX minister_agenda_items_ministry_starts_idx
  ON public.minister_agenda_items (ministry_id, starts_at);
CREATE INDEX minister_agenda_items_ministry_due_idx
  ON public.minister_agenda_items (ministry_id, due_on);
CREATE INDEX minister_agenda_items_country_ministry_idx
  ON public.minister_agenda_items (country_code, ministry_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.minister_agenda_items TO authenticated;
GRANT ALL ON public.minister_agenda_items TO service_role;

ALTER TABLE public.minister_agenda_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ministry users and admins read agenda items"
  ON public.minister_agenda_items FOR SELECT TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins create agenda items"
  ON public.minister_agenda_items FOR INSERT TO authenticated
  WITH CHECK (
    public.has_ministry_access((select auth.uid()), country_code, ministry_id)
    AND created_by = (select auth.uid())
  );

CREATE POLICY "Ministry users and admins update agenda items"
  ON public.minister_agenda_items FOR UPDATE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id))
  WITH CHECK (public.has_ministry_access((select auth.uid()), country_code, ministry_id));

CREATE POLICY "Ministry users and admins delete agenda items"
  ON public.minister_agenda_items FOR DELETE TO authenticated
  USING (public.has_ministry_access((select auth.uid()), country_code, ministry_id));