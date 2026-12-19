-- Auditoría del Laboratorio de Oratoria · SOLO LECTURA.
-- Ejecutar completo en Lovable Cloud (SQL editor) del proyecto de PRODUCCIÓN.
-- No modifica datos. No devuelve correos, nombres, reflexiones ni credenciales.
BEGIN READ ONLY;

-- 1. Funciones del Laboratorio instaladas (deben aparecer 4).
SELECT p.proname AS funcion, has_function_privilege('authenticated', p.oid, 'EXECUTE') AS alumnos_pueden_ejecutar
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('academy_lab_student', 'academy_lab_catalog', 'academy_lab_write', 'academy_admin_lab_review')
ORDER BY 1;

-- 2. Resumen por programa. Compara program_id con la variable ACADEMY_PROGRAM_ID del sitio.
SELECT pr.id AS program_id, pr.slug, pr.enabled,
  (SELECT count(*) FROM public.academy_lab_categories c WHERE c.program_id = pr.id) AS categorias,
  (SELECT count(*) FROM public.academy_lab_videos v WHERE v.program_id = pr.id) AS videos,
  (SELECT count(*) FROM public.academy_lab_videos v WHERE v.program_id = pr.id AND v.published) AS videos_publicados,
  (SELECT count(*) FROM public.academy_lab_videos v WHERE v.program_id = pr.id AND cardinality(v.category_ids) = 0) AS videos_sin_categoria,
  (SELECT count(*) FROM public.academy_lab_activity a WHERE a.program_id = pr.id) AS registros_de_actividad,
  (SELECT count(*) FROM public.academy_enrollments e
     JOIN public.academy_user_roles r ON r.user_id = e.student_id AND r.role = 'student'
     WHERE e.program_id = pr.id AND e.status = 'active'
       AND e.starts_at <= now() AND (e.ends_at IS NULL OR e.ends_at > now())) AS alumnos_con_acceso_vigente
FROM public.academy_programs pr
ORDER BY pr.slug;

-- 3. Estado de los 15 videos recuperados (falta = no está en la base de datos).
SELECT expected.youtube_id,
  CASE WHEN v.id IS NULL THEN 'FALTA' ELSE 'OK' END AS en_base_de_datos,
  pr.slug AS programa, v.title, v.published AS publicado, cardinality(v.category_ids) AS categorias
FROM unnest(ARRAY['xDzas4CAAfY','dnxBjoyKzD0','tZvSjCsYTX0','zszoMENOwZI','6j9gCWcFOJ0','gvBP43Znbgs',
  '5cQlgRbZltY','oC4fyNW9UGQ','6xf49Z7J5jM','biyiGxH3KYI','efa1nZSTMTY','oKhKXEz6mSU',
  'MM5X4gCnaiQ','DeulquFmPDA','DCsxANtBoIs']) AS expected(youtube_id)
LEFT JOIN public.academy_lab_videos v ON v.youtube_id = expected.youtube_id
LEFT JOIN public.academy_programs pr ON pr.id = v.program_id
ORDER BY en_base_de_datos, expected.youtube_id;

-- 4. Roles existentes (conteo, sin identificar personas).
SELECT role, count(*) FROM public.academy_user_roles GROUP BY role ORDER BY role;

ROLLBACK;
