ALTER TABLE public.office_directive_tasks DROP CONSTRAINT IF EXISTS office_directive_tasks_status_check;
ALTER TABLE public.office_directive_tasks
  ADD CONSTRAINT office_directive_tasks_status_check
  CHECK (status IN ('queued','running','needs_input','complete','failed','blocked','cancelled'));

ALTER TABLE public.office_directive_tasks
  ADD COLUMN IF NOT EXISTS question text,
  ADD COLUMN IF NOT EXISTS question_reason text,
  ADD COLUMN IF NOT EXISTS answer text,
  ADD COLUMN IF NOT EXISTS asked_at timestamptz,
  ADD COLUMN IF NOT EXISTS answered_at timestamptz,
  ADD COLUMN IF NOT EXISTS question_unanswered boolean NOT NULL DEFAULT false;

ALTER TABLE public.office_directive_outputs
  ADD COLUMN IF NOT EXISTS qc_status text NOT NULL DEFAULT 'unchecked',
  ADD COLUMN IF NOT EXISTS qc_notes jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.office_directive_outputs DROP CONSTRAINT IF EXISTS office_directive_outputs_qc_status_check;
ALTER TABLE public.office_directive_outputs
  ADD CONSTRAINT office_directive_outputs_qc_status_check CHECK (qc_status IN ('unchecked','checked','needs_attention'));

CREATE OR REPLACE FUNCTION public.guard_office_directive_task_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  _uid uuid := auth.uid();
BEGIN
  IF _uid IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'queued' THEN
      RAISE EXCEPTION 'A new task starts queued.' USING ERRCODE = '42501';
    END IF;
    NEW.attempts := 0;
    NEW.started_at := NULL;
    NEW.first_started_at := NULL;
    NEW.finished_at := NULL;
    NEW.question := NULL;
    NEW.question_reason := NULL;
    NEW.answer := NULL;
    NEW.asked_at := NULL;
    NEW.answered_at := NULL;
    NEW.question_unanswered := false;
    RETURN NEW;
  END IF;

  -- A task waiting for an answer is released only by giving one (or by cancelling it).
  IF OLD.status = 'needs_input' AND NEW.status = 'queued' THEN
    IF NEW.answer IS NULL OR btrim(NEW.answer) = '' THEN
      RAISE EXCEPTION 'An answer is needed to continue this task.' USING ERRCODE = '42501';
    END IF;
    NEW.answer := left(btrim(NEW.answer), 2000);
    NEW.answered_at := now();
    NEW.question_unanswered := false;
    NEW.question := OLD.question;
    NEW.question_reason := OLD.question_reason;
    NEW.asked_at := OLD.asked_at;
    -- Time spent waiting for the answer does not count against the task's five minutes.
    NEW.first_started_at := OLD.first_started_at + (now() - COALESCE(OLD.asked_at, now()));
    NEW.started_at := OLD.started_at;
    NEW.attempts := OLD.attempts;
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status NOT IN ('queued', 'cancelled') OR (OLD.status IN ('running', 'needs_input') AND NEW.status <> 'cancelled') THEN
      RAISE EXCEPTION 'Only the task runner can move a task from % to %.', OLD.status, NEW.status USING ERRCODE = '42501';
    END IF;
  END IF;
  -- Questions and answers are written by the runner, or through the release above.
  NEW.question := OLD.question;
  NEW.question_reason := OLD.question_reason;
  NEW.asked_at := OLD.asked_at;
  NEW.answered_at := OLD.answered_at;
  NEW.question_unanswered := OLD.question_unanswered;
  IF NEW.status = 'queued' AND OLD.status <> 'queued' THEN
    -- A retried task starts fresh and may ask again.
    NEW.question := NULL;
    NEW.question_reason := NULL;
    NEW.answer := NULL;
    NEW.asked_at := NULL;
    NEW.answered_at := NULL;
    NEW.question_unanswered := false;
  ELSE
    NEW.answer := OLD.answer;
  END IF;
  -- The five-minute clock and attempt count can be cleared for a re-queued task, never moved.
  IF NEW.first_started_at IS NOT NULL OR OLD.status = 'running' THEN
    NEW.first_started_at := OLD.first_started_at;
  END IF;
  IF NEW.started_at IS NOT NULL OR OLD.status = 'running' THEN
    NEW.started_at := OLD.started_at;
  END IF;
  IF NEW.attempts <> 0 THEN
    NEW.attempts := OLD.attempts;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_office_directive_task_change() FROM PUBLIC, anon, authenticated;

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
  -- 0. A question unanswered after three minutes: the task continues without it, and the gap is recorded.
  FOR _t IN
    UPDATE public.office_directive_tasks t
    SET status = 'queued', question_unanswered = true, answered_at = now(),
        first_started_at = t.first_started_at + (now() - COALESCE(t.asked_at, now()))
    FROM public.office_directives d
    WHERE d.id = t.directive_id AND d.status = 'running' AND t.status = 'needs_input'
      AND t.asked_at < now() - interval '3 minutes'
    RETURNING t.id, t.directive_id, t.country_code, t.ministry_id, t.question
  LOOP
    INSERT INTO public.office_directive_events (directive_id, task_id, country_code, ministry_id, actor_id, event_type, detail)
    VALUES (_t.directive_id, _t.id, _t.country_code, _t.ministry_id, NULL, 'task_question_timed_out', jsonb_build_object('question', _t.question, 'waited_minutes', 3));
    _n := _n + 1;
  END LOOP;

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
    WHERE directive_id = _d.id AND status IN ('queued', 'running', 'needs_input');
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
    WHERE directive_id = _d.id AND status IN ('queued', 'running', 'needs_input');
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