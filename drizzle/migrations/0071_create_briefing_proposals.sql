CREATE TABLE public.briefing_proposals (
  slot SMALLINT PRIMARY KEY CHECK (slot BETWEEN 1 AND 5),
  label TEXT NOT NULL,
  client_name TEXT NOT NULL DEFAULT '',
  link_ttl_hours INTEGER NOT NULL DEFAULT 72 CHECK (link_ttl_hours BETWEEN 1 AND 720),
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.briefing_proposals TO authenticated;
GRANT ALL ON public.briefing_proposals TO service_role;

ALTER TABLE public.briefing_proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Global admins can manage briefing proposals"
ON public.briefing_proposals
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

INSERT INTO public.briefing_proposals (slot, label)
VALUES
  (1, 'Proposal 1'),
  (2, 'Proposal 2'),
  (3, 'Proposal 3'),
  (4, 'Proposal 4'),
  (5, 'Proposal 5')
ON CONFLICT (slot) DO NOTHING;

CREATE TABLE public.briefing_proposal_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_slot SMALLINT NOT NULL REFERENCES public.briefing_proposals(slot) ON DELETE CASCADE,
  slot TEXT NOT NULL CHECK (slot IN ('recipient', 'admin')),
  display_name TEXT NOT NULL DEFAULT '',
  role_title TEXT NOT NULL DEFAULT '',
  photo_path TEXT,
  audio_path TEXT,
  audio_mime TEXT,
  transcript_raw TEXT NOT NULL DEFAULT '',
  transcript_final TEXT NOT NULL DEFAULT '',
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (proposal_slot, slot)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.briefing_proposal_messages TO authenticated;
GRANT ALL ON public.briefing_proposal_messages TO service_role;

ALTER TABLE public.briefing_proposal_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Global admins can manage briefing proposal messages"
ON public.briefing_proposal_messages
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

INSERT INTO public.briefing_proposal_messages (
  proposal_slot,
  slot,
  display_name,
  role_title,
  photo_path,
  audio_path,
  audio_mime,
  transcript_raw,
  transcript_final,
  updated_by,
  created_at,
  updated_at
)
SELECT
  1,
  slot,
  display_name,
  role_title,
  photo_path,
  audio_path,
  audio_mime,
  transcript_raw,
  transcript_final,
  updated_by,
  created_at,
  updated_at
FROM public.briefing_messages
ON CONFLICT (proposal_slot, slot) DO NOTHING;

COMMENT ON TABLE public.briefing_messages IS 'DEPRECATED: replaced by briefing_proposal_messages';

ALTER TABLE public.briefing_links
  ADD COLUMN IF NOT EXISTS proposal_slot SMALLINT NOT NULL DEFAULT 1 REFERENCES public.briefing_proposals(slot);

CREATE INDEX IF NOT EXISTS briefing_links_proposal_slot_idx
  ON public.briefing_links (proposal_slot, created_at DESC);