-- lovable-cron-fallback-reviewed: bounded backstop for directive time limits; armed when a directive is issued or approved, runs once a minute only while a directive is open (at most 35 minutes each) and unschedules itself when none is.

ALTER TABLE public.office_directives ADD COLUMN IF NOT EXISTS opened_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.office_directives ADD COLUMN IF NOT EXISTS run_started_at timestamptz;
ALTER TABLE public.office_directive_tasks ADD COLUMN IF NOT EXISTS first_started_at timestamptz;

UPDATE public.office_directives SET opened_at = created_at WHERE opened_at <> created_at;
UPDATE public.office_directives d
SET run_started_at = p.approved_at
FROM public.office_directive_plans p
WHERE p.directive_id = d.id AND p.status = 'approved' AND p.approved_at IS NOT NULL AND d.run_started_at IS NULL;
UPDATE public.office_directive_tasks SET first_started_at = started_at WHERE first_started_at IS NULL AND started_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS office_directives_open_idx ON public.office_directives (opened_at)
  WHERE status IN ('planning','needs_clarification','awaiting_confirmation','running','plan_failed');

-- Time limits (server only). A task may run 5 minutes in total, retries included. Approved work is stopped
-- after 30 minutes. Nothing stays open past 35 minutes: the check runs each minute, so open directives are
-- closed from minute 34 to land inside the limit.
CREATE OR REPLACE FUNCTION public.enforce_directive_limits()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  _t record;
  _d record;
  _n integer := 0;
  _done integer;
  _total integer;
BEGIN
  -- 1. A task past five minutes is stopped and not tried again.
  FOR _t IN
    UPDATE public.office_directive_tasks t
    SET status = 'failed', failure_reason = 'Stopped: this task passed the five-minute limit.', finished_at = now()
    FROM public.office_directives d
    WHERE d.id = t.directive_id AND d.status = 'running' AND t.status = 'running'
      AND t.first_started_at < now() - interval '5 minutes'
    RETURNING t.id, t.directive_id, t.country_code, t.ministry_id
  LOOP
    INSERT INTO public.office_directive_events (directive_id, task_id, country_code, ministry_id, actor_id, event_type, detail)
    VALUES (_t.directive_id, _t.id, _t.country_code, _t.ministry_id, NULL, 'task_timed_out', jsonb_build_object('limit_minutes', 5));
    _n := _n + 1;
  END LOOP;

  -- 2. Approved work past its limit: stop every remaining task and close the directive.
  FOR _d IN
    SELECT id, country_code, ministry_id
    FROM public.office_directives
    WHERE status = 'running'
      AND now() > LEAST(COALESCE(run_started_at, opened_at) + interval '30 minutes', opened_at + interval '34 minutes')
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.office_directive_tasks
    SET status = 'cancelled', failure_reason = 'Stopped: the directive passed its time limit.', finished_at = now()
    WHERE directive_id = _d.id AND status IN ('queued', 'running');
    SELECT count(*) FILTER (WHERE t.status = 'complete'), count(*)
    INTO _done, _total
    FROM public.office_directive_tasks t
    JOIN public.office_directive_plans p ON p.id = t.plan_id
    WHERE t.directive_id = _d.id AND p.status = 'approved';
    UPDATE public.office_directives
    SET status = 'complete_with_failures',
        summary = format('Stopped at the time limit. %s of %s tasks completed.', _done, _total)
    WHERE id = _d.id;
    INSERT INTO public.office_directive_events (directive_id, country_code, ministry_id, actor_id, event_type, detail)
    VALUES (_d.id, _d.country_code, _d.ministry_id, NULL, 'directive_time_limit', jsonb_build_object('completed', _done, 'total', _total));
    _n := _n + 1;
  END LOOP;

  -- 3. Anything else still open (unanswered, unapproved or stuck) is closed.
  FOR _d IN
    SELECT id, country_code, ministry_id
    FROM public.office_directives
    WHERE status IN ('planning', 'needs_clarification', 'awaiting_confirmation', 'plan_failed')
      AND opened_at < now() - interval '34 minutes'
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.office_directive_tasks SET status = 'cancelled', finished_at = now()
    WHERE directive_id = _d.id AND status IN ('queued', 'running');
    UPDATE public.office_directive_plans SET status = 'cancelled'
    WHERE directive_id = _d.id AND status IN ('draft', 'approved');
    UPDATE public.office_directives
    SET status = 'cancelled', error_message = 'Closed automatically: no directive stays open longer than 35 minutes. Nothing was run.'
    WHERE id = _d.id;
    INSERT INTO public.office_directive_events (directive_id, country_code, ministry_id, actor_id, event_type, detail)
    VALUES (_d.id, _d.country_code, _d.ministry_id, NULL, 'directive_expired', jsonb_build_object('limit_minutes', 35));
    _n := _n + 1;
  END LOOP;

  RETURN _n;
END;
$$;
REVOKE ALL ON FUNCTION public.enforce_directive_limits() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_directive_limits() TO service_role;

-- The minute check: apply the limits, then wake the runner for approved directives with nothing in progress.
-- With no open directive at all, the check switches itself off.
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
  PERFORM public.enforce_directive_limits();
  IF NOT EXISTS (
    SELECT 1 FROM public.office_directives
    WHERE status IN ('planning', 'needs_clarification', 'awaiting_confirmation', 'running', 'plan_failed')
  ) THEN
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
      AND NOT EXISTS (
        SELECT 1 FROM public.office_directive_tasks t
        WHERE t.directive_id = d.id AND t.status = 'running' AND t.started_at >= now() - interval '3 minutes'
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

CREATE OR REPLACE FUNCTION public.arm_directive_sweep()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM cron.schedule('office-directive-sweep', '* * * * *', 'SELECT public.kick_stalled_directives();');
END;
$$;
REVOKE ALL ON FUNCTION public.arm_directive_sweep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.arm_directive_sweep() TO service_role;

SELECT public.arm_directive_sweep();