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
