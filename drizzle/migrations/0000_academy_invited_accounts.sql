CREATE TYPE public.academy_role AS ENUM ('admin', 'instructor', 'student');
CREATE TABLE public.academy_profiles (
 user_id uuid PRIMARY KEY,
 full_name text NOT NULL CHECK (length(btrim(full_name)) > 0),
 preferred_name text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.academy_profiles TO authenticated;
GRANT UPDATE (full_name, preferred_name) ON public.academy_profiles TO authenticated;
GRANT ALL ON public.academy_profiles TO service_role;
ALTER TABLE public.academy_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY academy_profiles_read ON public.academy_profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY academy_profiles_update ON public.academy_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TABLE public.academy_user_roles (
 user_id uuid NOT NULL REFERENCES public.academy_profiles(user_id) ON DELETE CASCADE,
 role public.academy_role NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, role)
);
GRANT SELECT ON public.academy_user_roles TO authenticated;
GRANT ALL ON public.academy_user_roles TO service_role;
ALTER TABLE public.academy_user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY academy_roles_read ON public.academy_user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
REVOKE ALL ON public.academy_profiles, public.academy_user_roles FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE ON public.academy_user_roles FROM authenticated;
CREATE FUNCTION public.academy_create_invited_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 INSERT INTO public.academy_profiles(user_id, full_name) VALUES (NEW.id, coalesce(nullif(btrim(NEW.raw_user_meta_data->>'full_name'), ''), 'Participante'));
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.academy_create_invited_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER academy_invited_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.academy_create_invited_profile();