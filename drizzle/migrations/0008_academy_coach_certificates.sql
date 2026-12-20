-- Coach Interactivo (monthly limits per modality) and certificates with a publicly verifiable folio.
-- Audio is never stored: only the finished report is saved in the student's account.
ALTER TABLE public.academy_enrollments
  ADD COLUMN IF NOT EXISTS modality text NOT NULL DEFAULT 'autodidacta'
  CHECK (modality IN ('autodidacta', 'mentoria'));

CREATE TABLE public.academy_coach_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  lesson smallint CHECK (lesson BETWEEN 1 AND 12),
  prompt text CHECK (length(prompt) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  report jsonb CHECK (report IS NULL OR (jsonb_typeof(report) = 'object' AND pg_column_size(report) <= 30000)),
  CHECK ((completed_at IS NULL) = (report IS NULL))
);
CREATE INDEX academy_coach_reports_student_idx ON public.academy_coach_reports (student_id, program_id, created_at DESC);

CREATE TABLE public.academy_certificates (
  folio text PRIMARY KEY CHECK (folio ~ '^FZ-[0-9]{4}-[2-9A-HJ-NP-Z]{6}$'),
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE RESTRICT,
  student_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE RESTRICT,
  full_name text NOT NULL CHECK (length(btrim(full_name)) BETWEEN 1 AND 200),
  course_title text NOT NULL CHECK (length(btrim(course_title)) BETWEEN 1 AND 200),
  modality text NOT NULL CHECK (modality IN ('autodidacta', 'mentoria')),
  document_type text NOT NULL CHECK (document_type IN ('diploma', 'constancia')),
  hours smallint NOT NULL CHECK (hours BETWEEN 1 AND 500),
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  competencies text[] NOT NULL CHECK (cardinality(competencies) BETWEEN 1 AND 8 AND array_position(competencies, NULL) IS NULL),
  issued_at timestamptz NOT NULL DEFAULT now(),
  issued_by uuid NOT NULL,
  revoked_at timestamptz,
  CHECK (ends_on >= starts_on)
);
CREATE UNIQUE INDEX academy_certificates_active ON public.academy_certificates (program_id, student_id, lower(course_title))
  WHERE revoked_at IS NULL;

ALTER TABLE public.academy_coach_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_certificates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_coach_reports, public.academy_certificates FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.academy_coach_reports, public.academy_certificates TO service_role;
--> statement-breakpoint
-- Calendar month in Mexico City; reservations still pending after ten minutes are treated as failed.
CREATE FUNCTION public.academy_coach_status(target_program uuid)
RETURNS TABLE (used integer, monthly_limit integer, resets_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  month_start timestamptz := date_trunc('month', now() AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Mexico_City';
  allowance integer;
BEGIN
  IF public.academy_is_admin() THEN
    allowance := 20;
  ELSE
    SELECT CASE e.modality WHEN 'mentoria' THEN 20 ELSE 8 END INTO allowance
    FROM public.academy_enrollments e
    WHERE e.program_id = target_program AND e.student_id = auth.uid() AND public.academy_can_view_enrollment(e.id);
  END IF;
  IF allowance IS NULL THEN RAISE EXCEPTION 'Coach denied' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM public.academy_coach_reports r
      WHERE r.student_id = auth.uid() AND r.program_id = target_program AND r.created_at >= month_start
        AND (r.completed_at IS NOT NULL OR r.created_at > now() - interval '10 minutes')),
    allowance,
    (month_start AT TIME ZONE 'America/Mexico_City' + interval '1 month') AT TIME ZONE 'America/Mexico_City';
END;
$$;

CREATE FUNCTION public.academy_coach_reserve(target_program uuid, target_lesson smallint, target_prompt text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  current_use record;
  reserved uuid;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('coach:' || auth.uid()::text, 0));
  SELECT * INTO current_use FROM public.academy_coach_status(target_program);
  IF current_use.used >= current_use.monthly_limit THEN
    RAISE EXCEPTION 'Coach limit reached' USING ERRCODE = '54000';
  END IF;
  INSERT INTO public.academy_coach_reports (program_id, student_id, lesson, prompt)
  VALUES (target_program, auth.uid(), target_lesson, left(nullif(btrim(target_prompt), ''), 500))
  RETURNING id INTO reserved;
  RETURN reserved;
END;
$$;

CREATE FUNCTION public.academy_coach_complete(target_report uuid, payload jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.academy_coach_reports r SET report = payload, completed_at = now()
  WHERE r.id = target_report AND r.student_id = auth.uid() AND r.completed_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Report unavailable' USING ERRCODE = '22023'; END IF;
END;
$$;

CREATE FUNCTION public.academy_coach_release(target_report uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  DELETE FROM public.academy_coach_reports r
  WHERE r.id = target_report AND r.student_id = auth.uid() AND r.completed_at IS NULL
$$;

CREATE FUNCTION public.academy_coach_history(target_program uuid)
RETURNS TABLE (id uuid, lesson smallint, prompt text, completed_at timestamptz, report jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT r.id, r.lesson, r.prompt, r.completed_at, r.report FROM public.academy_coach_reports r
  WHERE r.program_id = target_program AND r.student_id = auth.uid() AND r.completed_at IS NOT NULL
  ORDER BY r.completed_at DESC LIMIT 30
$$;
--> statement-breakpoint
CREATE FUNCTION public.academy_admin_student_extras(target_program uuid, target_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  month_start timestamptz := date_trunc('month', now() AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Mexico_City';
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'modality', (SELECT e.modality FROM public.academy_enrollments e WHERE e.program_id = target_program AND e.student_id = target_user),
    'program_title', (SELECT p.title FROM public.academy_programs p WHERE p.id = target_program),
    'enrolled_on', (SELECT (e.starts_at AT TIME ZONE 'America/Mexico_City')::date FROM public.academy_enrollments e
      WHERE e.program_id = target_program AND e.student_id = target_user),
    'coach_used', (SELECT count(*) FROM public.academy_coach_reports r WHERE r.program_id = target_program
      AND r.student_id = target_user AND r.completed_at IS NOT NULL AND r.created_at >= month_start),
    'certificates', COALESCE((SELECT jsonb_agg(jsonb_build_object('folio', c.folio, 'course_title', c.course_title,
        'modality', c.modality, 'document_type', c.document_type, 'issued_at', c.issued_at, 'revoked_at', c.revoked_at) ORDER BY c.issued_at DESC)
      FROM public.academy_certificates c WHERE c.program_id = target_program AND c.student_id = target_user), '[]'::jsonb)
  );
END;
$$;

CREATE FUNCTION public.academy_admin_set_modality(target_program uuid, target_user uuid, new_modality text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  IF new_modality IS NULL OR new_modality NOT IN ('autodidacta', 'mentoria') THEN
    RAISE EXCEPTION 'Invalid modality' USING ERRCODE = '22023';
  END IF;
  UPDATE public.academy_enrollments e SET modality = new_modality
  WHERE e.program_id = target_program AND e.student_id = target_user;
  IF NOT FOUND THEN RAISE EXCEPTION 'Approve enrollment first' USING ERRCODE = '22023'; END IF;
END;
$$;

CREATE FUNCTION public.academy_admin_issue_certificate(target_program uuid, target_user uuid, course text,
  kind text, total_hours integer, start_date date, end_date date, skills text[])
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  enrollment record;
  candidate text;
  seed bytea;
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  IF course IS NULL OR length(btrim(course)) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'Invalid course' USING ERRCODE = '22023';
  END IF;
  IF kind IS NULL OR kind NOT IN ('diploma', 'constancia') OR total_hours IS NULL OR total_hours NOT BETWEEN 1 AND 500
    OR start_date IS NULL OR end_date IS NULL OR end_date < start_date
    OR end_date > (now() AT TIME ZONE 'America/Mexico_City')::date
    OR skills IS NULL OR cardinality(skills) NOT BETWEEN 1 AND 8
    OR EXISTS (SELECT 1 FROM unnest(skills) s WHERE s IS NULL OR length(btrim(s)) NOT BETWEEN 1 AND 80) THEN
    RAISE EXCEPTION 'Invalid certificate data' USING ERRCODE = '22023';
  END IF;
  SELECT e.modality, p.full_name INTO enrollment
  FROM public.academy_enrollments e JOIN public.academy_profiles p ON p.user_id = e.student_id
  WHERE e.program_id = target_program AND e.student_id = target_user AND e.status <> 'revoked';
  IF NOT FOUND THEN RAISE EXCEPTION 'Enrollment unavailable' USING ERRCODE = '22023'; END IF;
  LOOP
    seed := pg_catalog.uuid_send(gen_random_uuid());
    candidate := 'FZ-' || to_char(now() AT TIME ZONE 'America/Mexico_City', 'YYYY') || '-';
    FOR i IN 0..5 LOOP
      candidate := candidate || substr(alphabet, (get_byte(seed, i + 8) % 32) + 1, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.academy_certificates c WHERE c.folio = candidate);
  END LOOP;
  INSERT INTO public.academy_certificates (folio, program_id, student_id, full_name, course_title, modality,
    document_type, hours, starts_on, ends_on, competencies, issued_by)
  VALUES (candidate, target_program, target_user, btrim(enrollment.full_name), btrim(course), enrollment.modality,
    kind, total_hours, start_date, end_date, ARRAY(SELECT btrim(s) FROM unnest(skills) s), auth.uid());
  RETURN candidate;
END;
$$;

CREATE FUNCTION public.academy_admin_revoke_certificate(target_folio text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  UPDATE public.academy_certificates c SET revoked_at = now() WHERE c.folio = target_folio AND c.revoked_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Certificate unavailable' USING ERRCODE = '22023'; END IF;
END;
$$;

CREATE FUNCTION public.academy_my_certificates(target_program uuid)
RETURNS TABLE (folio text, full_name text, course_title text, modality text, document_type text,
  hours smallint, starts_on date, ends_on date, competencies text[], issued_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT c.folio, c.full_name, c.course_title, c.modality, c.document_type, c.hours, c.starts_on, c.ends_on,
    c.competencies, c.issued_at FROM public.academy_certificates c
  WHERE c.program_id = target_program AND c.student_id = auth.uid() AND c.revoked_at IS NULL
  ORDER BY c.issued_at DESC
$$;

-- Public verification answers only for an exact folio, so certificates cannot be listed.
CREATE FUNCTION public.academy_verify_certificate(target_folio text)
RETURNS TABLE (folio text, full_name text, course_title text, modality text, document_type text,
  hours smallint, starts_on date, ends_on date, competencies text[], issued_at timestamptz, revoked boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT c.folio, c.full_name, c.course_title, c.modality, c.document_type, c.hours, c.starts_on, c.ends_on,
    c.competencies, c.issued_at, c.revoked_at IS NOT NULL
  FROM public.academy_certificates c
  WHERE c.folio = upper(btrim(target_folio))
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.academy_coach_status(uuid), public.academy_coach_reserve(uuid, smallint, text),
  public.academy_coach_complete(uuid, jsonb), public.academy_coach_release(uuid), public.academy_coach_history(uuid),
  public.academy_admin_student_extras(uuid, uuid), public.academy_admin_set_modality(uuid, uuid, text),
  public.academy_admin_issue_certificate(uuid, uuid, text, text, integer, date, date, text[]), public.academy_admin_revoke_certificate(text),
  public.academy_my_certificates(uuid), public.academy_verify_certificate(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_coach_status(uuid), public.academy_coach_reserve(uuid, smallint, text),
  public.academy_coach_complete(uuid, jsonb), public.academy_coach_release(uuid), public.academy_coach_history(uuid),
  public.academy_admin_student_extras(uuid, uuid), public.academy_admin_set_modality(uuid, uuid, text),
  public.academy_admin_issue_certificate(uuid, uuid, text, text, integer, date, date, text[]), public.academy_admin_revoke_certificate(text),
  public.academy_my_certificates(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.academy_verify_certificate(text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
