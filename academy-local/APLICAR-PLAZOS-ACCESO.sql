-- Academia Fernando Zea · Plazos de acceso de los cursos
-- 3 meses de práctica (12 clases, Coach Interactivo y Simulador) + 3 meses de repaso = 6 meses.
-- Pégalo completo en el editor SQL de Lovable Cloud y ejecútalo una sola vez.
-- No borra ni modifica datos: agrega una columna vacía y actualiza funciones.
-- Los alumnos que ya están inscritos siguen sin vencimiento; sus fechas se ajustan desde el panel.
-- Se puede ejecutar de nuevo sin problema.
BEGIN;

-- Plazos de acceso de cada curso: 3 meses para cursar las 12 clases (con Coach Interactivo y Simulador)
-- y 3 meses más de repaso (campus abierto, sin Coach ni Simulador). A los 6 meses el acceso se cierra.
-- Al activar a un estudiante se calculan sus fechas; la administración puede ajustarlas o quitarlas.
-- Las inscripciones que ya existen no cambian: siguen sin vencimiento hasta que se les asignen fechas.
-- Additive only: one new nullable column and replaced or new functions; existing data stays as it is.
ALTER TABLE public.academy_enrollments ADD COLUMN IF NOT EXISTS practice_until timestamptz;
CREATE OR REPLACE FUNCTION public.academy_admin_set_access(target_program uuid, target_user uuid, decision text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  IF decision IS NULL OR decision NOT IN ('active', 'suspended', 'revoked') THEN
    RAISE EXCEPTION 'Invalid decision' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.academy_programs p WHERE p.id = target_program AND (p.enabled OR decision <> 'active')) THEN
    RAISE EXCEPTION 'Program unavailable' USING ERRCODE = '22023';
  END IF;

  -- Serialize decisions for this applicant before checking eligibility.
  PERFORM 1 FROM auth.users u WHERE u.id = target_user FOR UPDATE;
  IF NOT EXISTS (
    SELECT 1 FROM public.academy_admin_applicants(target_program) a
    WHERE a.id = target_user AND (a.confirmed OR decision <> 'active')
  ) THEN
    RAISE EXCEPTION 'Applicant unavailable or email not confirmed' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.academy_user_roles (user_id, role) VALUES (target_user, 'student')
    ON CONFLICT DO NOTHING;
  -- A new activation opens a fresh window; reactivating someone whose window is still running keeps it.
  INSERT INTO public.academy_enrollments (student_id, program_id, status, practice_until, ends_at)
    VALUES (target_user, target_program, decision::public.academy_enrollment_status,
      CASE WHEN decision = 'active' THEN now() + interval '3 months' END,
      CASE WHEN decision = 'active' THEN now() + interval '6 months' END)
  ON CONFLICT (student_id, program_id) DO UPDATE
    SET status = excluded.status,
        starts_at = CASE WHEN decision = 'active' AND NOT coalesce(public.academy_enrollments.ends_at > now(), false)
          THEN now() ELSE public.academy_enrollments.starts_at END,
        practice_until = CASE WHEN decision = 'active' AND NOT coalesce(public.academy_enrollments.ends_at > now(), false)
          THEN now() + interval '3 months' ELSE public.academy_enrollments.practice_until END,
        ends_at = CASE WHEN decision = 'active' AND NOT coalesce(public.academy_enrollments.ends_at > now(), false)
          THEN now() + interval '6 months' ELSE public.academy_enrollments.ends_at END
  WHERE NOT (
    decision = 'active' AND public.academy_enrollments.status = 'active'
    AND public.academy_enrollments.starts_at <= now()
    AND (public.academy_enrollments.ends_at IS NULL OR public.academy_enrollments.ends_at > now())
  );
END;
$$;
-- The practice period is open for administrators and for a student with access whose practice date has
-- not passed (no date means no limit).
CREATE OR REPLACE FUNCTION public.academy_practice_open(target_program uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.academy_is_admin() OR EXISTS (
    SELECT 1 FROM public.academy_enrollments e
    WHERE e.program_id = target_program AND e.student_id = auth.uid()
      AND public.academy_can_view_enrollment(e.id)
      AND (e.practice_until IS NULL OR e.practice_until > now()));
$$;
-- Coach Interactivo: same limits as migration 0009 (mentoría 20, autodidacta 12, administración 20),
-- available only during the practice period. SQLSTATE FZ001 = practice period ended.
CREATE OR REPLACE FUNCTION public.academy_coach_status(target_program uuid)
RETURNS TABLE (used integer, monthly_limit integer, resets_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  month_start timestamptz := date_trunc('month', now() AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Mexico_City';
  allowance integer;
BEGIN
  IF public.academy_is_admin() THEN
    allowance := 20;
  ELSE
    SELECT CASE e.modality WHEN 'mentoria' THEN 20 ELSE 12 END INTO allowance
    FROM public.academy_enrollments e
    WHERE e.program_id = target_program AND e.student_id = auth.uid() AND public.academy_can_view_enrollment(e.id);
  END IF;
  IF allowance IS NULL THEN RAISE EXCEPTION 'Coach denied' USING ERRCODE = '42501'; END IF;
  IF NOT public.academy_practice_open(target_program) THEN
    RAISE EXCEPTION 'Practice period ended' USING ERRCODE = 'FZ001';
  END IF;
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM public.academy_coach_reports r
      WHERE r.student_id = auth.uid() AND r.program_id = target_program AND r.created_at >= month_start
        AND (r.completed_at IS NOT NULL OR r.created_at > now() - interval '10 minutes')),
    allowance,
    (month_start AT TIME ZONE 'America/Mexico_City' + interval '1 month') AT TIME ZONE 'America/Mexico_City';
END;
$$;
-- Simulador de Conversaciones: same limits as migration 0012, only during the practice period.
CREATE OR REPLACE FUNCTION public.academy_simulator_status(target_program uuid)
RETURNS TABLE (used integer, monthly_limit integer, resets_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  month_start timestamptz := date_trunc('month', now() AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Mexico_City';
  allowance integer;
BEGIN
  IF public.academy_is_admin() THEN
    allowance := 20;
  ELSIF EXISTS (SELECT 1 FROM public.academy_enrollments e
      WHERE e.program_id = target_program AND e.student_id = auth.uid() AND public.academy_can_view_enrollment(e.id)) THEN
    allowance := 8;
  END IF;
  IF allowance IS NULL THEN RAISE EXCEPTION 'Simulator denied' USING ERRCODE = '42501'; END IF;
  IF NOT public.academy_practice_open(target_program) THEN
    RAISE EXCEPTION 'Practice period ended' USING ERRCODE = 'FZ001';
  END IF;
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM public.academy_simulator_sessions s
      WHERE s.student_id = auth.uid() AND s.program_id = target_program AND s.created_at >= month_start
        AND (s.turns > 0 OR s.completed_at IS NOT NULL OR s.created_at > now() - interval '10 minutes')),
    allowance,
    (month_start AT TIME ZONE 'America/Mexico_City' + interval '1 month') AT TIME ZONE 'America/Mexico_City';
END;
$$;
-- The student's own dates, shown in the campus.
CREATE OR REPLACE FUNCTION public.academy_my_access(target_program uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('starts_at', e.starts_at, 'practice_until', e.practice_until, 'ends_at', e.ends_at)
  FROM public.academy_enrollments e
  WHERE e.program_id = target_program AND e.student_id = auth.uid() AND public.academy_can_view_enrollment(e.id);
$$;
-- The administration adjusts a student's dates (both empty = no limit).
CREATE OR REPLACE FUNCTION public.academy_admin_set_dates(target_program uuid, target_user uuid,
  new_practice_until timestamptz, new_ends_at timestamptz)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  started timestamptz;
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  SELECT e.starts_at INTO started FROM public.academy_enrollments e
  WHERE e.program_id = target_program AND e.student_id = target_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Approve enrollment first' USING ERRCODE = '22023'; END IF;
  IF (new_ends_at IS NOT NULL AND new_ends_at <= started)
    OR (new_practice_until IS NOT NULL AND new_practice_until <= started)
    OR (new_practice_until IS NOT NULL AND new_ends_at IS NOT NULL AND new_practice_until > new_ends_at)
    OR (new_practice_until IS NULL AND new_ends_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Invalid dates' USING ERRCODE = '22023';
  END IF;
  UPDATE public.academy_enrollments e SET practice_until = new_practice_until, ends_at = new_ends_at
  WHERE e.program_id = target_program AND e.student_id = target_user;
END;
$$;
-- Student record for the administration: migration 0010's fields plus the access dates.
CREATE OR REPLACE FUNCTION public.academy_admin_student_extras(target_program uuid, target_user uuid)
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
    'starts_at', (SELECT e.starts_at FROM public.academy_enrollments e WHERE e.program_id = target_program AND e.student_id = target_user),
    'practice_until', (SELECT e.practice_until FROM public.academy_enrollments e WHERE e.program_id = target_program AND e.student_id = target_user),
    'ends_at', (SELECT e.ends_at FROM public.academy_enrollments e WHERE e.program_id = target_program AND e.student_id = target_user),
    'coach_used', (SELECT count(*) FROM public.academy_coach_reports r WHERE r.program_id = target_program
      AND r.student_id = target_user AND r.completed_at IS NOT NULL AND r.created_at >= month_start),
    'certificates', COALESCE((SELECT jsonb_agg(jsonb_build_object('folio', c.folio, 'course_title', c.course_title,
        'modality', c.modality, 'document_type', c.document_type, 'issued_at', c.issued_at, 'revoked_at', c.revoked_at) ORDER BY c.issued_at DESC)
      FROM public.academy_certificates c WHERE c.program_id = target_program AND c.student_id = target_user), '[]'::jsonb),
    'final_exam', (SELECT jsonb_build_object('submitted_at', a.submitted_at, 'scores', a.scores,
        'has_draft', r.attempt_id IS NOT NULL, 'approved_at', r.approved_at)
      FROM public.academy_practice_attempts a
      JOIN public.academy_practice_questions q ON q.id = a.question_id AND q.lesson = 12
      LEFT JOIN public.academy_final_reviews r ON r.attempt_id = a.id
      WHERE a.program_id = target_program AND a.student_id = target_user AND a.submitted_at IS NOT NULL
      ORDER BY r.approved_at DESC NULLS LAST, a.submitted_at DESC LIMIT 1)
  );
END;
$$;
REVOKE ALL ON FUNCTION
  public.academy_practice_open(uuid),
  public.academy_my_access(uuid),
  public.academy_admin_set_dates(uuid, uuid, timestamptz, timestamptz)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
  public.academy_practice_open(uuid),
  public.academy_my_access(uuid),
  public.academy_admin_set_dates(uuid, uuid, timestamptz, timestamptz)
TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
