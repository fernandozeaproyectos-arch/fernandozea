-- Pega TODO este texto en el editor SQL de Lovable Cloud y ejecútalo una sola vez.
-- Incluye la migración 0009 (Coach: 12 análisis al mes en autodidacta) y la 0010 (examen final).
-- Se puede volver a ejecutar sin problema: si algo falla, no se aplica nada.
BEGIN;
-- Coach Interactivo: la modalidad autodidacta pasa de 8 a 12 análisis al mes
-- (una entrega por clase y práctica extra). La mentoría conserva 20 y el administrador 20.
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
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM public.academy_coach_reports r
      WHERE r.student_id = auth.uid() AND r.program_id = target_program AND r.created_at >= month_start
        AND (r.completed_at IS NOT NULL OR r.created_at > now() - interval '10 minutes')),
    allowance,
    (month_start AT TIME ZONE 'America/Mexico_City' + interval '1 month') AT TIME ZONE 'America/Mexico_City';
END;
$$;

NOTIFY pgrst, 'reload schema';

-- Final exam: the class 12 delivery is one full take of 4 to 8 minutes. The Coach Interactivo prepares
-- a draft dictamen; the instructor reviews it, adjusts it and approves it. The student only sees it once
-- approved. Neither the audio nor the transcript is stored: only the dictamen.
ALTER TABLE public.academy_practice_attempts
  DROP CONSTRAINT IF EXISTS academy_practice_attempts_duration_seconds_check;
ALTER TABLE public.academy_practice_attempts
  ADD CONSTRAINT academy_practice_attempts_duration_seconds_check CHECK (duration_seconds BETWEEN 1 AND 480);

CREATE TABLE IF NOT EXISTS public.academy_final_reviews (
  attempt_id uuid PRIMARY KEY REFERENCES public.academy_practice_attempts(id) ON DELETE CASCADE,
  draft jsonb NOT NULL CHECK (jsonb_typeof(draft) = 'object' AND pg_column_size(draft) <= 60000),
  created_at timestamptz NOT NULL DEFAULT now(),
  published jsonb CHECK (published IS NULL OR (jsonb_typeof(published) = 'object' AND pg_column_size(published) <= 60000)),
  approved_at timestamptz,
  approved_by uuid,
  CHECK ((approved_at IS NULL) = (published IS NULL))
);
ALTER TABLE public.academy_final_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_final_reviews FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.academy_final_reviews TO service_role;
CREATE OR REPLACE FUNCTION public.academy_practice_submit(target_program uuid, target_attempt uuid, seconds integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.academy_practice_attempts a SET submitted_at=now(),duration_seconds=seconds
  FROM public.academy_practice_questions q
  WHERE a.id=target_attempt AND a.student_id=auth.uid() AND a.program_id=target_program
    AND q.id=a.question_id AND q.lesson IN (SELECT public.academy_my_lessons(target_program))
    AND a.submitted_at IS NULL
    AND seconds BETWEEN 1 AND CASE WHEN q.lesson = 12 THEN 480 ELSE 180 END
    AND EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id='academy-recordings' AND o.name=a.id::text
      AND COALESCE(o.metadata->>'mimetype','') IN ('video/webm','video/mp4','video/quicktime'));
  IF NOT FOUND AND NOT EXISTS (
    SELECT 1 FROM public.academy_practice_attempts a WHERE a.id=target_attempt AND a.program_id=target_program
    AND a.student_id=auth.uid() AND a.submitted_at IS NOT NULL
  ) THEN RAISE EXCEPTION 'Recording unavailable' USING ERRCODE='22023'; END IF;
END;
$$;

-- The student sees whether a dictamen exists and, once approved, the dictamen itself.
CREATE OR REPLACE FUNCTION public.academy_final_review(target_program uuid)
RETURNS TABLE (attempt_id uuid, has_draft boolean, approved_at timestamptz, published jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT a.id, r.attempt_id IS NOT NULL, r.approved_at, r.published
  FROM public.academy_practice_attempts a
  JOIN public.academy_practice_questions q ON q.id = a.question_id AND q.lesson = 12
  LEFT JOIN public.academy_final_reviews r ON r.attempt_id = a.id
  WHERE a.program_id = target_program AND a.student_id = auth.uid() AND a.submitted_at IS NOT NULL
  ORDER BY a.submitted_at DESC
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_final_reviews(target_program uuid)
RETURNS TABLE (attempt_id uuid, draft jsonb, published jsonb, approved_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT r.attempt_id, r.draft, r.published, r.approved_at
  FROM public.academy_final_reviews r JOIN public.academy_practice_attempts a ON a.id = r.attempt_id
  WHERE a.program_id = target_program;
END;
$$;

-- Approving grades the delivery with the instructor's scores and publishes the reviewed dictamen.
-- Without an AI draft (the analysis failed), the instructor's own dictamen is published.
CREATE OR REPLACE FUNCTION public.academy_admin_final_approve(target_program uuid, target_attempt uuid, payload jsonb,
  ratings smallint[], notes text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  IF payload IS NULL OR jsonb_typeof(payload) <> 'object' OR ratings IS NULL THEN
    RAISE EXCEPTION 'Dictamen required' USING ERRCODE = '22023';
  END IF;
  UPDATE public.academy_practice_attempts a SET scores = ratings, feedback = notes, graded_at = now()
  FROM public.academy_practice_questions q
  WHERE a.id = target_attempt AND a.program_id = target_program AND a.submitted_at IS NOT NULL
    AND q.id = a.question_id AND q.lesson = 12;
  IF NOT FOUND THEN RAISE EXCEPTION 'Final exam unavailable' USING ERRCODE = '22023'; END IF;
  INSERT INTO public.academy_final_reviews (attempt_id, draft, published, approved_at, approved_by)
  VALUES (target_attempt, payload, payload, now(), auth.uid())
  ON CONFLICT (attempt_id) DO UPDATE
    SET published = excluded.published, approved_at = excluded.approved_at, approved_by = excluded.approved_by;
END;
$$;

-- The student record shows the final exam so the diploma is issued only after the approval.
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
REVOKE ALL ON FUNCTION public.academy_final_review(uuid), public.academy_admin_final_reviews(uuid),
  public.academy_admin_final_approve(uuid, uuid, jsonb, smallint[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_final_review(uuid), public.academy_admin_final_reviews(uuid),
  public.academy_admin_final_approve(uuid, uuid, jsonb, smallint[], text) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
