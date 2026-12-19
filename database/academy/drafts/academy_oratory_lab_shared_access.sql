-- Laboratorio de Oratoria compartido por todos los cursos.
-- Aplicar DESPUÉS de academy_oratory_lab.sql. No crea tablas, no mueve ni borra datos:
-- los videos, categorías y actividad siguen en su programa actual ("casa" del Laboratorio).
-- Solo cambia quién puede leer:
--   * alumnas/os con una inscripción vigente en CUALQUIER curso habilitado: ver, reproducir,
--     favoritos, historial y reflexiones (como hoy);
--   * instructores: ver el catálogo publicado y revisar la actividad de sus alumnas/os asignados;
--   * administradores: sin cambios (edición completa y revisión de todas las cuentas).
BEGIN;

-- Alumna/o con cualquier inscripción vigente. Se conserva la firma para no tocar el servidor.
CREATE OR REPLACE FUNCTION public.academy_lab_student(target_program uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.academy_programs WHERE id = target_program)
    AND EXISTS (
      SELECT 1 FROM public.academy_enrollments e
      JOIN public.academy_user_roles r ON r.user_id = e.student_id AND r.role = 'student'
      WHERE e.student_id = auth.uid()
        AND public.academy_can_view_enrollment(e.id)
    );
$$;

CREATE OR REPLACE FUNCTION public.academy_lab_instructor()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.academy_user_roles WHERE user_id = auth.uid() AND role = 'instructor'
  );
$$;

-- Igual que la versión instalada, salvo la condición de acceso de la vista no administrativa.
CREATE OR REPLACE FUNCTION public.academy_lab_catalog(target_program uuid, admin_view boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF (CASE WHEN admin_view IS TRUE THEN NOT public.academy_is_admin()
          ELSE NOT (public.academy_lab_student(target_program) OR public.academy_lab_instructor()) END)
  THEN RAISE EXCEPTION 'Lab access denied' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'categories', COALESCE((SELECT jsonb_agg(to_jsonb(c) - 'program_id' ORDER BY c.sort_order, c.name, c.id)
      FROM public.academy_lab_categories c WHERE c.program_id = target_program), '[]'),
    'videos', COALESCE((SELECT jsonb_agg(to_jsonb(v) - 'program_id' ORDER BY v.featured DESC, v.sort_order, v.title, v.id)
      FROM public.academy_lab_videos v WHERE v.program_id = target_program AND (admin_view IS TRUE OR v.published)), '[]'),
    'activity', COALESCE((SELECT jsonb_agg(to_jsonb(a) - 'program_id' - 'student_id')
      FROM public.academy_lab_activity a
      JOIN public.academy_lab_videos v ON v.program_id = a.program_id AND v.id = a.video_id
      WHERE admin_view IS NOT TRUE AND a.program_id = target_program AND a.student_id = auth.uid() AND v.published), '[]')
  );
END;
$$;

-- Administradores: cualquier cuenta. Instructores: solo alumnas/os de inscripciones que tienen asignadas.
CREATE OR REPLACE FUNCTION public.academy_admin_lab_review(target_program uuid, target_student uuid)
RETURNS TABLE(video_id uuid, title text, viewed_at timestamptz, favorite boolean, reflection text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT (public.academy_is_admin()
          OR (public.academy_lab_instructor() AND public.academy_can_view_student(target_student))) THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT a.video_id, v.title, a.viewed_at, a.favorite, a.reflection
  FROM public.academy_lab_activity a
  JOIN public.academy_lab_videos v ON v.program_id = a.program_id AND v.id = a.video_id
  WHERE a.program_id = target_program AND a.student_id = target_student
    AND (a.viewed_at IS NOT NULL OR a.favorite OR a.reflection <> '')
  ORDER BY a.viewed_at DESC NULLS LAST, v.title;
END;
$$;

REVOKE ALL ON FUNCTION public.academy_lab_student(uuid), public.academy_lab_instructor(),
  public.academy_lab_catalog(uuid, boolean), public.academy_admin_lab_review(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_lab_catalog(uuid, boolean),
  public.academy_admin_lab_review(uuid, uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
