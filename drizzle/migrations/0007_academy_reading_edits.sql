BEGIN;

CREATE TABLE IF NOT EXISTS public.academy_reading_edits (
  program_id uuid NOT NULL REFERENCES public.academy_programs(id) ON DELETE CASCADE,
  source_version text NOT NULL CHECK (length(source_version) BETWEEN 1 AND 128),
  unit_id text NOT NULL CHECK (length(unit_id) BETWEEN 1 AND 100),
  block_index integer NOT NULL CHECK (block_index >= 0),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 12000),
  PRIMARY KEY (program_id, source_version, unit_id, block_index)
);

ALTER TABLE public.academy_reading_edits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_reading_edits FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.academy_reading_edits TO service_role;

CREATE OR REPLACE FUNCTION public.academy_admin_write_reading(
  target_program uuid, target_source text, target_unit text, target_block integer,
  new_body text, reset_block boolean
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF public.academy_is_admin() IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;

  IF reset_block THEN
    DELETE FROM public.academy_reading_edits
    WHERE program_id = target_program AND source_version = target_source
      AND unit_id = target_unit AND block_index = target_block;
  ELSE
    INSERT INTO public.academy_reading_edits (program_id, source_version, unit_id, block_index, body)
      VALUES (target_program, target_source, target_unit, target_block, btrim(new_body))
    ON CONFLICT (program_id, source_version, unit_id, block_index) DO UPDATE
      SET body = excluded.body;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.academy_admin_write_reading(uuid, text, text, integer, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_admin_write_reading(uuid, text, text, integer, text, boolean) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
