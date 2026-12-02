-- 1. Prevent cross-user role probing in SECURITY DEFINER helpers
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    auth.uid() IS NULL
    OR _user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'::public.app_role
    )
  ) AND EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.has_country_role(_user_id uuid, _role public.app_role, _country_code text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    auth.uid() IS NULL
    OR _user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'::public.app_role
    )
  ) AND (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id
        AND role = _role
        AND (country_code IS NULL OR country_code = _country_code)
    )
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id
        AND role = 'admin'::public.app_role
        AND country_code IS NULL
    )
  );
$$;

CREATE OR REPLACE FUNCTION public.has_country_role(_user_id uuid, _country_code text, _roles public.app_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    auth.uid() IS NULL
    OR _user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'::public.app_role
    )
  ) AND (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id AND role = 'admin'::public.app_role AND country_code IS NULL
    )
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id AND country_code = _country_code AND role = ANY(_roles)
    )
  );
$$;

CREATE OR REPLACE FUNCTION public.can_approve_egov(_user_id uuid, _country_code text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_country_role(
    _user_id,
    _country_code,
    ARRAY['country_admin','cabinet_secretary']::public.app_role[]
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_steward(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'admin'::public.app_role)
      OR public.has_role(_user_id, 'data_steward'::public.app_role);
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin_or_steward(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin_or_steward(uuid) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.can_approve_egov(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_approve_egov(uuid, text) TO authenticated, service_role;

-- 2. Immediate revocation: access_allowed relies on active user_roles (not stale accepted invitations)
CREATE OR REPLACE FUNCTION public.access_allowed(_user_id uuid, _email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
    OR lower(coalesce(_email, '')) IN ('stachio@madebyopen.com', 'fastresults@gmail.com');
$$;

-- 3. compact_scorecards: restrict direct writes to admins / senior country stewards
DROP POLICY IF EXISTS "compact_scorecards_write" ON public.compact_scorecards;
CREATE POLICY "compact_scorecards_write"
  ON public.compact_scorecards
  FOR ALL
  TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR (SELECT public.has_country_role((SELECT auth.uid()), country_code, ARRAY['cabinet_secretary','principal','data_steward']::public.app_role[]))
  )
  WITH CHECK (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR (SELECT public.has_country_role((SELECT auth.uid()), country_code, ARRAY['cabinet_secretary','principal','data_steward']::public.app_role[]))
  );

-- 4. compact_deliverables: guard signed_off_at / signed_off_by updates
CREATE OR REPLACE FUNCTION public.compact_deliverables_signoff_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND (NEW.signed_off_at IS DISTINCT FROM OLD.signed_off_at
          OR NEW.signed_off_by IS DISTINCT FROM OLD.signed_off_by)
  THEN
    IF NOT (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      OR public.has_country_role(auth.uid(), NEW.country_code, ARRAY['cabinet_secretary','principal']::public.app_role[])
    ) THEN
      RAISE EXCEPTION 'Only cabinet secretary, principal, or admin may sign off deliverables';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_compact_deliverables_signoff_guard ON public.compact_deliverables;
CREATE TRIGGER trg_compact_deliverables_signoff_guard
  BEFORE UPDATE ON public.compact_deliverables
  FOR EACH ROW
  EXECUTE FUNCTION public.compact_deliverables_signoff_guard();

-- 5. service_requests: prevent requesters from altering status, assigned_to, delivered_at, accepted_at
CREATE OR REPLACE FUNCTION public.service_requests_requester_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       OR NEW.assigned_to IS DISTINCT FROM OLD.assigned_to
       OR NEW.delivered_at IS DISTINCT FROM OLD.delivered_at
       OR NEW.accepted_at IS DISTINCT FROM OLD.accepted_at
    THEN
      RAISE EXCEPTION 'Requesters cannot modify service request status or assignment fields';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_service_requests_requester_guard ON public.service_requests;
CREATE TRIGGER trg_service_requests_requester_guard
  BEFORE UPDATE ON public.service_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.service_requests_requester_guard();

-- 6. cabinet_agenda_items: prevent non-privileged members from inflating readiness_score
CREATE OR REPLACE FUNCTION public.cabinet_agenda_items_readiness_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF TG_OP = 'UPDATE' AND NEW.readiness_score IS DISTINCT FROM OLD.readiness_score THEN
      IF NOT (
        public.has_role(auth.uid(), 'admin'::public.app_role)
        OR public.has_role(auth.uid(), 'cabinet_secretary'::public.app_role)
      ) THEN
        RAISE EXCEPTION 'Only cabinet secretary or admin may modify readiness scores';
      END IF;
    ELSIF TG_OP = 'INSERT' AND NEW.readiness_score IS DISTINCT FROM 0 THEN
      IF NOT (
        public.has_role(auth.uid(), 'admin'::public.app_role)
        OR public.has_role(auth.uid(), 'cabinet_secretary'::public.app_role)
      ) THEN
        NEW.readiness_score := 0;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_cabinet_agenda_items_readiness_guard ON public.cabinet_agenda_items;
CREATE TRIGGER trg_cabinet_agenda_items_readiness_guard
  BEFORE INSERT OR UPDATE ON public.cabinet_agenda_items
  FOR EACH ROW
  EXECUTE FUNCTION public.cabinet_agenda_items_readiness_guard();

-- 7. compact_transformational_plans: enforce role check on approval/publishing
CREATE OR REPLACE FUNCTION public.ctp_approval_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF (NEW.status IN ('approved', 'published') AND NEW.status IS DISTINCT FROM OLD.status)
       OR NEW.approved_by IS DISTINCT FROM OLD.approved_by
       OR NEW.approved_at IS DISTINCT FROM OLD.approved_at
       OR NEW.published_at IS DISTINCT FROM OLD.published_at
    THEN
      IF NOT (
        public.has_role(auth.uid(), 'admin'::public.app_role)
        OR public.has_country_role(auth.uid(), NEW.country_code, ARRAY['cabinet_secretary','principal']::public.app_role[])
      ) THEN
        RAISE EXCEPTION 'Only cabinet secretary, principal, or admin may approve or publish transformational plans';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ctp_approval_guard ON public.compact_transformational_plans;
CREATE TRIGGER trg_ctp_approval_guard
  BEFORE UPDATE ON public.compact_transformational_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.ctp_approval_guard();

-- 8. comms_artifacts: enforce tiered release approval at database level
CREATE OR REPLACE FUNCTION public.comms_artifacts_release_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NEW.draft_state = 'released' THEN
    IF TG_OP = 'INSERT' OR OLD.draft_state IS DISTINCT FROM 'released' THEN
      IF NOT (
        public.has_role(auth.uid(), 'admin'::public.app_role)
        OR public.has_role(auth.uid(), 'cabinet_secretary'::public.app_role)
      ) THEN
        RAISE EXCEPTION 'Only cabinet secretary or admin may release communications';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_comms_artifacts_release_guard ON public.comms_artifacts;
CREATE TRIGGER trg_comms_artifacts_release_guard
  BEFORE INSERT OR UPDATE ON public.comms_artifacts
  FOR EACH ROW
  EXECUTE FUNCTION public.comms_artifacts_release_guard();
