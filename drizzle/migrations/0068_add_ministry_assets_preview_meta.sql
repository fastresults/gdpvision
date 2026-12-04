ALTER TABLE public.ministry_assets
  ADD COLUMN IF NOT EXISTS preview_meta JSONB;