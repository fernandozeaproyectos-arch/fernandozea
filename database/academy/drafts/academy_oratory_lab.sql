BEGIN;

CREATE TABLE public.academy_lab_categories (
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 100),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 1000000),
  PRIMARY KEY (program_id, id)
);
CREATE UNIQUE INDEX academy_lab_category_name ON public.academy_lab_categories (program_id, lower(name));

CREATE TABLE public.academy_lab_videos (
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  youtube_id text NOT NULL CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 160),
  thumbnail text NOT NULL DEFAULT '' CHECK (length(thumbnail) <= 2048 AND (thumbnail = '' OR thumbnail ~ '^https://[^[:space:]@]+$')),
  category_ids uuid[] NOT NULL DEFAULT '{}' CHECK (cardinality(category_ids) <= 50 AND array_position(category_ids, NULL) IS NULL),
  classification text NOT NULL DEFAULT 'mixed' CHECK (classification IN ('good', 'bad', 'mixed')),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 3000),
  observation text NOT NULL DEFAULT '' CHECK (length(observation) <= 3000),
  question text NOT NULL DEFAULT '' CHECK (length(question) <= 1000),
  start_seconds integer CHECK (start_seconds BETWEEN 0 AND 86400),
  end_seconds integer CHECK (end_seconds BETWEEN 1 AND 86400 AND end_seconds > COALESCE(start_seconds, 0)),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 1000000),
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  CHECK (NOT published OR cardinality(category_ids) > 0),
  PRIMARY KEY (program_id, id),
  UNIQUE (program_id, youtube_id)
);

CREATE TABLE public.academy_lab_activity (
  program_id uuid NOT NULL,
  video_id uuid NOT NULL,
  student_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  viewed_at timestamptz,
  favorite boolean NOT NULL DEFAULT false,
  reflection text NOT NULL DEFAULT '' CHECK (length(reflection) <= 5000),
  PRIMARY KEY (program_id, student_id, video_id),
  FOREIGN KEY (program_id, video_id) REFERENCES public.academy_lab_videos(program_id, id) ON DELETE CASCADE
);

ALTER TABLE public.academy_lab_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_lab_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_lab_activity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_lab_categories, public.academy_lab_videos, public.academy_lab_activity FROM PUBLIC, anon, authenticated;

INSERT INTO public.academy_lab_categories(program_id, name, sort_order)
SELECT program.id, initial.name, initial.position::integer
FROM public.academy_programs program
CROSS JOIN unnest(ARRAY[
  'Grandes ejemplos de oratoria',
  'Errores que debemos evitar',
  'Lenguaje corporal',
  'Voz y manejo del escenario',
  'Agilidad mental e improvisación',
  'Certámenes de belleza',
  'Storytelling y persuasión',
  'Entrevistas y medios de comunicación'
]) WITH ORDINALITY AS initial(name, position);

CREATE FUNCTION public.academy_lab_student(target_program uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.academy_enrollments e
    JOIN public.academy_user_roles r ON r.user_id = e.student_id AND r.role = 'student'
    WHERE e.program_id = target_program AND e.student_id = auth.uid()
      AND public.academy_can_view_enrollment(e.id)
  );
$$;

CREATE FUNCTION public.academy_lab_catalog(target_program uuid, admin_view boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF (CASE WHEN admin_view IS TRUE THEN NOT public.academy_is_admin()
          ELSE NOT public.academy_lab_student(target_program) END)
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

CREATE FUNCTION public.academy_admin_lab_review(target_program uuid, target_student uuid)
RETURNS TABLE(video_id uuid, title text, viewed_at timestamptz, favorite boolean, reflection text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.academy_is_admin() THEN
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

CREATE FUNCTION public.academy_lab_write(target_program uuid, payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  action text := payload->>'action';
  item jsonb;
  item_id uuid;
  categories uuid[];
  affected integer;
BEGIN
  IF action = 'activity' THEN
    IF NOT public.academy_lab_student(target_program) THEN
      RAISE EXCEPTION 'Lab access denied' USING ERRCODE = '42501';
    END IF;
    item_id := (payload->>'video_id')::uuid;
    PERFORM 1 FROM public.academy_lab_videos
      WHERE program_id = target_program AND id = item_id AND published FOR SHARE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Unavailable video' USING ERRCODE = '22023'; END IF;
    INSERT INTO public.academy_lab_activity AS a (program_id, student_id, video_id, viewed_at, favorite, reflection)
    VALUES (target_program, auth.uid(), item_id,
      CASE WHEN (payload->>'viewed')::boolean THEN now() END,
      COALESCE((payload->>'favorite')::boolean, false), COALESCE(payload->>'reflection', ''))
    ON CONFLICT (program_id, student_id, video_id) DO UPDATE SET
      viewed_at = CASE WHEN NOT (payload ? 'viewed') THEN a.viewed_at
        WHEN (payload->>'viewed')::boolean THEN COALESCE(a.viewed_at, now()) ELSE NULL END,
      favorite = CASE WHEN payload ? 'favorite' THEN excluded.favorite ELSE a.favorite END,
      reflection = CASE WHEN payload ? 'reflection' THEN excluded.reflection ELSE a.reflection END
    RETURNING to_jsonb(a) - 'program_id' - 'student_id' INTO item;
    RETURN item;
  END IF;

  IF NOT public.academy_is_admin() THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501'; END IF;
  -- Serialize administrative writes for this program, including category membership.
  PERFORM 1 FROM public.academy_programs WHERE id = target_program FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invalid program' USING ERRCODE = '22023'; END IF;
  IF action = 'category' THEN
    IF payload ? 'id' THEN
      UPDATE public.academy_lab_categories SET name = btrim(payload->>'name'), sort_order = (payload->>'sort_order')::integer
      WHERE program_id = target_program AND id = (payload->>'id')::uuid;
      IF NOT FOUND THEN RAISE EXCEPTION 'Unknown category' USING ERRCODE = '22023'; END IF;
    ELSE
      INSERT INTO public.academy_lab_categories(program_id, name, sort_order)
      VALUES (target_program, btrim(payload->>'name'), (payload->>'sort_order')::integer);
    END IF;
  ELSIF action = 'remove-category' THEN
    item_id := (payload->>'id')::uuid;
    DELETE FROM public.academy_lab_categories WHERE program_id = target_program AND id = item_id;
    UPDATE public.academy_lab_videos
    SET category_ids = array_remove(category_ids, item_id),
        published = published AND cardinality(array_remove(category_ids, item_id)) > 0
    WHERE program_id = target_program AND item_id = ANY(category_ids);
  ELSIF action = 'bulk' THEN
    IF jsonb_array_length(payload->'videos') NOT BETWEEN 1 AND 30 THEN
      RAISE EXCEPTION 'Invalid batch' USING ERRCODE = '22023';
    END IF;
    INSERT INTO public.academy_lab_videos(program_id, youtube_id, title, thumbnail)
    SELECT target_program, entry->>'youtube_id', entry->>'title', COALESCE(entry->>'thumbnail', '')
    FROM jsonb_array_elements(payload->'videos') AS entry
    ON CONFLICT (program_id, youtube_id) DO NOTHING;
    GET DIAGNOSTICS affected = ROW_COUNT;
    RETURN jsonb_build_object('created', affected);
  ELSIF action = 'video' THEN
    item := payload->'video';
    SELECT ARRAY(SELECT DISTINCT value::uuid FROM jsonb_array_elements_text(item->'category_ids')) INTO categories;
    IF EXISTS (SELECT 1 FROM unnest(categories) AS c(id) WHERE NOT EXISTS (
      SELECT 1 FROM public.academy_lab_categories WHERE program_id = target_program AND id = c.id
    )) THEN RAISE EXCEPTION 'Unknown category' USING ERRCODE = '22023'; END IF;
    item_id := COALESCE((item->>'id')::uuid, gen_random_uuid());
    IF item ? 'id' AND NOT EXISTS (
      SELECT 1 FROM public.academy_lab_videos WHERE program_id = target_program AND id = item_id
    ) THEN RAISE EXCEPTION 'Unknown video' USING ERRCODE = '22023'; END IF;
    INSERT INTO public.academy_lab_videos(program_id, id, youtube_id, title, thumbnail, category_ids,
      classification, description, observation, question, start_seconds, end_seconds, sort_order, featured, published)
    VALUES (target_program, item_id, item->>'youtube_id', btrim(item->>'title'), item->>'thumbnail', categories,
      item->>'classification', item->>'description', item->>'observation', item->>'question',
      (item->>'start_seconds')::integer, (item->>'end_seconds')::integer, (item->>'sort_order')::integer,
      (item->>'featured')::boolean, (item->>'published')::boolean)
    ON CONFLICT (program_id, id) DO UPDATE SET
      youtube_id = excluded.youtube_id, title = excluded.title, thumbnail = excluded.thumbnail,
      category_ids = excluded.category_ids, classification = excluded.classification,
      description = excluded.description, observation = excluded.observation, question = excluded.question,
      start_seconds = excluded.start_seconds, end_seconds = excluded.end_seconds,
      sort_order = excluded.sort_order, featured = excluded.featured, published = excluded.published;
  ELSE
    RAISE EXCEPTION 'Invalid lab action' USING ERRCODE = '22023';
  END IF;
  RETURN jsonb_build_object('ok', true);
END;
$$;

REVOKE ALL ON FUNCTION public.academy_lab_student(uuid), public.academy_lab_catalog(uuid, boolean),
  public.academy_admin_lab_review(uuid, uuid), public.academy_lab_write(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_lab_catalog(uuid, boolean),
  public.academy_admin_lab_review(uuid, uuid), public.academy_lab_write(uuid, jsonb) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
