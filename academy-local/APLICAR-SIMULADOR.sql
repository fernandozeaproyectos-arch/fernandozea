-- Simulador de Conversaciones: pegar completo en el editor SQL de Lovable Cloud y ejecutar.
-- Solo agrega una tabla y funciones nuevas; se puede ejecutar más de una vez. Si aparece un aviso de
-- «DELETE», viene de «ON DELETE CASCADE» (si se borra una cuenta, se borran sus reportes).
BEGIN;
-- Simulador de Conversaciones: 8 conversaciones al mes por estudiante (20 para administradores).
-- Nunca se guarda audio ni transcripción: solo el reporte final, que ve el estudiante y la administración.
-- Additive only: one new table and new functions; nothing existing is altered or dropped.
CREATE TABLE IF NOT EXISTS public.academy_simulator_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  course text NOT NULL CHECK (course ~ '^[a-z0-9-]{1,60}$'),
  scenario text NOT NULL CHECK (scenario ~ '^[a-z0-9-]{1,60}$'),
  turns smallint NOT NULL DEFAULT 0 CHECK (turns BETWEEN 0 AND 8),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  report jsonb CHECK (report IS NULL OR (jsonb_typeof(report) = 'object' AND pg_column_size(report) <= 30000)),
  CHECK ((completed_at IS NULL) = (report IS NULL))
);
CREATE INDEX IF NOT EXISTS academy_simulator_sessions_student_idx
  ON public.academy_simulator_sessions (student_id, program_id, created_at DESC);
CREATE INDEX IF NOT EXISTS academy_simulator_sessions_completed_idx
  ON public.academy_simulator_sessions (program_id, completed_at DESC) WHERE completed_at IS NOT NULL;

ALTER TABLE public.academy_simulator_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_simulator_sessions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.academy_simulator_sessions TO service_role;
-- Calendar month in Mexico City. A conversation counts once it has an answer, once it is finished, or
-- while it was started less than ten minutes ago (so opening the simulator twice cannot skip the limit).
CREATE OR REPLACE FUNCTION public.academy_simulator_status(target_program uuid)
RETURNS TABLE (used integer, monthly_limit integer, resets_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  month_start timestamptz := date_trunc('month', now() AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Mexico_City';
  allowance integer;
BEGIN
  IF public.academy_is_admin() THEN
    allowance := 20;
  ELSIF EXISTS (SELECT 1 FROM public.academy_enrollments e
      WHERE e.program_id = target_program AND e.student_id = auth.uid() AND public.academy_can_view_enrollment(e.id)) THEN
    allowance := 8;
  END IF;
  IF allowance IS NULL THEN RAISE EXCEPTION 'Simulator denied' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT
    (SELECT count(*)::integer FROM public.academy_simulator_sessions s
      WHERE s.student_id = auth.uid() AND s.program_id = target_program AND s.created_at >= month_start
        AND (s.turns > 0 OR s.completed_at IS NOT NULL OR s.created_at > now() - interval '10 minutes')),
    allowance,
    (month_start AT TIME ZONE 'America/Mexico_City' + interval '1 month') AT TIME ZONE 'America/Mexico_City';
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_simulator_start(target_program uuid, target_course text, target_scenario text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  current_use record;
  started uuid;
BEGIN
  IF target_course IS NULL OR target_course !~ '^[a-z0-9-]{1,60}$'
    OR target_scenario IS NULL OR target_scenario !~ '^[a-z0-9-]{1,60}$' THEN
    RAISE EXCEPTION 'Invalid scenario' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('simulator:' || auth.uid()::text, 0));
  SELECT * INTO current_use FROM public.academy_simulator_status(target_program);
  IF current_use.used >= current_use.monthly_limit THEN
    RAISE EXCEPTION 'Simulator limit reached' USING ERRCODE = '54000';
  END IF;
  INSERT INTO public.academy_simulator_sessions (program_id, student_id, course, scenario)
  VALUES (target_program, auth.uid(), target_course, target_scenario)
  RETURNING id INTO started;
  RETURN started;
END;
$$;

-- One answer of an open conversation (own, unfinished, started less than 45 minutes ago, at most 8).
CREATE OR REPLACE FUNCTION public.academy_simulator_turn(target_session uuid)
RETURNS smallint LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  next_turn smallint;
BEGIN
  UPDATE public.academy_simulator_sessions s SET turns = s.turns + 1
  WHERE s.id = target_session AND s.student_id = auth.uid() AND s.completed_at IS NULL
    AND s.created_at > now() - interval '45 minutes' AND s.turns < 8
  RETURNING s.turns INTO next_turn;
  IF next_turn IS NULL THEN RAISE EXCEPTION 'Conversation closed' USING ERRCODE = '22023'; END IF;
  RETURN next_turn;
END;
$$;

-- An answer the model could not process does not use up a turn.
CREATE OR REPLACE FUNCTION public.academy_simulator_untake(target_session uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.academy_simulator_sessions s SET turns = s.turns - 1
  WHERE s.id = target_session AND s.student_id = auth.uid() AND s.completed_at IS NULL AND s.turns > 0
$$;

CREATE OR REPLACE FUNCTION public.academy_simulator_check(target_session uuid)
RETURNS smallint LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  answered smallint;
BEGIN
  SELECT s.turns INTO answered FROM public.academy_simulator_sessions s
  WHERE s.id = target_session AND s.student_id = auth.uid() AND s.completed_at IS NULL
    AND s.created_at > now() - interval '2 hours';
  IF answered IS NULL THEN RAISE EXCEPTION 'Conversation closed' USING ERRCODE = '22023'; END IF;
  RETURN answered;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_simulator_complete(target_session uuid, payload jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF payload IS NULL OR jsonb_typeof(payload) <> 'object' THEN
    RAISE EXCEPTION 'Invalid report' USING ERRCODE = '22023';
  END IF;
  UPDATE public.academy_simulator_sessions s SET report = payload, completed_at = now()
  WHERE s.id = target_session AND s.student_id = auth.uid() AND s.completed_at IS NULL AND s.turns > 0
    AND s.created_at > now() - interval '2 hours';
  IF NOT FOUND THEN RAISE EXCEPTION 'Conversation closed' USING ERRCODE = '22023'; END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.academy_simulator_history(target_program uuid)
RETURNS TABLE (id uuid, scenario text, completed_at timestamptz, report jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.id, s.scenario, s.completed_at, s.report FROM public.academy_simulator_sessions s
  WHERE s.program_id = target_program AND s.student_id = auth.uid() AND s.completed_at IS NOT NULL
  ORDER BY s.completed_at DESC LIMIT 30
$$;

-- Every finished report of the program, for the administration panel only.
CREATE OR REPLACE FUNCTION public.academy_admin_simulator_reports(target_program uuid)
RETURNS TABLE (id uuid, student_id uuid, full_name text, course text, scenario text,
  completed_at timestamptz, report jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  SELECT s.id, s.student_id, p.full_name, s.course, s.scenario, s.completed_at, s.report
  FROM public.academy_simulator_sessions s
  LEFT JOIN public.academy_profiles p ON p.user_id = s.student_id
  WHERE s.program_id = target_program AND s.completed_at IS NOT NULL
  ORDER BY s.completed_at DESC LIMIT 300;
END;
$$;
REVOKE ALL ON FUNCTION public.academy_simulator_status(uuid), public.academy_simulator_start(uuid, text, text),
  public.academy_simulator_turn(uuid), public.academy_simulator_untake(uuid), public.academy_simulator_check(uuid),
  public.academy_simulator_complete(uuid, jsonb), public.academy_simulator_history(uuid),
  public.academy_admin_simulator_reports(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_simulator_status(uuid), public.academy_simulator_start(uuid, text, text),
  public.academy_simulator_turn(uuid), public.academy_simulator_untake(uuid), public.academy_simulator_check(uuid),
  public.academy_simulator_complete(uuid, jsonb), public.academy_simulator_history(uuid),
  public.academy_admin_simulator_reports(uuid) TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
