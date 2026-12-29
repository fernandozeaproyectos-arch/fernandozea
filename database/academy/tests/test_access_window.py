"""Plazos de acceso (0013): real PostgreSQL, temporary Unix socket only.

Applies every migration from 0000 to 0013 and checks that activating a student opens 3 months of
practice and 6 of access, that the Coach and the Simulator close when practice ends while the
campus stays open, that access closes at the end, that existing enrollments are untouched, and
that only the administration can change dates. No hosted connections; the cluster is removed.
"""
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MIGRATIONS = ROOT / "drizzle" / "migrations"
PORT = "55448"


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


PROGRAM, OTHER_PROGRAM = 11, 12
SELF_PACED, MENTORED, SUSPENDED, OUTSIDER, ADMIN = 1, 2, 3, 4, 9


class AccessWindow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bin_dir = "/usr/lib/postgresql/16/bin"
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.environment["PATH"] = f"{bin_dir}:{cls.environment.get('PATH', '')}"
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool, path=cls.environment["PATH"]):
                raise unittest.SkipTest(f"Missing {tool}")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-access-", dir="/tmp"))
        os.chown(cls.directory, 1000, 1000)
        cls.prefix = ["setpriv", "--reuid=1000", "--regid=1000", "--clear-groups", "--"]
        cls.addClassCleanup(cls.cleanup)
        data = str(cls.directory / "data")
        cls.run_cmd(cls.prefix + ["initdb", "-D", data, "-A", "trust", "-U", "local_operator", "--no-locale"])
        cls.run_cmd(cls.prefix + ["pg_ctl", "-D", data, "-l", str(cls.directory / "server.log"),
                                  "-o", f"-k {cls.directory} -p {PORT} -c listen_addresses=''", "-w", "start"])
        cls.sql("""
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth; CREATE SCHEMA storage;
CREATE TABLE auth.users (id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz,
  created_at timestamptz DEFAULT now(), raw_user_meta_data jsonb DEFAULT '{}');
CREATE TABLE storage.objects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text, owner uuid, metadata jsonb);
CREATE TABLE storage.buckets (id text PRIMARY KEY, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
""")
        names = sorted(p.name for p in MIGRATIONS.glob("00*.sql"))
        assert names[-1] == "0013_academy_access_window.sql", names[-1]
        for name in names[:-1]:
            cls.sql((MIGRATIONS / name).read_text())
        for n in (SELF_PACED, MENTORED, SUSPENDED, OUTSIDER, ADMIN):
            cls.sql(f"INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data) "
                    f"VALUES ('{uid(n)}','u{n}@example.test',now(),'{{\"full_name\":\"Persona {n}\",\"academy_application\":\"true\"}}');")
        cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(ADMIN)}','admin');")
        cls.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) VALUES ('{uid(PROGRAM)}','p','Habla con Impacto',true);")
        # MENTORED is an enrollment that existed before 0013: no dates.
        cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(MENTORED)}','student');")
        cls.sql(f"INSERT INTO public.academy_enrollments(student_id,program_id,status) VALUES ('{uid(MENTORED)}','{uid(PROGRAM)}','active');")
        cls.sql((MIGRATIONS / "0013_academy_access_window.sql").read_text())
        # The file pasted in the hosted SQL editor must also run, and run again.
        cls.sql((ROOT / "academy-local" / "APLICAR-PLAZOS-ACCESO.sql").read_text())

    @classmethod
    def cleanup(cls):
        subprocess.run(cls.prefix + ["pg_ctl", "-D", str(cls.directory / "data"), "-m", "immediate", "stop"],
                       env=cls.environment, capture_output=True)
        shutil.rmtree(cls.directory, ignore_errors=True)

    @classmethod
    def run_cmd(cls, args):
        result = subprocess.run(args, text=True, capture_output=True, env=cls.environment)
        if result.returncode:
            raise RuntimeError(result.stderr)
        return result

    @classmethod
    def psql(cls, query):
        return subprocess.run(
            ["psql", "-X", "-h", str(cls.directory), "-p", PORT, "-U", "local_operator", "-d", "postgres",
             "-v", "ON_ERROR_STOP=1", "-Atq"],
            input="\\set VERBOSITY verbose\n" + query, text=True, capture_output=True, env=cls.environment)

    @classmethod
    def sql(cls, query):
        result = cls.psql(query)
        if result.returncode:
            raise AssertionError(result.stderr)
        lines = result.stdout.strip().splitlines()
        return lines[-1] if lines else ""

    @classmethod
    def attempt(cls, query, user=None, role="authenticated", commit=False):
        wrapped = (f"BEGIN; SET LOCAL ROLE {role}; "
                   f"SELECT set_config('request.jwt.claim.sub','{uid(user) if user else ''}',true);\n"
                   f"{query}\n{'COMMIT' if commit else 'ROLLBACK'};")
        result = cls.psql(wrapped)
        if result.returncode:
            return False, result.stderr
        lines = result.stdout.strip().splitlines()
        return True, lines[-1] if lines else ""

    def admin(self, query, commit=True):
        ok, out = self.attempt(query, ADMIN, commit=commit)
        self.assertTrue(ok, out)
        return out

    def activate(self, user):
        self.admin(f"SELECT public.academy_admin_set_access('{uid(PROGRAM)}','{uid(user)}','active');")

    def shift(self, user, practice, ends):
        # Moves a student's dates as if time had passed (operator connection, bypasses RLS).
        self.sql(f"UPDATE public.academy_enrollments SET starts_at = now() - interval '7 months', "
                 f"practice_until = now() + interval '{practice}', ends_at = now() + interval '{ends}' "
                 f"WHERE student_id = '{uid(user)}';")

    def coach(self, user):
        return self.attempt(f"SELECT monthly_limit FROM public.academy_coach_status('{uid(PROGRAM)}');", user)

    def simulator(self, user):
        return self.attempt(f"SELECT public.academy_simulator_start('{uid(PROGRAM)}','habla-con-impacto','presentate');", user)

    def lessons(self, user):
        return self.attempt(f"SELECT count(*) FROM public.academy_my_lessons('{uid(PROGRAM)}');", user)

    def test_activation_opens_three_months_of_practice_and_six_of_access(self):
        self.activate(SELF_PACED)
        months = self.sql(f"SELECT round(extract(epoch FROM practice_until - starts_at)/86400) || ' ' || "
                          f"round(extract(epoch FROM ends_at - starts_at)/86400) FROM public.academy_enrollments "
                          f"WHERE student_id = '{uid(SELF_PACED)}';").split()
        self.assertTrue(89 <= int(months[0]) <= 92 and 181 <= int(months[1]) <= 184, months)
        ok, dates = self.attempt(f"SELECT public.academy_my_access('{uid(PROGRAM)}') ? 'practice_until';", SELF_PACED)
        self.assertEqual((ok, dates), (True, "t"))
        self.assertEqual(self.coach(SELF_PACED), (True, "12"))
        self.assertTrue(self.simulator(SELF_PACED)[0])
        # Activating again while the window runs keeps the same dates.
        before = self.sql(f"SELECT ends_at FROM public.academy_enrollments WHERE student_id = '{uid(SELF_PACED)}';")
        self.admin(f"SELECT public.academy_admin_set_access('{uid(PROGRAM)}','{uid(SELF_PACED)}','suspended');")
        self.activate(SELF_PACED)
        self.assertEqual(before, self.sql(f"SELECT ends_at FROM public.academy_enrollments WHERE student_id = '{uid(SELF_PACED)}';"))

    def test_review_period_closes_coach_and_simulator_but_keeps_campus(self):
        self.activate(SUSPENDED)
        self.admin(f"SELECT public.academy_admin_lessons('{uid(PROGRAM)}','{uid(SUSPENDED)}', ARRAY[1,2]::smallint[]);")
        self.shift(SUSPENDED, "-1 day", "2 months")
        ok, error = self.coach(SUSPENDED)
        self.assertFalse(ok)
        self.assertIn("FZ001", error)
        ok, error = self.simulator(SUSPENDED)
        self.assertFalse(ok)
        self.assertIn("FZ001", error)
        self.assertEqual(self.lessons(SUSPENDED), (True, "2"))
        # After the end nothing is reachable and an admin sees the enrollment as expired.
        self.shift(SUSPENDED, "-2 months", "-1 day")
        self.assertEqual(self.lessons(SUSPENDED), (True, "0"))
        self.assertIn("42501", self.coach(SUSPENDED)[1])
        status = self.admin(f"SELECT status FROM public.academy_admin_applicants('{uid(PROGRAM)}') WHERE id = '{uid(SUSPENDED)}';", commit=False)
        self.assertEqual(status, "expired")
        # Reactivating an expired student opens a new window.
        self.activate(SUSPENDED)
        self.assertEqual(self.coach(SUSPENDED), (True, "12"))

    def test_existing_enrollments_keep_no_limit(self):
        self.assertEqual(self.sql(f"SELECT coalesce(ends_at::text,'none') || coalesce(practice_until::text,'none') "
                                  f"FROM public.academy_enrollments WHERE student_id = '{uid(MENTORED)}';"), "nonenone")
        self.assertEqual(self.coach(MENTORED), (True, "12"))

    def test_only_admin_sets_dates_and_they_are_validated(self):
        self.activate(OUTSIDER)
        program, user = uid(PROGRAM), uid(OUTSIDER)
        call = lambda practice, ends: f"SELECT public.academy_admin_set_dates('{program}','{user}',{practice},{ends});"
        self.assertIn("42501", self.attempt(call("now()+interval '1 year'", "now()+interval '2 years'"), OUTSIDER)[1])
        self.assertIn("22023", self.attempt(call("now()+interval '7 months'", "now()+interval '6 months'"), ADMIN)[1])
        self.assertIn("22023", self.attempt(call("NULL", "now()+interval '6 months'"), ADMIN)[1])
        self.assertIn("22023", self.attempt(call("now()-interval '1 year'", "now()+interval '6 months'"), ADMIN)[1])
        self.admin(call("now()+interval '4 months'", "now()+interval '7 months'"))
        self.admin(call("NULL", "NULL"))
        self.assertEqual(self.sql(f"SELECT coalesce(ends_at::text,'none') FROM public.academy_enrollments WHERE student_id = '{user}';"), "none")
        extras = self.admin(f"SELECT public.academy_admin_student_extras('{program}','{user}') ? 'practice_until';", commit=False)
        self.assertEqual(extras, "t")
        self.assertFalse(self.attempt(f"SELECT public.academy_my_access('{program}');", None, role="anon")[0])


if __name__ == "__main__":
    unittest.main()
