CREATE TABLE public.office_chief_turns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL,
  ministry_id uuid NOT NULL REFERENCES public.ministries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  speaker text NOT NULL CHECK (speaker IN ('user', 'chief')),
  kind text NOT NULL DEFAULT 'message' CHECK (kind IN ('message', 'answer', 'ask', 'plan', 'note')),
  input_mode text NOT NULL DEFAULT 'keyboard' CHECK (input_mode IN ('keyboard', 'voice')),
  body text NOT NULL,
  spoken_text text,
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  directive_id uuid REFERENCES public.office_directives(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX office_chief_turns_thread_idx ON public.office_chief_turns (user_id, ministry_id, created_at DESC);

GRANT SELECT ON public.office_chief_turns TO authenticated;
GRANT ALL ON public.office_chief_turns TO service_role;

ALTER TABLE public.office_chief_turns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Own Chief of Staff conversation, with ministry access"
ON public.office_chief_turns
FOR SELECT
TO authenticated
USING (user_id = auth.uid() AND public.has_ministry_access(auth.uid(), country_code, ministry_id));

COMMENT ON TABLE public.office_chief_turns IS 'Chief of Staff conversation turns. Written only by the server after an access check; her voice speaks only spoken_text saved here.';