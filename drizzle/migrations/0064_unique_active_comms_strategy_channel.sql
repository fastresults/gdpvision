CREATE UNIQUE INDEX IF NOT EXISTS comms_artifacts_strategy_channel_active_uidx
  ON public.comms_artifacts (strategy_id, channel)
  WHERE deleted_at IS NULL AND strategy_id IS NOT NULL AND channel IS NOT NULL;