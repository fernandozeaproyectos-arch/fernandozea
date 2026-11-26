-- Consulta de solo lectura para Supabase SQL Editor.
WITH dependencies AS (
  SELECT
    to_regclass('public.academy_programs') IS NOT NULL
      AND to_regclass('public.academy_profiles') IS NOT NULL
      AND to_regclass('public.academy_user_roles') IS NOT NULL
      AND to_regclass('public.academy_enrollments') IS NOT NULL AS campus_tables,
    to_regprocedure('auth.uid()') IS NOT NULL
      AND to_regprocedure('public.academy_is_admin()') IS NOT NULL
      AND to_regprocedure('public.academy_can_view_enrollment(uuid)') IS NOT NULL
      AND to_regprocedure('public.academy_admin_applicants(uuid)') IS NOT NULL AS campus_functions,
    to_regrole('anon') IS NOT NULL AND to_regrole('authenticated') IS NOT NULL AS supabase_roles,
    to_regclass('public.academy_lab_categories') IS NULL
      AND to_regclass('public.academy_lab_videos') IS NULL
      AND to_regclass('public.academy_lab_activity') IS NULL
      AND to_regprocedure('public.academy_lab_student(uuid)') IS NULL
      AND to_regprocedure('public.academy_lab_catalog(uuid,boolean)') IS NULL
      AND to_regprocedure('public.academy_admin_lab_review(uuid,uuid)') IS NULL
      AND to_regprocedure('public.academy_lab_write(uuid,jsonb)') IS NULL AS no_lab_collisions
)
SELECT *, campus_tables AND campus_functions AND supabase_roles AND no_lab_collisions
  AS ready_for_migration
FROM dependencies;
