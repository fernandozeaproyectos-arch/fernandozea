-- Laboratorio de Retórica e Impacto: pegar completo en el editor SQL de Lovable Cloud y ejecutar.
-- Solo agrega tablas y funciones nuevas; se puede ejecutar más de una vez. Si aparece un aviso de
-- «DELETE», viene de «ON DELETE CASCADE» y de borrar frases del propio repertorio del alumno.
BEGIN;
-- Laboratorio de Retórica e Impacto. Additive only: new tables and functions, nothing existing changes.
-- Base content (56 fichas and the exercise banks) ships with the site; the database keeps each student's
-- progress, activity, repertoire and profile, the instructor's reviews and assignments, and the
-- administrator's own content (new items, edits and deactivations). Recordings are never uploaded.
-- Every table is private (RLS on, no grants): access goes through the functions below, which check
-- auth.uid() and the existing roles.
CREATE TABLE IF NOT EXISTS public.academy_rhetoric_profiles (
  student_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  profile text NOT NULL DEFAULT 'general' CHECK (profile IN ('general','certamen','liderazgo','empresarial',
    'comercial','interpersonal','conferencias','medios','digital')),
  goal text CHECK (goal IS NULL OR char_length(goal) <= 300),
  diagnostic jsonb CHECK (diagnostic IS NULL OR (jsonb_typeof(diagnostic) = 'object' AND pg_column_size(diagnostic) <= 20000)),
  final_report jsonb CHECK (final_report IS NULL OR (jsonb_typeof(final_report) = 'object' AND pg_column_size(final_report) <= 40000)),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- One row per student and resource: counters from which the six states are derived (see rhetoric-progress.ts).
CREATE TABLE IF NOT EXISTS public.academy_rhetoric_progress (
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id text NOT NULL CHECK (resource_id ~ '^[a-z0-9-]{2,60}$'),
  explored_at timestamptz,
  identify_ok integer NOT NULL DEFAULT 0 CHECK (identify_ok >= 0),
  identify_total integer NOT NULL DEFAULT 0 CHECK (identify_total >= identify_ok),
  written integer NOT NULL DEFAULT 0 CHECK (written >= 0),
  oral integer NOT NULL DEFAULT 0 CHECK (oral >= 0),
  applied_days integer NOT NULL DEFAULT 0 CHECK (applied_days >= 0),
  applied_last date,
  mastery_days integer NOT NULL DEFAULT 0 CHECK (mastery_days >= 0),
  mastery_last date,
  teacher_level smallint CHECK (teacher_level IS NULL OR teacher_level IN (5, 6)),
  teacher_at timestamptz,
  box smallint NOT NULL DEFAULT 0 CHECK (box BETWEEN 0 AND 5),
  due_on date,
  last_practiced_at timestamptz,
  PRIMARY KEY (student_id, resource_id)
);

CREATE TABLE IF NOT EXISTS public.academy_rhetoric_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('conoce','identifica','transforma','construye','improvisa','domina',
    'fundamentos','detectives','ruleta','fabrica','batalla','presion','discurso','combinacion','ideas',
    'antes-despues','reto','diagnostico','final')),
  resource_ids text[] NOT NULL DEFAULT '{}' CHECK (cardinality(resource_ids) <= 8),
  payload jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(payload) = 'object' AND pg_column_size(payload) <= 20000),
  seconds integer NOT NULL DEFAULT 0 CHECK (seconds BETWEEN 0 AND 7200),
  correct smallint CHECK (correct IS NULL OR correct >= 0),
  total smallint CHECK (total IS NULL OR (total > 0 AND total <= 100 AND correct <= total)),
  self_scores smallint[] CHECK (self_scores IS NULL OR (cardinality(self_scores) = 4
    AND 1 <= ALL (self_scores) AND 4 >= ALL (self_scores))),
  assignment_id uuid,
  teacher_scores smallint[] CHECK (teacher_scores IS NULL OR (cardinality(teacher_scores) = 12
    AND 0 <= ALL (teacher_scores) AND 4 >= ALL (teacher_scores))),
  teacher_feedback text CHECK (teacher_feedback IS NULL OR char_length(teacher_feedback) <= 3000),
  reviewed_at timestamptz,
  reviewed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academy_rhetoric_activity_student ON public.academy_rhetoric_activity (student_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.academy_rhetoric_repertoire (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id text CHECK (resource_id IS NULL OR resource_id ~ '^[a-z0-9-]{2,60}$'),
  text text NOT NULL CHECK (char_length(btrim(text)) BETWEEN 3 AND 600),
  note text CHECK (note IS NULL OR char_length(note) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academy_rhetoric_repertoire_student ON public.academy_rhetoric_repertoire (student_id, created_at DESC);

-- Activities assigned by the instructor (to one student or to everyone in the program) and the
-- administrator's daily and weekly challenges.
CREATE TABLE IF NOT EXISTS public.academy_rhetoric_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  student_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('ejercicio','reto-diario','reto-semanal')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 160),
  instructions text NOT NULL DEFAULT '' CHECK (char_length(instructions) <= 2000),
  resource_ids text[] NOT NULL DEFAULT '{}' CHECK (cardinality(resource_ids) <= 8),
  starts_on date NOT NULL DEFAULT CURRENT_DATE,
  due_on date,
  active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (due_on IS NULL OR due_on >= starts_on)
);

-- Content added or edited from the administrator panel. An id equal to a base item replaces it (or hides it
-- when inactive); any other id adds a new item.
CREATE TABLE IF NOT EXISTS public.academy_rhetoric_content (
  id text NOT NULL CHECK (id ~ '^[a-z0-9-]{2,60}$'),
  kind text NOT NULL CHECK (kind IN ('recurso','tema','presion','argumento','combinacion','discurso',
    'detective','fabrica','idea')),
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object' AND pg_column_size(data) <= 60000),
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL,
  PRIMARY KEY (kind, id)
);

ALTER TABLE public.academy_rhetoric_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_rhetoric_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_rhetoric_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_rhetoric_repertoire ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_rhetoric_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_rhetoric_content ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_rhetoric_profiles, public.academy_rhetoric_progress, public.academy_rhetoric_activity,
  public.academy_rhetoric_repertoire, public.academy_rhetoric_assignments, public.academy_rhetoric_content
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.academy_rhetoric_profiles, public.academy_rhetoric_progress, public.academy_rhetoric_activity,
  public.academy_rhetoric_repertoire, public.academy_rhetoric_assignments, public.academy_rhetoric_content
  TO service_role;
--> statement-breakpoint

-- Who may train: the laboratory is shared by every course, so anyone with an active enrollment in any
-- enabled program (including the Club de Oratoria), and the administrator. target_program only scopes
-- the assignments and the instructor's lists.
CREATE OR REPLACE FUNCTION public.academy_rhetoric_member(target_program uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT auth.uid() IS NOT NULL AND (public.academy_is_admin() OR EXISTS (
    SELECT 1 FROM public.academy_enrollments e
    WHERE e.student_id = auth.uid() AND public.academy_can_view_enrollment(e.id)))
$$;

-- Who may teach a student: the administrator, or an instructor assigned to that student.
CREATE OR REPLACE FUNCTION public.academy_rhetoric_can_teach(target_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.academy_is_admin() OR (
    EXISTS (SELECT 1 FROM public.academy_user_roles r WHERE r.user_id = auth.uid() AND r.role = 'instructor')
    AND public.academy_can_view_student(target_user))
$$;

CREATE OR REPLACE FUNCTION public.academy_rhetoric_snapshot(target_user uuid, target_program uuid, activity_limit integer)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'profile', (SELECT jsonb_build_object('profile', p.profile, 'goal', p.goal, 'diagnostic', p.diagnostic,
        'final_report', p.final_report) FROM public.academy_rhetoric_profiles p WHERE p.student_id = target_user),
    'progress', COALESCE((SELECT jsonb_agg(to_jsonb(g) - 'student_id') FROM public.academy_rhetoric_progress g
      WHERE g.student_id = target_user), '[]'::jsonb),
    'repertoire', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', r.id, 'resource_id', r.resource_id, 'text', r.text,
        'note', r.note, 'created_at', r.created_at) ORDER BY r.created_at DESC)
      FROM public.academy_rhetoric_repertoire r WHERE r.student_id = target_user), '[]'::jsonb),
    'activity', COALESCE((SELECT jsonb_agg(to_jsonb(a) - 'student_id' ORDER BY a.created_at DESC) FROM (
        SELECT * FROM public.academy_rhetoric_activity x WHERE x.student_id = target_user
        ORDER BY x.created_at DESC LIMIT activity_limit) a), '[]'::jsonb),
    'totals', (SELECT jsonb_build_object('activities', count(*), 'seconds', COALESCE(sum(x.seconds), 0),
        'days', count(DISTINCT (x.created_at AT TIME ZONE 'America/Mexico_City')::date))
      FROM public.academy_rhetoric_activity x WHERE x.student_id = target_user),
    'assignments', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'kind', s.kind, 'title', s.title,
        'instructions', s.instructions, 'resource_ids', s.resource_ids, 'starts_on', s.starts_on, 'due_on', s.due_on,
        'personal', s.student_id IS NOT NULL,
        'done', EXISTS (SELECT 1 FROM public.academy_rhetoric_activity x WHERE x.student_id = target_user AND x.assignment_id = s.id))
        ORDER BY s.created_at DESC)
      FROM public.academy_rhetoric_assignments s
      WHERE s.program_id = target_program AND s.active AND (s.student_id IS NULL OR s.student_id = target_user)
        AND s.starts_on <= CURRENT_DATE AND (s.due_on IS NULL OR s.due_on >= CURRENT_DATE - 7)), '[]'::jsonb)
  )
$$;

-- Everything the student's laboratory needs, in one call.
CREATE OR REPLACE FUNCTION public.academy_rhetoric_state(target_program uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_rhetoric_member(target_program) THEN RAISE EXCEPTION 'Laboratory denied' USING ERRCODE = '42501'; END IF;
  RETURN public.academy_rhetoric_snapshot(auth.uid(), target_program, 60);
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_rhetoric_set_profile(target_program uuid, chosen text, goal_text text,
  diagnostic_data jsonb, final_data jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_rhetoric_member(target_program) THEN RAISE EXCEPTION 'Laboratory denied' USING ERRCODE = '42501'; END IF;
  INSERT INTO public.academy_rhetoric_profiles AS p (student_id, profile, goal, diagnostic, final_report)
  VALUES (auth.uid(), COALESCE(chosen, 'general'), goal_text, diagnostic_data, final_data)
  ON CONFLICT (student_id) DO UPDATE SET
    profile = COALESCE(chosen, p.profile),
    goal = COALESCE(goal_text, p.goal),
    diagnostic = COALESCE(diagnostic_data, p.diagnostic),
    final_report = COALESCE(final_data, p.final_report),
    updated_at = now();
END;
$$;

-- Records one exercise and updates each resource's counters and its spaced review (Leitner boxes:
-- 1, 2, 4, 8 and 16 days). Closed exercises count as identification; oral ones count as demonstrated
-- application only with a self-evaluation of 3 or more in application and naturalness, on different days.
CREATE OR REPLACE FUNCTION public.academy_rhetoric_record(target_program uuid, activity_kind text, resources text[],
  data jsonb, spent integer, right_answers smallint, answered smallint, scores smallint[], assignment uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  new_id uuid;
  rid text;
  today date := (now() AT TIME ZONE 'America/Mexico_City')::date;
  success boolean;
  closed boolean := answered IS NOT NULL;
  is_oral boolean := activity_kind IN ('improvisa','domina','ruleta','presion','combinacion','antes-despues','final');
  is_mastery boolean := activity_kind IN ('domina','combinacion','final');
BEGIN
  IF NOT public.academy_rhetoric_member(target_program) THEN RAISE EXCEPTION 'Laboratory denied' USING ERRCODE = '42501'; END IF;
  IF (SELECT count(*) FROM public.academy_rhetoric_activity x WHERE x.student_id = auth.uid()
      AND x.created_at > now() - interval '1 day') >= 400 THEN
    RAISE EXCEPTION 'Daily limit' USING ERRCODE = '54000';
  END IF;
  IF assignment IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.academy_rhetoric_assignments s WHERE s.id = assignment
      AND s.program_id = target_program AND (s.student_id IS NULL OR s.student_id = auth.uid())) THEN
    RAISE EXCEPTION 'Assignment unavailable' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.academy_rhetoric_activity (student_id, kind, resource_ids, payload, seconds, correct, total,
    self_scores, assignment_id)
  VALUES (auth.uid(), activity_kind, COALESCE(resources, '{}'), COALESCE(data, '{}'), COALESCE(spent, 0),
    right_answers, answered, scores, assignment)
  RETURNING id INTO new_id;

  success := CASE
    WHEN closed THEN right_answers = answered
    WHEN scores IS NOT NULL THEN scores[1] >= 3 AND scores[2] >= 3
    ELSE NULL END;

  FOREACH rid IN ARRAY COALESCE(resources, '{}') LOOP
    INSERT INTO public.academy_rhetoric_progress AS g (student_id, resource_id) VALUES (auth.uid(), rid)
    ON CONFLICT DO NOTHING;
    UPDATE public.academy_rhetoric_progress g SET
      explored_at = CASE WHEN activity_kind = 'conoce' THEN COALESCE(g.explored_at, now()) ELSE g.explored_at END,
      identify_ok = g.identify_ok + CASE WHEN closed AND right_answers = answered THEN 1 ELSE 0 END,
      identify_total = g.identify_total + CASE WHEN closed THEN 1 ELSE 0 END,
      written = g.written + CASE WHEN activity_kind IN ('transforma','construye','fabrica','discurso','ideas','batalla') THEN 1 ELSE 0 END,
      oral = g.oral + CASE WHEN is_oral THEN 1 ELSE 0 END,
      applied_days = g.applied_days + CASE WHEN is_oral AND scores IS NOT NULL AND scores[1] >= 3 AND scores[2] >= 3
        AND g.applied_last IS DISTINCT FROM today THEN 1 ELSE 0 END,
      applied_last = CASE WHEN is_oral AND scores IS NOT NULL AND scores[1] >= 3 AND scores[2] >= 3 THEN today ELSE g.applied_last END,
      mastery_days = g.mastery_days + CASE WHEN is_mastery AND scores IS NOT NULL AND scores[1] >= 4 AND scores[2] >= 4
        AND g.mastery_last IS DISTINCT FROM today THEN 1 ELSE 0 END,
      mastery_last = CASE WHEN is_mastery AND scores IS NOT NULL AND scores[1] >= 4 AND scores[2] >= 4 THEN today ELSE g.mastery_last END,
      box = CASE WHEN success IS NULL THEN g.box WHEN success THEN LEAST(g.box + 1, 5) ELSE 1 END,
      due_on = CASE WHEN success IS NULL THEN COALESCE(g.due_on, CASE WHEN activity_kind = 'conoce' THEN today + 1 END)
        ELSE today + (ARRAY[1, 2, 4, 8, 16])[CASE WHEN success THEN LEAST(g.box + 1, 5) ELSE 1 END] END,
      last_practiced_at = CASE WHEN activity_kind = 'conoce' THEN g.last_practiced_at ELSE now() END
    WHERE g.student_id = auth.uid() AND g.resource_id = rid;
  END LOOP;
  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_rhetoric_repertoire_save(target_program uuid, chosen_resource text, phrase text,
  remark text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE new_id uuid;
BEGIN
  IF NOT public.academy_rhetoric_member(target_program) THEN RAISE EXCEPTION 'Laboratory denied' USING ERRCODE = '42501'; END IF;
  IF (SELECT count(*) FROM public.academy_rhetoric_repertoire r WHERE r.student_id = auth.uid()) >= 500 THEN
    RAISE EXCEPTION 'Repertoire full' USING ERRCODE = '54000';
  END IF;
  INSERT INTO public.academy_rhetoric_repertoire (student_id, resource_id, text, note)
  VALUES (auth.uid(), chosen_resource, btrim(phrase), NULLIF(btrim(remark), '')) RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_rhetoric_repertoire_delete(target_program uuid, target_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_rhetoric_member(target_program) THEN RAISE EXCEPTION 'Laboratory denied' USING ERRCODE = '42501'; END IF;
  DELETE FROM public.academy_rhetoric_repertoire r WHERE r.id = target_id AND r.student_id = auth.uid();
END;
$$;

-- Content from the administrator panel.
CREATE OR REPLACE FUNCTION public.academy_rhetoric_content_list(target_program uuid)
RETURNS TABLE (id text, kind text, data jsonb, active boolean, updated_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_rhetoric_member(target_program) THEN RAISE EXCEPTION 'Laboratory denied' USING ERRCODE = '42501'; END IF;
  -- Inactive rows reach students without their data: they only hide the base item with that id.
  RETURN QUERY SELECT c.id, c.kind,
    CASE WHEN c.active OR public.academy_is_admin() THEN c.data ELSE '{}'::jsonb END, c.active, c.updated_at
  FROM public.academy_rhetoric_content c;
END;
$$;
--> statement-breakpoint

-- Instructor and administrator functions.
CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_overview(target_program uuid)
RETURNS TABLE (student_id uuid, full_name text, profile text, progress jsonb, activities bigint, seconds bigint,
  last_activity timestamptz, pending_reviews bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT (public.academy_is_admin() OR EXISTS (SELECT 1 FROM public.academy_user_roles r
      WHERE r.user_id = auth.uid() AND r.role = 'instructor')) THEN
    RAISE EXCEPTION 'Instructor required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT e.student_id,
    COALESCE(NULLIF(u.raw_user_meta_data ->> 'full_name', ''), u.email)::text,
    p.profile,
    COALESCE((SELECT jsonb_agg(to_jsonb(g) - 'student_id') FROM public.academy_rhetoric_progress g WHERE g.student_id = e.student_id), '[]'::jsonb),
    (SELECT count(*) FROM public.academy_rhetoric_activity a WHERE a.student_id = e.student_id),
    (SELECT COALESCE(sum(a.seconds), 0)::bigint FROM public.academy_rhetoric_activity a WHERE a.student_id = e.student_id),
    (SELECT max(a.created_at) FROM public.academy_rhetoric_activity a WHERE a.student_id = e.student_id),
    (SELECT count(*) FROM public.academy_rhetoric_activity a WHERE a.student_id = e.student_id AND a.reviewed_at IS NULL
      AND (a.payload ? 'forReview'))
  -- The laboratory is shared by every course: list each active student once, whatever the program.
  FROM (SELECT DISTINCT en.student_id FROM public.academy_enrollments en WHERE en.status = 'active') e
  JOIN auth.users u ON u.id = e.student_id
  LEFT JOIN public.academy_rhetoric_profiles p ON p.student_id = e.student_id
  WHERE public.academy_rhetoric_can_teach(e.student_id)
  ORDER BY 7 DESC NULLS LAST;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_student(target_program uuid, target_user uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_rhetoric_can_teach(target_user) THEN RAISE EXCEPTION 'Instructor required' USING ERRCODE = '42501'; END IF;
  RETURN public.academy_rhetoric_snapshot(target_user, target_program, 200);
END;
$$;

-- The 12-criterion rubric (0 = not applicable, 1–4 with descriptors). Criteria 2 and 3 are application and
-- naturalness: 3+ validates demonstrated application; 4+ on a mastery exercise validates mastery.
CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_review(target_program uuid, target_activity uuid, ratings smallint[],
  notes text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  owner uuid;
  activity_kind text;
  resources text[];
  level smallint;
BEGIN
  SELECT a.student_id, a.kind, a.resource_ids INTO owner, activity_kind, resources
  FROM public.academy_rhetoric_activity a WHERE a.id = target_activity;
  IF owner IS NULL OR NOT public.academy_rhetoric_can_teach(owner) THEN
    RAISE EXCEPTION 'Instructor required' USING ERRCODE = '42501';
  END IF;
  IF ratings IS NULL OR cardinality(ratings) <> 12 THEN RAISE EXCEPTION 'Rubric required' USING ERRCODE = '22023'; END IF;
  UPDATE public.academy_rhetoric_activity a SET teacher_scores = ratings, teacher_feedback = NULLIF(btrim(notes), ''),
    reviewed_at = now(), reviewed_by = auth.uid()
  WHERE a.id = target_activity;
  level := CASE
    WHEN ratings[2] >= 4 AND ratings[3] >= 4 AND activity_kind IN ('domina','combinacion','final') THEN 6
    WHEN ratings[2] >= 3 AND ratings[3] >= 3 THEN 5
    ELSE NULL END;
  IF level IS NOT NULL THEN
    UPDATE public.academy_rhetoric_progress g SET teacher_level = GREATEST(COALESCE(g.teacher_level, 0), level)::smallint,
      teacher_at = now()
    WHERE g.student_id = owner AND g.resource_id = ANY (resources);
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_assign(target_program uuid, target_id uuid, target_user uuid,
  assignment_kind text, heading text, body text, resources text[], starts date, due date, enabled boolean)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE saved uuid;
BEGIN
  IF target_user IS NULL AND NOT public.academy_is_admin() THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  IF target_user IS NOT NULL AND NOT public.academy_rhetoric_can_teach(target_user) THEN
    RAISE EXCEPTION 'Instructor required' USING ERRCODE = '42501';
  END IF;
  IF target_id IS NULL THEN
    INSERT INTO public.academy_rhetoric_assignments (program_id, student_id, kind, title, instructions, resource_ids,
      starts_on, due_on, active, created_by)
    VALUES (target_program, target_user, assignment_kind, btrim(heading), COALESCE(body, ''), COALESCE(resources, '{}'),
      COALESCE(starts, CURRENT_DATE), due, COALESCE(enabled, true), auth.uid())
    RETURNING id INTO saved;
  ELSE
    UPDATE public.academy_rhetoric_assignments s SET kind = assignment_kind, title = btrim(heading),
      instructions = COALESCE(body, ''), resource_ids = COALESCE(resources, '{}'), starts_on = COALESCE(starts, s.starts_on),
      due_on = due, active = COALESCE(enabled, s.active)
    WHERE s.id = target_id AND s.program_id = target_program
      AND (public.academy_is_admin() OR s.created_by = auth.uid())
    RETURNING id INTO saved;
    IF saved IS NULL THEN RAISE EXCEPTION 'Assignment unavailable' USING ERRCODE = '22023'; END IF;
  END IF;
  RETURN saved;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_assignments(target_program uuid)
RETURNS TABLE (id uuid, student_id uuid, kind text, title text, instructions text, resource_ids text[], starts_on date,
  due_on date, active boolean, created_at timestamptz, completed bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT (public.academy_is_admin() OR EXISTS (SELECT 1 FROM public.academy_user_roles r
      WHERE r.user_id = auth.uid() AND r.role = 'instructor')) THEN
    RAISE EXCEPTION 'Instructor required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT s.id, s.student_id, s.kind, s.title, s.instructions, s.resource_ids, s.starts_on, s.due_on, s.active,
    s.created_at, (SELECT count(DISTINCT a.student_id) FROM public.academy_rhetoric_activity a WHERE a.assignment_id = s.id)
  FROM public.academy_rhetoric_assignments s
  WHERE s.program_id = target_program
    AND (public.academy_is_admin() OR s.student_id IS NULL OR public.academy_rhetoric_can_teach(s.student_id))
  ORDER BY s.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_content_save(target_program uuid, items jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  item jsonb;
  saved integer := 0;
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  IF items IS NULL OR jsonb_typeof(items) <> 'array' OR jsonb_array_length(items) > 300 THEN
    RAISE EXCEPTION 'Content required' USING ERRCODE = '22023';
  END IF;
  FOR item IN SELECT * FROM jsonb_array_elements(items) LOOP
    INSERT INTO public.academy_rhetoric_content AS c (id, kind, data, active, updated_by)
    VALUES (item ->> 'id', item ->> 'kind', item -> 'data', COALESCE((item ->> 'active')::boolean, true), auth.uid())
    ON CONFLICT (kind, id) DO UPDATE SET data = excluded.data, active = excluded.active, updated_at = now(),
      updated_by = excluded.updated_by;
    saved := saved + 1;
  END LOOP;
  RETURN saved;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_admin_rhetoric_stats(target_program uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'students', (SELECT count(DISTINCT a.student_id) FROM public.academy_rhetoric_activity a),
    'active_7d', (SELECT count(DISTINCT a.student_id) FROM public.academy_rhetoric_activity a WHERE a.created_at > now() - interval '7 days'),
    'activities_30d', (SELECT count(*) FROM public.academy_rhetoric_activity a WHERE a.created_at > now() - interval '30 days'),
    'seconds_30d', (SELECT COALESCE(sum(a.seconds), 0) FROM public.academy_rhetoric_activity a WHERE a.created_at > now() - interval '30 days'),
    'by_kind', COALESCE((SELECT jsonb_object_agg(k.kind, k.n) FROM (SELECT a.kind, count(*) AS n FROM public.academy_rhetoric_activity a
      WHERE a.created_at > now() - interval '30 days' GROUP BY a.kind) k), '{}'::jsonb),
    'resources', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', g.resource_id, 'students', g.students, 'ok', g.ok,
        'total', g.total, 'practiced', g.practiced)) FROM (
      SELECT resource_id, count(*) AS students, sum(identify_ok) AS ok, sum(identify_total) AS total,
        sum(written + oral) AS practiced FROM public.academy_rhetoric_progress GROUP BY resource_id) g), '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.academy_rhetoric_member(uuid), public.academy_rhetoric_can_teach(uuid),
  public.academy_rhetoric_snapshot(uuid, uuid, integer), public.academy_rhetoric_state(uuid),
  public.academy_rhetoric_set_profile(uuid, text, text, jsonb, jsonb),
  public.academy_rhetoric_record(uuid, text, text[], jsonb, integer, smallint, smallint, smallint[], uuid),
  public.academy_rhetoric_repertoire_save(uuid, text, text, text), public.academy_rhetoric_repertoire_delete(uuid, uuid),
  public.academy_rhetoric_content_list(uuid), public.academy_admin_rhetoric_overview(uuid),
  public.academy_admin_rhetoric_student(uuid, uuid), public.academy_admin_rhetoric_review(uuid, uuid, smallint[], text),
  public.academy_admin_rhetoric_assign(uuid, uuid, uuid, text, text, text, text[], date, date, boolean),
  public.academy_admin_rhetoric_assignments(uuid), public.academy_admin_rhetoric_content_save(uuid, jsonb),
  public.academy_admin_rhetoric_stats(uuid)
  FROM PUBLIC, anon;
-- The snapshot takes any user id: only the checked functions above may call it.
REVOKE ALL ON FUNCTION public.academy_rhetoric_snapshot(uuid, uuid, integer) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.academy_rhetoric_member(uuid), public.academy_rhetoric_can_teach(uuid),
  public.academy_rhetoric_state(uuid), public.academy_rhetoric_set_profile(uuid, text, text, jsonb, jsonb),
  public.academy_rhetoric_record(uuid, text, text[], jsonb, integer, smallint, smallint, smallint[], uuid),
  public.academy_rhetoric_repertoire_save(uuid, text, text, text), public.academy_rhetoric_repertoire_delete(uuid, uuid),
  public.academy_rhetoric_content_list(uuid), public.academy_admin_rhetoric_overview(uuid),
  public.academy_admin_rhetoric_student(uuid, uuid), public.academy_admin_rhetoric_review(uuid, uuid, smallint[], text),
  public.academy_admin_rhetoric_assign(uuid, uuid, uuid, text, text, text, text[], date, date, boolean),
  public.academy_admin_rhetoric_assignments(uuid), public.academy_admin_rhetoric_content_save(uuid, jsonb),
  public.academy_admin_rhetoric_stats(uuid)
  TO authenticated, service_role;
NOTIFY pgrst, 'reload schema';

COMMIT;
