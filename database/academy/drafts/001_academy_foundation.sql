-- DRAFT ONLY: not applied. Requires PostgreSQL and the auth provider's
-- auth.users, auth.uid(), anon, authenticated and service_role definitions.
BEGIN;

CREATE TYPE public.academy_role AS ENUM ('admin', 'instructor', 'student');
CREATE TYPE public.academy_enrollment_status AS ENUM ('active', 'suspended', 'revoked');

CREATE TABLE public.academy_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (length(btrim(full_name)) > 0),
  preferred_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.academy_profiles TO authenticated;
GRANT UPDATE (full_name, preferred_name) ON public.academy_profiles TO authenticated;
GRANT ALL ON public.academy_profiles TO service_role;
ALTER TABLE public.academy_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.academy_user_roles (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.academy_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);
-- Role changes are privileged operations, never direct browser writes.
GRANT SELECT ON public.academy_user_roles TO authenticated;
GRANT ALL ON public.academy_user_roles TO service_role;
ALTER TABLE public.academy_user_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.academy_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (length(btrim(slug)) > 0),
  title text NOT NULL CHECK (length(btrim(title)) > 0),
  enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_programs TO authenticated;
GRANT ALL ON public.academy_programs TO service_role;
ALTER TABLE public.academy_programs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.academy_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE RESTRICT,
  status public.academy_enrollment_status NOT NULL DEFAULT 'suspended',
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, program_id),
  CHECK (ends_at IS NULL OR ends_at > starts_at)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_enrollments TO authenticated;
GRANT ALL ON public.academy_enrollments TO service_role;
ALTER TABLE public.academy_enrollments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.academy_instructor_assignments (
  enrollment_id uuid NOT NULL REFERENCES public.academy_enrollments(id) ON DELETE CASCADE,
  instructor_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (enrollment_id, instructor_id)
);
GRANT SELECT, INSERT, DELETE ON public.academy_instructor_assignments TO authenticated;
GRANT ALL ON public.academy_instructor_assignments TO service_role;
ALTER TABLE public.academy_instructor_assignments ENABLE ROW LEVEL SECURITY;

-- Explicitly exclude anonymous users and accidental default privileges.
REVOKE ALL ON public.academy_profiles, public.academy_user_roles,
  public.academy_programs, public.academy_enrollments,
  public.academy_instructor_assignments FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE ON public.academy_user_roles FROM authenticated;

CREATE INDEX academy_enrollments_program_idx ON public.academy_enrollments(program_id);
CREATE INDEX academy_assignments_instructor_idx ON public.academy_instructor_assignments(instructor_id, enrollment_id);

-- SECURITY DEFINER helpers avoid recursive policies. They use only the
-- caller's verified identity, not caller-supplied user IDs or editable metadata.
CREATE FUNCTION public.academy_is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.academy_user_roles
    WHERE user_id = auth.uid() AND role = 'admin');
$$;

CREATE FUNCTION public.academy_can_view_enrollment(target_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.academy_enrollments e
    JOIN public.academy_programs p ON p.id = e.program_id AND p.enabled
    WHERE e.id = target_id AND e.status = 'active'
      AND e.starts_at <= now() AND (e.ends_at IS NULL OR e.ends_at > now())
      AND (
        (e.student_id = auth.uid() AND EXISTS (
          SELECT 1 FROM public.academy_user_roles r WHERE r.user_id = auth.uid() AND r.role = 'student'))
        OR (EXISTS (SELECT 1 FROM public.academy_user_roles r
              WHERE r.user_id = auth.uid() AND r.role = 'instructor')
          AND EXISTS (SELECT 1 FROM public.academy_instructor_assignments a
              WHERE a.enrollment_id = e.id AND a.instructor_id = auth.uid()))
      )
  );
$$;

CREATE FUNCTION public.academy_can_view_student(target_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.academy_enrollments e
    WHERE e.student_id = target_user AND public.academy_can_view_enrollment(e.id));
$$;

CREATE FUNCTION public.academy_can_access_program(target_program uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.academy_enrollments e
    WHERE e.program_id = target_program AND public.academy_can_view_enrollment(e.id));
$$;

REVOKE ALL ON FUNCTION public.academy_is_admin(),
  public.academy_can_view_enrollment(uuid), public.academy_can_view_student(uuid),
  public.academy_can_access_program(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_is_admin(),
  public.academy_can_view_enrollment(uuid), public.academy_can_view_student(uuid),
  public.academy_can_access_program(uuid) TO authenticated, service_role;

-- Enforce role consistency even for privileged inserts or administrator actions.
CREATE FUNCTION public.academy_validate_relationship_role() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_TABLE_NAME = 'academy_enrollments' THEN
    IF NOT EXISTS (SELECT 1 FROM public.academy_user_roles
      WHERE user_id = NEW.student_id AND role = 'student') THEN
      RAISE EXCEPTION 'Enrollment requires student role' USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NOT EXISTS (SELECT 1 FROM public.academy_user_roles
      WHERE user_id = NEW.instructor_id AND role = 'instructor') THEN
      RAISE EXCEPTION 'Assignment requires instructor role' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.academy_validate_relationship_role() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER academy_enrollment_role_check BEFORE INSERT OR UPDATE
  ON public.academy_enrollments FOR EACH ROW EXECUTE FUNCTION public.academy_validate_relationship_role();
CREATE TRIGGER academy_assignment_role_check BEFORE INSERT OR UPDATE
  ON public.academy_instructor_assignments FOR EACH ROW EXECUTE FUNCTION public.academy_validate_relationship_role();

CREATE POLICY academy_profiles_read ON public.academy_profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin() OR public.academy_can_view_student(user_id));
CREATE POLICY academy_profiles_update ON public.academy_profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin())
  WITH CHECK (user_id = auth.uid() OR public.academy_is_admin());
CREATE POLICY academy_profiles_insert ON public.academy_profiles FOR INSERT TO authenticated
  WITH CHECK (public.academy_is_admin());
CREATE POLICY academy_profiles_delete ON public.academy_profiles FOR DELETE TO authenticated
  USING (public.academy_is_admin());

CREATE POLICY academy_roles_read ON public.academy_user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin());
-- Deliberately no role-write policies for authenticated users, including admins.

CREATE POLICY academy_programs_read ON public.academy_programs FOR SELECT TO authenticated
  USING (public.academy_is_admin() OR public.academy_can_access_program(id));
CREATE POLICY academy_programs_manage ON public.academy_programs FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

-- Students may read their own enrollment status even when access is blocked;
-- this exposes no program content and lets the future UI explain suspension.
CREATE POLICY academy_enrollments_read ON public.academy_enrollments FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.academy_is_admin() OR public.academy_can_view_enrollment(id));
CREATE POLICY academy_enrollments_manage ON public.academy_enrollments FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

CREATE POLICY academy_assignments_read ON public.academy_instructor_assignments FOR SELECT TO authenticated
  USING (public.academy_is_admin() OR (instructor_id = auth.uid() AND public.academy_can_view_enrollment(enrollment_id)));
CREATE POLICY academy_assignments_insert ON public.academy_instructor_assignments FOR INSERT TO authenticated
  WITH CHECK (public.academy_is_admin());
CREATE POLICY academy_assignments_delete ON public.academy_instructor_assignments FOR DELETE TO authenticated
  USING (public.academy_is_admin());

COMMIT;