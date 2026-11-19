CREATE FUNCTION public.academy_admin_answers(target_program uuid, target_user uuid)
RETURNS TABLE (unit_id text, field_key text, value text, updated_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.academy_admin_applicants(target_program) a WHERE a.id = target_user
  ) THEN
    RAISE EXCEPTION 'Applicant unavailable' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT a.unit_id, a.field_key, a.value, a.updated_at
  FROM public.academy_answers a
  WHERE a.user_id = target_user AND (a.unit_id = 'perfil-participante' OR btrim(a.value) <> '')
  ORDER BY a.unit_id, a.updated_at DESC, a.field_key;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.academy_admin_answers(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_admin_answers(uuid, uuid) TO authenticated;

NOTIFY pgrst, 'reload schema';
