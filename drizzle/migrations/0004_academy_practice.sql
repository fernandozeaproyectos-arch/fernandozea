CREATE TABLE public.academy_class_access (
  program_id uuid NOT NULL,
  student_id uuid NOT NULL,
  lesson smallint NOT NULL CHECK (lesson BETWEEN 1 AND 12),
  PRIMARY KEY (program_id, student_id, lesson),
  FOREIGN KEY (student_id, program_id) REFERENCES public.academy_enrollments (student_id, program_id) ON DELETE CASCADE
);
CREATE TABLE public.academy_practice_questions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lesson smallint NOT NULL CHECK (lesson BETWEEN 1 AND 12),
  category text NOT NULL CHECK (category IN ('certamen','criterio')),
  difficulty smallint NOT NULL CHECK (difficulty BETWEEN 1 AND 3),
  prompt text NOT NULL UNIQUE
);
CREATE TABLE public.academy_practice_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  question_id bigint NOT NULL REFERENCES public.academy_practice_questions(id),
  revealed_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  duration_seconds integer CHECK (duration_seconds BETWEEN 1 AND 180),
  scores smallint[] CHECK (array_ndims(scores) = 1 AND cardinality(scores) = 5 AND scores <@ ARRAY[1,2,3,4,5]::smallint[] AND array_position(scores, NULL) IS NULL),
  feedback text CHECK (length(feedback) <= 3000),
  graded_at timestamptz,
  UNIQUE (student_id, question_id)
);
ALTER TABLE public.academy_class_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_practice_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_practice_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_class_access, public.academy_practice_questions, public.academy_practice_attempts FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
CREATE FUNCTION public.academy_my_lessons(target_program uuid)
RETURNS SETOF smallint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT a.lesson FROM public.academy_class_access a
  JOIN public.academy_enrollments e USING (student_id, program_id)
  WHERE a.program_id = target_program AND a.student_id = auth.uid()
    AND public.academy_can_view_enrollment(e.id)
  ORDER BY a.lesson
$$;
CREATE FUNCTION public.academy_admin_lessons(target_program uuid, target_user uuid, lessons smallint[] DEFAULT NULL)
RETURNS SETOF smallint LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF lessons IS NOT NULL THEN
    PERFORM 1 FROM public.academy_enrollments e WHERE e.student_id=target_user AND e.program_id=target_program FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Approve enrollment first' USING ERRCODE='22023'; END IF;
    DELETE FROM public.academy_class_access a WHERE a.student_id=target_user AND a.program_id=target_program;
    INSERT INTO public.academy_class_access(program_id,student_id,lesson)
      SELECT target_program,target_user,l.lesson FROM unnest(lessons) l(lesson) ON CONFLICT DO NOTHING;
  END IF;
  RETURN QUERY SELECT a.lesson FROM public.academy_class_access a
    WHERE a.program_id=target_program AND a.student_id=target_user ORDER BY a.lesson;
END;
$$;
CREATE FUNCTION public.academy_practice_draw(target_program uuid, target_lesson smallint, category_choice text, difficulty_choice smallint)
RETURNS TABLE (id uuid, prompt text, category text, difficulty smallint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.academy_my_lessons(target_program) l WHERE l=target_lesson)
    THEN RAISE EXCEPTION 'Lesson denied' USING ERRCODE='42501'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(auth.uid()::text,0));
  RETURN QUERY WITH picked AS (
    SELECT q.id FROM public.academy_practice_questions q
    WHERE q.lesson=target_lesson AND q.category=category_choice AND q.difficulty=difficulty_choice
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
CREATE FUNCTION public.academy_practice_history(target_program uuid, target_lesson smallint DEFAULT NULL)
RETURNS TABLE (id uuid, lesson smallint, prompt text, category text, difficulty smallint, full_name text, student_id uuid,
  submitted_at timestamptz, duration_seconds integer, scores smallint[], feedback text, graded_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT a.id,q.lesson,q.prompt,q.category,q.difficulty,p.full_name,a.student_id,
    a.submitted_at,a.duration_seconds,a.scores,a.feedback,a.graded_at
  FROM public.academy_practice_attempts a JOIN public.academy_practice_questions q ON q.id=a.question_id
  JOIN public.academy_profiles p ON p.user_id=a.student_id
  WHERE a.program_id=target_program AND (target_lesson IS NULL OR q.lesson=target_lesson)
    AND ((public.academy_is_admin() AND a.submitted_at IS NOT NULL)
      OR (a.student_id=auth.uid() AND q.lesson IN (SELECT public.academy_my_lessons(target_program))))
  ORDER BY a.revealed_at DESC
$$;
CREATE FUNCTION public.academy_recording_access(object_name text, writing boolean)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.academy_practice_attempts a JOIN public.academy_practice_questions q ON q.id=a.question_id
    WHERE a.id = CASE WHEN object_name ~ '^[0-9a-f-]{36}$' AND object_name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN object_name::uuid END
      AND ((NOT writing AND public.academy_is_admin() AND a.submitted_at IS NOT NULL)
        OR (writing AND a.student_id=auth.uid() AND a.submitted_at IS NULL
          AND q.lesson IN (SELECT public.academy_my_lessons(a.program_id))))
  )
$$;
CREATE FUNCTION public.academy_practice_submit(target_program uuid, target_attempt uuid, seconds integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.academy_practice_attempts a SET submitted_at=now(),duration_seconds=seconds
  FROM public.academy_practice_questions q
  WHERE a.id=target_attempt AND a.student_id=auth.uid() AND a.program_id=target_program
    AND q.id=a.question_id AND q.lesson IN (SELECT public.academy_my_lessons(target_program))
    AND a.submitted_at IS NULL AND seconds BETWEEN 1 AND 180
    AND EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id='academy-recordings' AND o.name=a.id::text
      AND COALESCE(o.metadata->>'mimetype','') IN ('video/webm','video/mp4'));
  IF NOT FOUND AND NOT EXISTS (
    SELECT 1 FROM public.academy_practice_attempts a WHERE a.id=target_attempt AND a.program_id=target_program
    AND a.student_id=auth.uid() AND a.submitted_at IS NOT NULL
  ) THEN RAISE EXCEPTION 'Recording unavailable' USING ERRCODE='22023'; END IF;
END;
$$;
CREATE FUNCTION public.academy_practice_grade(target_program uuid, target_attempt uuid, ratings smallint[], notes text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF ratings IS NULL THEN RAISE EXCEPTION 'Ratings required' USING ERRCODE='22023'; END IF;
  UPDATE public.academy_practice_attempts a SET scores=ratings,feedback=notes,graded_at=now()
  WHERE a.id=target_attempt AND a.program_id=target_program AND a.submitted_at IS NOT NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Submission unavailable' USING ERRCODE='22023'; END IF;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.academy_my_lessons(uuid), public.academy_admin_lessons(uuid,uuid,smallint[]),
  public.academy_practice_draw(uuid,smallint,text,smallint), public.academy_practice_history(uuid,smallint),
  public.academy_recording_access(text,boolean), public.academy_practice_submit(uuid,uuid,integer),
  public.academy_practice_grade(uuid,uuid,smallint[],text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_my_lessons(uuid), public.academy_admin_lessons(uuid,uuid,smallint[]),
  public.academy_practice_draw(uuid,smallint,text,smallint), public.academy_practice_history(uuid,smallint),
  public.academy_recording_access(text,boolean), public.academy_practice_submit(uuid,uuid,integer),
  public.academy_practice_grade(uuid,uuid,smallint[],text) TO authenticated;
--> statement-breakpoint
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES ('academy-recordings','academy-recordings',false,45000000,ARRAY['video/webm','video/mp4'])
ON CONFLICT (id) DO UPDATE SET public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
CREATE POLICY academy_recording_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id='academy-recordings' AND public.academy_recording_access(name,true));
CREATE POLICY academy_recording_read ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id='academy-recordings' AND public.academy_recording_access(name,false));
CREATE POLICY academy_recording_insert_guard ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (bucket_id<>'academy-recordings' OR public.academy_recording_access(name,true));
CREATE POLICY academy_recording_read_guard ON storage.objects AS RESTRICTIVE FOR SELECT TO authenticated
  USING (bucket_id<>'academy-recordings' OR public.academy_recording_access(name,false));
CREATE POLICY academy_recording_update_guard ON storage.objects AS RESTRICTIVE FOR UPDATE TO anon, authenticated
  USING (bucket_id<>'academy-recordings') WITH CHECK (bucket_id<>'academy-recordings');
CREATE POLICY academy_recording_delete_guard ON storage.objects AS RESTRICTIVE FOR DELETE TO anon, authenticated
  USING (bucket_id<>'academy-recordings');
CREATE POLICY academy_recording_anonymous_guard ON storage.objects AS RESTRICTIVE FOR ALL TO anon
  USING (bucket_id<>'academy-recordings') WITH CHECK (bucket_id<>'academy-recordings');
--> statement-breakpoint
-- Ten prompts per difficulty and category in each of the twelve lessons.
WITH lesson_topics (lesson, certamen, criterio) AS (VALUES
 (1,'tu primera aparición ante el jurado','una primera impresión en una entrevista de trabajo'),
 (2,'los nervios antes de una final','pedir ayuda cuando tienes miedo de equivocarte'),
 (3,'un discurso con problemas de sonido','explicar un tema complejo por teléfono'),
 (4,'una entrevista con interrupciones del jurado','un desacuerdo en una reunión de equipo'),
 (5,'la presentación de tu proyecto social','convencer a un grupo para reducir el desperdicio'),
 (6,'una pregunta inesperada en el escenario','decidir con información incompleta durante una emergencia comunitaria'),
 (7,'un estereotipo sobre las reinas de belleza','una afirmación viral que nadie ha verificado'),
 (8,'los mensajes que transmite tu postura en pasarela','la comunicación corporal en una negociación'),
 (9,'una entrevista en directo después del certamen','comunicar un aviso importante en redes sociales'),
 (10,'una repregunta crítica sobre tu candidatura','rendir cuentas por una decisión impopular'),
 (11,'tu mensaje final ante el jurado','defender una inversión para tu comunidad'),
 (12,'el legado que dejarías al terminar tu reinado','demostrar que un proyecto colectivo produjo un cambio real')
), templates (category,difficulty,phrase) AS (VALUES
 ('certamen',1,'¿Qué idea central comunicarías sobre %s?'),
 ('certamen',1,'¿Con qué experiencia personal explicarías %s?'),
 ('certamen',1,'¿Qué valor defenderías al hablar de %s?'),
 ('certamen',1,'¿Qué palabra elegirías para describir %s y por qué?'),
 ('certamen',1,'¿Qué conducta observable recomendarías frente a %s?'),
 ('certamen',1,'¿Qué pregunta harías a otra concursante sobre %s?'),
 ('certamen',1,'¿Qué aprendiste al imaginar %s?'),
 ('certamen',1,'¿Qué frase breve usarías para cerrar una respuesta sobre %s?'),
 ('certamen',1,'¿Qué error evitarías al responder sobre %s?'),
 ('certamen',1,'¿Cómo presentarías %s a alguien que nunca ha visto un concurso?'),
 ('certamen',2,'¿Qué dos opciones considerarías para afrontar %s y cuál elegirías?'),
 ('certamen',2,'¿Cómo adaptarías tu mensaje sobre %s de una entrevista a un discurso?'),
 ('certamen',2,'¿Con qué ejemplo concreto cambiarías una opinión sobre %s?'),
 ('certamen',2,'¿Qué papel tendría tu preparación al afrontar %s?'),
 ('certamen',2,'¿Qué cambiarías en tu respuesta sobre %s si solo tuvieras 20 segundos?'),
 ('certamen',2,'¿Qué repregunta difícil anticiparías sobre %s y cómo responderías?'),
 ('certamen',2,'¿Qué recurso usarías para hablar de %s sin sonar ensayada?'),
 ('certamen',2,'¿Cómo mantendrías la calma al discrepar del jurado sobre %s?'),
 ('certamen',2,'¿Qué diferencia harías entre una promesa y una acción al explicar %s?'),
 ('certamen',2,'¿Cómo incluirías otra perspectiva al hablar de %s?'),
 ('certamen',3,'¿Qué decisión defenderías sobre %s si tu postura pudiera costarte la corona?'),
 ('certamen',3,'¿Qué evidencia revisarías antes de sostener ante el jurado una afirmación sobre %s?'),
 ('certamen',3,'¿Cómo responderías a la objeción más sólida contra tu postura sobre %s?'),
 ('certamen',3,'¿Qué cambiaría tu criterio sobre %s y por qué?'),
 ('certamen',3,'¿Cómo distinguirías responsabilidad personal y del certamen frente a %s?'),
 ('certamen',3,'¿Qué costo aceptarías para actuar con coherencia ante %s?'),
 ('certamen',3,'¿Cómo reconocerías un error en público al responder sobre %s?'),
 ('certamen',3,'¿Qué harías si el titular sobre %s contradijera tu mensaje?'),
 ('certamen',3,'¿Qué sesgo podría afectar tu respuesta sobre %s y cómo lo comprobarías?'),
 ('certamen',3,'¿Qué acuerdo propondrías si dos integrantes del jurado discreparan sobre %s?'),
 ('criterio',1,'¿Qué aspecto priorizarías al pensar en %s?'),
 ('criterio',1,'¿Cómo explicarías a una adolescente la importancia de %s?'),
 ('criterio',1,'¿Qué observación concreta harías sobre %s?'),
 ('criterio',1,'¿Qué experiencia cotidiana te ayuda a entender %s?'),
 ('criterio',1,'¿Qué consejo darías a una amiga que necesita afrontar %s?'),
 ('criterio',1,'¿A quién escucharías primero al hablar sobre %s?'),
 ('criterio',1,'¿Qué hábito podría ayudarte a reflexionar sobre %s?'),
 ('criterio',1,'¿Qué duda te surge al considerar %s?'),
 ('criterio',1,'¿Qué ejemplo usarías para iniciar una conversación sobre %s?'),
 ('criterio',1,'¿Qué mejorarías en la forma de comunicar %s?'),
 ('criterio',2,'¿Qué información pedirías antes de actuar respecto de %s?'),
 ('criterio',2,'¿Cómo separarías hechos e interpretaciones al analizar %s?'),
 ('criterio',2,'¿Qué harías si tu equipo rechazara tu propuesta sobre %s?'),
 ('criterio',2,'¿Cómo presentarías dos puntos de vista sobre %s de forma justa?'),
 ('criterio',2,'¿Qué regla sencilla propondrías para decidir sobre %s?'),
 ('criterio',2,'¿Qué consecuencia no prevista podría tener una decisión sobre %s?'),
 ('criterio',2,'¿Cómo explicarías un cambio de opinión sobre %s?'),
 ('criterio',2,'¿Qué criterio usarías para comparar estrategias frente a %s?'),
 ('criterio',2,'¿Cómo sabrías si tu forma de comunicar %s funcionó?'),
 ('criterio',2,'¿Qué dato no deberías generalizar al argumentar sobre %s?'),
 ('criterio',3,'¿Qué derechos o intereses pondrías en tensión al decidir sobre %s?'),
 ('criterio',3,'¿Cómo responderías a una crítica fundada a tu razonamiento sobre %s?'),
 ('criterio',3,'¿En qué condiciones sería razonable actuar sin certeza respecto de %s?'),
 ('criterio',3,'¿Cómo medirías resultados y daños imprevistos al abordar %s?'),
 ('criterio',3,'¿A quién podría perjudicar una decisión aparentemente justa sobre %s?'),
 ('criterio',3,'¿Qué límite fijarías aunque redujera la eficacia de tu propuesta sobre %s?'),
 ('criterio',3,'¿Qué prueba te llevaría a abandonar tu postura sobre %s?'),
 ('criterio',3,'¿Cómo explicarías el costo de no actuar frente a %s?'),
 ('criterio',3,'¿Qué responsabilidad asumirías si tu propuesta sobre %s fracasara?'),
 ('criterio',3,'¿Cómo decidirías si dos fuentes confiables se contradicen sobre %s?')
)
INSERT INTO public.academy_practice_questions (lesson,category,difficulty,prompt)
SELECT t.lesson,q.category,q.difficulty,format(q.phrase, CASE WHEN q.category='certamen' THEN t.certamen ELSE t.criterio END)
FROM lesson_topics t CROSS JOIN templates q;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.academy_read_question_edits(target_program uuid, target_source text)
RETURNS SETOF public.academy_question_edits LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH granted AS (SELECT public.academy_my_lessons(target_program) AS lesson)
  SELECT q.* FROM public.academy_question_edits q
  WHERE q.program_id=target_program AND q.source_version=target_source
    AND (public.academy_is_admin() OR (
      public.academy_can_access_program(target_program) AND (
        q.unit_id LIKE 'intro-%'
        OR EXISTS (SELECT 1 FROM granted g WHERE q.unit_id='clase-' || pg_catalog.lpad(g.lesson::text,2,'0'))
        OR (q.unit_id IN ('anexo-b','anexo-c','anexo-d') AND (SELECT count(*) FROM granted)=12)
      )
    ))
  ORDER BY q.unit_id,q.field_key
$$;
