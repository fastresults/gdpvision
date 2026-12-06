CREATE TABLE public.briefing_messages (
  slot TEXT PRIMARY KEY CHECK (slot IN ('recipient', 'admin')),
  display_name TEXT NOT NULL DEFAULT '',
  role_title TEXT NOT NULL DEFAULT '',
  photo_path TEXT,
  audio_path TEXT,
  audio_mime TEXT,
  transcript_raw TEXT NOT NULL DEFAULT '',
  transcript_final TEXT NOT NULL DEFAULT '',
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.briefing_messages TO authenticated;
GRANT ALL ON public.briefing_messages TO service_role;

ALTER TABLE public.briefing_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Global admins can manage briefing messages"
ON public.briefing_messages
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Global admins can manage briefing-media objects"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'briefing-media' AND (select public.has_role((select auth.uid()), 'admin')))
WITH CHECK (bucket_id = 'briefing-media' AND (select public.has_role((select auth.uid()), 'admin')));
