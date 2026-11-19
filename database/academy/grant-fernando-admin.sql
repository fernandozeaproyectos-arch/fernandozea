-- Run manually in the SQL Editor of the Supabase project connected to Lovable.
-- This script is intentionally outside the deployed migrations.
BEGIN;
DO $$
DECLARE
  target_email constant text := 'contacto@fernandozea.com';
  target_id uuid;
  confirmed_at timestamptz;
BEGIN
  SELECT id, email_confirmed_at INTO STRICT target_id, confirmed_at
  FROM auth.users
  WHERE lower(email) = target_email
  FOR UPDATE;

  IF confirmed_at IS NULL THEN
    RAISE EXCEPTION 'Confirma primero el correo de la cuenta % en Supabase Auth.', target_email;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.academy_profiles WHERE user_id = target_id) THEN
    RAISE EXCEPTION 'Falta el perfil de Academia para %. Revisa la migración de cuentas.', target_email;
  END IF;

  INSERT INTO public.academy_user_roles (user_id, role)
  VALUES (target_id, 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;
EXCEPTION
  WHEN no_data_found THEN
    RAISE EXCEPTION 'La cuenta % no existe en Authentication → Users de este proyecto.', target_email;
  WHEN too_many_rows THEN
    RAISE EXCEPTION 'Hay varias cuentas con el correo %. Verifica el UUID antes de asignar el rol.', target_email;
END $$;

SELECT u.email, r.role
FROM auth.users u
JOIN public.academy_user_roles r ON r.user_id = u.id
WHERE lower(u.email) = 'contacto@fernandozea.com' AND r.role = 'admin';
COMMIT;
