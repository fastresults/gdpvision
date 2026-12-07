-- lovable-cron-fallback-reviewed: backstop for a bounded task queue; armed when a directive is approved, unschedules itself once no directive is running. Tasks are otherwise woken on enqueue.

-- Arm the stalled-run check (idempotent by job name). Server only.
CREATE OR REPLACE FUNCTION public.arm_directive_sweep()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM cron.schedule('office-directive-sweep', '3-59/5 * * * *', 'SELECT public.kick_stalled_directives();');
END;
$$;
REVOKE ALL ON FUNCTION public.arm_directive_sweep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.arm_directive_sweep() TO service_role;

-- Start the runner for one directive (server only). The address is fixed here, so the scheduler secret can never be sent elsewhere.
CREATE OR REPLACE FUNCTION public.kick_directive_runner(_directive_id uuid, _preview boolean DEFAULT false, _count integer DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://project--28b673a0-5141-49a9-b7c6-8a7a9fb07172' || CASE WHEN _preview THEN '-dev' ELSE '' END || '.lovable.app/api/public/hooks/directive-run',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', (SELECT secret FROM internal.hook_secrets WHERE name = 'cron')),
    body := jsonb_build_object('directiveId', _directive_id),
    timeout_milliseconds := 240000
  )
  FROM generate_series(1, GREATEST(1, LEAST(COALESCE(_count, 1), 6)));
END;
$$;
REVOKE ALL ON FUNCTION public.kick_directive_runner(uuid, boolean, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kick_directive_runner(uuid, boolean, integer) TO service_role;

-- Restart approved directives whose work has stalled: work is waiting or stuck, and nothing has started in the last 6 minutes.
-- When no directive is running at all, the check switches itself off.
CREATE OR REPLACE FUNCTION public.kick_stalled_directives()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  _id uuid;
  _n integer := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.office_directives WHERE status = 'running') THEN
    BEGIN
      PERFORM cron.unschedule('office-directive-sweep');
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    RETURN 0;
  END IF;
  FOR _id IN
    SELECT d.id
    FROM public.office_directives d
    WHERE d.status = 'running'
      AND d.updated_at < now() - interval '1 minute'
      AND EXISTS (
        SELECT 1 FROM public.office_directive_tasks t
        WHERE t.directive_id = d.id
          AND (t.status = 'queued' OR (t.status = 'running' AND t.started_at < now() - interval '6 minutes'))
      )
      AND NOT EXISTS (
        SELECT 1 FROM public.office_directive_tasks t
        WHERE t.directive_id = d.id AND t.status = 'running' AND t.started_at >= now() - interval '6 minutes'
      )
    ORDER BY d.updated_at
    LIMIT 5
  LOOP
    PERFORM public.kick_directive_runner(_id, false, 1);
    _n := _n + 1;
  END LOOP;
  RETURN _n;
END;
$$;
REVOKE ALL ON FUNCTION public.kick_stalled_directives() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kick_stalled_directives() TO service_role;

-- Live status: a data-free ring on a private per-directive topic.
CREATE OR REPLACE FUNCTION public.ring_directive_changed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  _directive uuid;
BEGIN
  IF TG_TABLE_NAME = 'office_directives' THEN
    _directive := NEW.id;
  ELSE
    _directive := NEW.directive_id;
  END IF;
  PERFORM realtime.send(jsonb_build_object('changed', true), 'changed', 'directive:' || _directive::text, true);
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.ring_directive_changed() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS office_directives_ring ON public.office_directives;
CREATE TRIGGER office_directives_ring
AFTER UPDATE OF status ON public.office_directives
FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.ring_directive_changed();

DROP TRIGGER IF EXISTS office_directive_tasks_ring ON public.office_directive_tasks;
CREATE TRIGGER office_directive_tasks_ring
AFTER UPDATE OF status ON public.office_directive_tasks
FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.ring_directive_changed();

DROP POLICY IF EXISTS "Ministry users hear directive changes" ON realtime.messages;
CREATE POLICY "Ministry users hear directive changes"
ON realtime.messages FOR SELECT TO authenticated
USING (
  realtime.topic() LIKE 'directive:%'
  AND EXISTS (
    SELECT 1 FROM public.office_directives d
    WHERE d.id::text = split_part(realtime.topic(), ':', 2)
      AND public.has_ministry_access((select auth.uid()), d.country_code, d.ministry_id)
  )
);

-- The directive's updated_at must move when its tasks move, so a stalled run can be told from a busy one.
CREATE OR REPLACE FUNCTION public.touch_directive_on_task_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.office_directives SET updated_at = now() WHERE id = NEW.directive_id;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.touch_directive_on_task_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS office_directive_tasks_touch ON public.office_directive_tasks;
CREATE TRIGGER office_directive_tasks_touch
BEFORE UPDATE OF status ON public.office_directive_tasks
FOR EACH ROW EXECUTE FUNCTION public.touch_directive_on_task_change();