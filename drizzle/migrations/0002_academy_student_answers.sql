CREATE TABLE public.academy_answers (
  user_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
  unit_id text NOT NULL CHECK (char_length(unit_id) <= 64),
  field_key text NOT NULL CHECK (char_length(field_key) <= 64),
  value text NOT NULL DEFAULT '' CHECK (char_length(value) <= 5000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, unit_id, field_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_answers TO authenticated;
GRANT ALL ON public.academy_answers TO service_role;
ALTER TABLE public.academy_answers ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.academy_has_active_access()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.academy_programs p WHERE public.academy_can_access_program(p.id));
$$;

CREATE POLICY academy_answers_own_read ON public.academy_answers FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY academy_answers_own_insert ON public.academy_answers FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.academy_has_active_access());
CREATE POLICY academy_answers_own_update ON public.academy_answers FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND public.academy_has_active_access())
  WITH CHECK (user_id = auth.uid() AND public.academy_has_active_access());
CREATE POLICY academy_answers_own_delete ON public.academy_answers FOR DELETE TO authenticated
  USING (user_id = auth.uid());