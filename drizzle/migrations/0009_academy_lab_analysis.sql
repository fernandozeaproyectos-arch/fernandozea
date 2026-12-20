-- Laboratorio de Oratoria: análisis profesional de cada video.
-- Lo redacta la administración (con un borrador opcional generado por IA que siempre se revisa) y
-- solo se muestra a estudiantes e instructores cuando se publica. Los datos existentes no cambian.
ALTER TABLE public.academy_lab_videos
  ADD COLUMN IF NOT EXISTS analysis jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(analysis) = 'object' AND pg_column_size(analysis) <= 30000),
  ADD COLUMN IF NOT EXISTS analysis_published boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS analysis_updated_at timestamptz;

-- Igual que la versión instalada (acceso compartido); fuera de la vista administrativa, un análisis
-- sin publicar no sale de la base de datos.
CREATE OR REPLACE FUNCTION public.academy_lab_catalog(target_program uuid, admin_view boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF (CASE WHEN admin_view IS TRUE THEN NOT public.academy_is_admin()
          ELSE NOT (public.academy_lab_student(target_program) OR public.academy_lab_instructor()) END)
  THEN RAISE EXCEPTION 'Lab access denied' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'categories', COALESCE((SELECT jsonb_agg(to_jsonb(c) - 'program_id' ORDER BY c.sort_order, c.name, c.id)
      FROM public.academy_lab_categories c WHERE c.program_id = target_program), '[]'),
    'videos', COALESCE((SELECT jsonb_agg(
        CASE WHEN admin_view IS TRUE OR v.analysis_published
          THEN to_jsonb(v) - 'program_id'
          ELSE to_jsonb(v) - 'program_id' - 'analysis' END
        ORDER BY v.featured DESC, v.sort_order, v.title, v.id)
      FROM public.academy_lab_videos v WHERE v.program_id = target_program AND (admin_view IS TRUE OR v.published)), '[]'),
    'activity', COALESCE((SELECT jsonb_agg(to_jsonb(a) - 'program_id' - 'student_id')
      FROM public.academy_lab_activity a
      JOIN public.academy_lab_videos v ON v.program_id = a.program_id AND v.id = a.video_id
      WHERE admin_view IS NOT TRUE AND a.program_id = target_program AND a.student_id = auth.uid() AND v.published), '[]')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_lab_analysis(
  target_program uuid, target_video uuid, value jsonb, publish boolean
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  saved public.academy_lab_videos;
BEGIN
  IF NOT public.academy_is_admin() THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  IF value IS NULL OR jsonb_typeof(value) <> 'object' THEN
    RAISE EXCEPTION 'Invalid analysis' USING ERRCODE = '22023';
  END IF;
  IF publish AND (value = '{}'::jsonb OR coalesce(btrim(value->>'verdict'), '') = '') THEN
    RAISE EXCEPTION 'Empty analysis' USING ERRCODE = '22023';
  END IF;
  UPDATE public.academy_lab_videos
  SET analysis = value, analysis_published = coalesce(publish, false), analysis_updated_at = now()
  WHERE program_id = target_program AND id = target_video
  RETURNING * INTO saved;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown video' USING ERRCODE = '22023'; END IF;
  RETURN jsonb_build_object('ok', true, 'analysis_published', saved.analysis_published);
END;
$$;

REVOKE ALL ON FUNCTION public.academy_lab_catalog(uuid, boolean),
  public.academy_admin_lab_analysis(uuid, uuid, jsonb, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_lab_catalog(uuid, boolean),
  public.academy_admin_lab_analysis(uuid, uuid, jsonb, boolean) TO authenticated;
NOTIFY pgrst, 'reload schema';
