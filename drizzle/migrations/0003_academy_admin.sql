CREATE TABLE public.academy_question_edits (
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  source_version text NOT NULL CHECK (length(source_version) BETWEEN 1 AND 128),
  unit_id text NOT NULL CHECK (length(unit_id) BETWEEN 1 AND 100),
  field_key text NOT NULL CHECK (length(field_key) BETWEEN 1 AND 180),
  label text NOT NULL CHECK (length(btrim(label)) BETWEEN 1 AND 1000),
  response_type text NOT NULL CHECK (response_type IN ('original', 'text', 'yes-no', 'scale')),
  hidden boolean NOT NULL DEFAULT false,
  PRIMARY KEY (program_id, source_version, unit_id, field_key)
);
--> statement-breakpoint
ALTER TABLE public.academy_question_edits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_question_edits FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
CREATE FUNCTION public.academy_admin_applicants(target_program uuid)
RETURNS TABLE (id uuid, email text, full_name text, confirmed boolean, registered_at timestamptz, status text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT u.id, u.email::text, p.full_name, u.email_confirmed_at IS NOT NULL, u.created_at,
    CASE WHEN e.id IS NULL THEN 'pending'
      WHEN e.status = 'active' AND e.ends_at <= now() THEN 'expired'
      WHEN e.status = 'active' AND e.starts_at > now() THEN 'scheduled'
      ELSE e.status::text END
  FROM auth.users u
  JOIN public.academy_profiles p ON p.user_id = u.id
  LEFT JOIN public.academy_enrollments e ON e.student_id = u.id AND e.program_id = target_program
  WHERE u.email IS NOT NULL
    AND (u.raw_user_meta_data->>'academy_application' = 'true' OR e.id IS NOT NULL)
    AND NOT EXISTS (SELECT 1 FROM public.academy_user_roles r WHERE r.user_id = u.id AND r.role IN ('admin', 'instructor'))
  ORDER BY (e.id IS NOT NULL), u.created_at DESC;
END;
$$;
--> statement-breakpoint
CREATE FUNCTION public.academy_admin_set_access(target_program uuid, target_user uuid, decision text)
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
  INSERT INTO public.academy_enrollments (student_id, program_id, status)
    VALUES (target_user, target_program, decision::public.academy_enrollment_status)
  ON CONFLICT (student_id, program_id) DO UPDATE
    SET status = excluded.status,
        starts_at = CASE WHEN decision = 'active' THEN now() ELSE public.academy_enrollments.starts_at END,
        ends_at = CASE WHEN decision = 'active' THEN NULL ELSE public.academy_enrollments.ends_at END
  WHERE NOT (
    decision = 'active' AND public.academy_enrollments.status = 'active'
    AND public.academy_enrollments.starts_at <= now()
    AND (public.academy_enrollments.ends_at IS NULL OR public.academy_enrollments.ends_at > now())
  );
END;
$$;
--> statement-breakpoint
CREATE FUNCTION public.academy_read_question_edits(target_program uuid, target_source text)
RETURNS SETOF public.academy_question_edits LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT q.* FROM public.academy_question_edits q
  WHERE q.program_id = target_program AND q.source_version = target_source
    AND (public.academy_is_admin() OR public.academy_can_access_program(target_program))
  ORDER BY q.unit_id, q.field_key;
$$;
--> statement-breakpoint
CREATE FUNCTION public.academy_admin_write_question(
  target_program uuid, target_source text, target_unit text, target_key text,
  question_label text, question_type text, question_hidden boolean, reset_question boolean
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  IF reset_question THEN
    DELETE FROM public.academy_question_edits q WHERE q.program_id = target_program
      AND q.source_version = target_source AND q.unit_id = target_unit AND q.field_key = target_key;
  ELSE
    INSERT INTO public.academy_question_edits (program_id, source_version, unit_id, field_key, label, response_type, hidden)
      VALUES (target_program, target_source, target_unit, target_key, btrim(question_label), question_type, question_hidden)
    ON CONFLICT (program_id, source_version, unit_id, field_key) DO UPDATE
      SET label = excluded.label, response_type = excluded.response_type, hidden = excluded.hidden;
  END IF;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION
  public.academy_admin_applicants(uuid),
  public.academy_admin_set_access(uuid, uuid, text),
  public.academy_read_question_edits(uuid, text),
  public.academy_admin_write_question(uuid, text, text, text, text, text, boolean, boolean)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
  public.academy_admin_applicants(uuid),
  public.academy_admin_set_access(uuid, uuid, text),
  public.academy_read_question_edits(uuid, text),
  public.academy_admin_write_question(uuid, text, text, text, text, text, boolean, boolean)
TO authenticated;
