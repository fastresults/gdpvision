-- Directives: signed-in users may only make the workflow's own status moves, and the limit clocks are set here.
-- The server runner and the time-limit check have no signed-in user and are not restricted.
CREATE OR REPLACE FUNCTION public.guard_office_directive_change()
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
    IF NEW.status <> 'planning' THEN
      RAISE EXCEPTION 'A new directive starts in planning.' USING ERRCODE = '42501';
    END IF;
    NEW.opened_at := now();
    NEW.run_started_at := NULL;
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status AND NOT ((OLD.status, NEW.status) IN (
    ('planning', 'needs_clarification'), ('planning', 'awaiting_confirmation'), ('planning', 'plan_failed'), ('planning', 'cancelled'),
    ('needs_clarification', 'planning'), ('needs_clarification', 'cancelled'),
    ('awaiting_confirmation', 'planning'), ('awaiting_confirmation', 'running'), ('awaiting_confirmation', 'cancelled'),
    ('plan_failed', 'cancelled'),
    ('running', 'cancelled'), ('running', 'awaiting_confirmation'), ('running', 'complete_with_failures'),
    ('complete_with_failures', 'running')
  )) THEN
    RAISE EXCEPTION 'This directive cannot move from % to %.', OLD.status, NEW.status USING ERRCODE = '42501';
  END IF;
  -- Undoing a step (approval or retry that could not start) is only allowed right after it.
  IF OLD.status = 'running' AND NEW.status IN ('awaiting_confirmation', 'complete_with_failures')
     AND COALESCE(OLD.run_started_at, OLD.opened_at) < now() - interval '1 minute' THEN
    RAISE EXCEPTION 'This directive is already running.' USING ERRCODE = '42501';
  END IF;
  -- Clocks: a retry opens a new 35-minute window; approval or retry starts the 30 minutes of work.
  IF OLD.status = 'complete_with_failures' AND NEW.status = 'running' THEN
    NEW.opened_at := now();
  ELSE
    NEW.opened_at := OLD.opened_at;
  END IF;
  IF NEW.status = 'running' AND OLD.status IN ('awaiting_confirmation', 'complete_with_failures') THEN
    NEW.run_started_at := now();
  ELSE
    NEW.run_started_at := OLD.run_started_at;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_office_directive_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS office_directives_guard ON public.office_directives;
CREATE TRIGGER office_directives_guard
BEFORE INSERT OR UPDATE ON public.office_directives
FOR EACH ROW EXECUTE FUNCTION public.guard_office_directive_change();

-- Plans: an approval is always in the name of the person who gives it.
CREATE OR REPLACE FUNCTION public.guard_office_directive_plan_change()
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
    IF NEW.status <> 'draft' OR NEW.approved_by IS NOT NULL THEN
      RAISE EXCEPTION 'A new plan starts as a draft.' USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.approved_by IS DISTINCT FROM OLD.approved_by AND NEW.approved_by IS DISTINCT FROM _uid THEN
    RAISE EXCEPTION 'A plan can only be approved in your own name.' USING ERRCODE = '42501';
  END IF;
  IF NEW.status = 'approved' AND OLD.status <> 'approved' THEN
    IF OLD.status <> 'draft' OR NEW.approved_by IS DISTINCT FROM _uid THEN
      RAISE EXCEPTION 'Only a drafted plan can be approved, in your own name.' USING ERRCODE = '42501';
    END IF;
    NEW.approved_at := now();
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_office_directive_plan_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS office_directive_plans_guard ON public.office_directive_plans;
CREATE TRIGGER office_directive_plans_guard
BEFORE INSERT OR UPDATE ON public.office_directive_plans
FOR EACH ROW EXECUTE FUNCTION public.guard_office_directive_plan_change();

-- Tasks: only the server runner starts or completes a task; signed-in users queue, edit or cancel.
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
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status NOT IN ('queued', 'cancelled') OR (OLD.status = 'running' AND NEW.status <> 'cancelled') THEN
      RAISE EXCEPTION 'Only the task runner can move a task from % to %.', OLD.status, NEW.status USING ERRCODE = '42501';
    END IF;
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

DROP TRIGGER IF EXISTS office_directive_tasks_guard ON public.office_directive_tasks;
CREATE TRIGGER office_directive_tasks_guard
BEFORE INSERT OR UPDATE ON public.office_directive_tasks
FOR EACH ROW EXECUTE FUNCTION public.guard_office_directive_task_change();