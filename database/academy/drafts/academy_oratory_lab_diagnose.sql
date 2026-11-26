-- Solo lectura. Ejecutar el bloque completo en Lovable Cloud.
-- No devuelve correos, nombres de alumnas, reflexiones ni credenciales.
BEGIN READ ONLY;

SELECT p.id AS program_id, p.slug, p.enabled,
       (SELECT count(*) FROM public.academy_enrollments e
        JOIN public.academy_user_roles r ON r.user_id = e.student_id AND r.role = 'student'
        WHERE e.program_id = p.id AND e.status = 'active'
          AND e.starts_at <= now() AND (e.ends_at IS NULL OR e.ends_at > now())) AS current_students,
       v.id AS video_id, v.title, v.published,
       cardinality(v.category_ids) AS assigned_categories,
       (SELECT count(*) FROM public.academy_lab_categories c
        WHERE c.program_id = p.id AND c.id = ANY(v.category_ids)) AS matching_categories
FROM public.academy_programs p
LEFT JOIN public.academy_lab_videos v ON v.program_id = p.id AND v.youtube_id = 'MM5X4gCnaiQ'
ORDER BY p.slug;

SELECT p.oid::regprocedure AS signature, p.prosecdef AS security_definer,
       pg_get_userbyid(p.proowner) AS function_owner,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated_execute,
       has_function_privilege('anon', p.oid, 'EXECUTE') AS anonymous_execute,
       pg_get_functiondef(p.oid) AS installed_definition
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('academy_lab_catalog', 'academy_lab_student', 'academy_lab_write')
ORDER BY p.oid::regprocedure::text;

SELECT c.relname, c.relrowsecurity AS rls, c.relforcerowsecurity AS force_rls,
       pg_get_userbyid(c.relowner) AS table_owner,
       has_table_privilege('authenticated', c.oid, 'SELECT') AS authenticated_direct_select
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('academy_lab_categories', 'academy_lab_videos', 'academy_lab_activity');

-- Prueba de lectura con el rol de la aplicación. Solo devuelve si aparece el video.
-- Toma como programa el de la fila del video. Compáralo con ACADEMY_PROGRAM_ID.
DO $probe$
DECLARE
  lab_program uuid;
  account uuid;
  claim text;
  admin_view boolean;
  result jsonb;
BEGIN
  SELECT program_id INTO lab_program FROM public.academy_lab_videos
  WHERE youtube_id = 'MM5X4gCnaiQ' GROUP BY program_id HAVING count(*) = 1
  ORDER BY program_id LIMIT 1;
  IF lab_program IS NULL THEN
    RAISE NOTICE 'Prueba RPC omitida: el video no existe.';
    RETURN;
  END IF;

  FOREACH admin_view IN ARRAY ARRAY[true, false] LOOP
    IF admin_view THEN
      SELECT r.user_id INTO account FROM public.academy_user_roles r
      WHERE r.role = 'admin' ORDER BY r.user_id LIMIT 1;
    ELSE
      SELECT e.student_id INTO account FROM public.academy_enrollments e
      JOIN public.academy_user_roles r ON r.user_id = e.student_id AND r.role = 'student'
      WHERE e.program_id = lab_program AND e.status = 'active'
        AND e.starts_at <= now() AND (e.ends_at IS NULL OR e.ends_at > now())
      ORDER BY e.student_id LIMIT 1;
    END IF;

    IF account IS NULL THEN
      RAISE NOTICE 'Prueba RPC omitida, admin_view=%: no hay cuenta elegible.', admin_view;
      CONTINUE;
    END IF;
    claim := jsonb_build_object('sub', account, 'role', 'authenticated')::text;
    BEGIN
      PERFORM set_config('request.jwt.claim.sub', account::text, true);
      PERFORM set_config('request.jwt.claims', claim, true);
      EXECUTE 'SET LOCAL ROLE authenticated';
      result := public.academy_lab_catalog(lab_program, admin_view);
      EXECUTE 'RESET ROLE';
      RAISE NOTICE 'RPC admin_view=% program_id=% tipo_videos=% video_visible=%',
        admin_view, lab_program, jsonb_typeof(result->'videos'),
        COALESCE((result->'videos') @> '[{"youtube_id":"MM5X4gCnaiQ"}]'::jsonb, false);
    EXCEPTION WHEN OTHERS THEN
      EXECUTE 'RESET ROLE';
      RAISE NOTICE 'RPC admin_view=% program_id=% SQLSTATE=% error=%', admin_view, lab_program, SQLSTATE, SQLERRM;
    END;
  END LOOP;
END;
$probe$;

ROLLBACK;
