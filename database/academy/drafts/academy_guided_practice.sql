BEGIN;

ALTER TABLE public.academy_practice_questions
  ADD COLUMN guided_title text;

CREATE OR REPLACE FUNCTION public.academy_practice_draw(
  target_program uuid, target_lesson smallint, category_choice text, difficulty_choice smallint
)
RETURNS TABLE (id uuid, prompt text, category text, difficulty smallint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.academy_my_lessons(target_program) l WHERE l=target_lesson)
    THEN RAISE EXCEPTION 'Lesson denied' USING ERRCODE='42501'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(auth.uid()::text,0));
  RETURN QUERY WITH picked AS (
    SELECT q.id FROM public.academy_practice_questions q
    WHERE q.lesson=target_lesson AND q.category=category_choice AND q.difficulty=difficulty_choice
      AND q.guided_title IS NULL
      AND NOT EXISTS (SELECT 1 FROM public.academy_practice_attempts a WHERE a.student_id=auth.uid() AND a.question_id=q.id)
    ORDER BY random() LIMIT 1
  ), recorded AS (
    INSERT INTO public.academy_practice_attempts(program_id,student_id,question_id)
    SELECT target_program,auth.uid(),picked.id FROM picked
    RETURNING academy_practice_attempts.id, question_id
  )
  SELECT r.id,q.prompt,q.category,q.difficulty FROM recorded r JOIN public.academy_practice_questions q ON q.id=r.question_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_practice_history(target_program uuid, target_lesson smallint DEFAULT NULL)
RETURNS TABLE (id uuid, lesson smallint, prompt text, category text, difficulty smallint, full_name text, student_id uuid,
  submitted_at timestamptz, duration_seconds integer, scores smallint[], feedback text, graded_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT a.id,q.lesson,COALESCE(q.guided_title,q.prompt),q.category,q.difficulty,p.full_name,a.student_id,
    a.submitted_at,a.duration_seconds,a.scores,a.feedback,a.graded_at
  FROM public.academy_practice_attempts a JOIN public.academy_practice_questions q ON q.id=a.question_id
  JOIN public.academy_profiles p ON p.user_id=a.student_id
  WHERE a.program_id=target_program AND (target_lesson IS NULL OR q.lesson=target_lesson)
    AND ((public.academy_is_admin() AND a.submitted_at IS NOT NULL)
      OR (a.student_id=auth.uid() AND q.lesson IN (SELECT public.academy_my_lessons(target_program))))
  ORDER BY a.revealed_at DESC
$$;
-- The server verifies the bearer and resolves the published activity and take labels.
-- Direct callers may not supply their own prompts or student IDs.
CREATE FUNCTION public.academy_practice_guided(
  target_program uuid, target_user uuid, target_lesson smallint, activity_key text, activity_prompt text
)
RETURNS TABLE (id uuid, prompt text, category text, difficulty smallint, submitted_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  lesson_question bigint;
BEGIN
  IF target_lesson NOT BETWEEN 2 AND 12
    OR activity_key !~ '^[a-z0-9-]{1,40}:[0-3]$'
    OR length(activity_prompt) NOT BETWEEN 1 AND 240
    THEN RAISE EXCEPTION 'Invalid activity' USING ERRCODE='22023'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.academy_class_access a
    JOIN public.academy_enrollments e USING (student_id, program_id)
    JOIN public.academy_programs p ON p.id = e.program_id AND p.enabled
    JOIN public.academy_user_roles r ON r.user_id = e.student_id AND r.role = 'student'
    WHERE a.program_id = target_program AND a.student_id = target_user AND a.lesson = target_lesson
      AND e.status = 'active' AND e.starts_at <= now() AND (e.ends_at IS NULL OR e.ends_at > now())
  ) THEN RAISE EXCEPTION 'Lesson denied' USING ERRCODE='42501'; END IF;

  INSERT INTO public.academy_practice_questions AS q (lesson, category, difficulty, prompt, guided_title)
  VALUES (target_lesson, 'certamen', 1, 'guided:' || target_program::text || ':' || target_lesson || ':' || activity_key, activity_prompt)
  ON CONFLICT ON CONSTRAINT academy_practice_questions_prompt_key DO UPDATE SET guided_title = EXCLUDED.guided_title
  WHERE q.guided_title IS NOT NULL
  RETURNING q.id INTO lesson_question;

  INSERT INTO public.academy_practice_attempts (program_id, student_id, question_id)
  VALUES (target_program, target_user, lesson_question)
  ON CONFLICT (student_id, question_id) DO NOTHING;

  RETURN QUERY
    SELECT a.id, q.guided_title, q.category, q.difficulty, a.submitted_at
    FROM public.academy_practice_attempts a
    JOIN public.academy_practice_questions q ON q.id = a.question_id
    WHERE a.program_id = target_program AND a.student_id = target_user AND a.question_id = lesson_question;
END;
$$;
REVOKE ALL ON FUNCTION public.academy_practice_guided(uuid, uuid, smallint, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.academy_practice_guided(uuid, uuid, smallint, text, text)
  TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
