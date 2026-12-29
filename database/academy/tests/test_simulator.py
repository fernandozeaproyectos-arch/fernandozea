"""Simulador de Conversaciones: real PostgreSQL, temporary Unix socket only.

Applies the migrations it depends on (0000, 0001) and 0012, then checks the monthly limit of 8
(20 for administrators), that a conversation belongs only to its student, the turn cap and the
admin-only report list. No hosted connections; the cluster is removed afterwards.
"""
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MIGRATIONS = ROOT / "drizzle" / "migrations"
PORT = "55447"


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


PROGRAM, OTHER_PROGRAM = 11, 12
SELF_PACED, MENTORED, SUSPENDED, OUTSIDER, ADMIN = 1, 2, 3, 4, 9


class Simulator(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bin_dir = "/usr/lib/postgresql/16/bin"
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.environment["PATH"] = f"{bin_dir}:{cls.environment.get('PATH', '')}"
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool, path=cls.environment["PATH"]):
                raise unittest.SkipTest(f"Missing {tool}")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-simulator-", dir="/tmp"))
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
CREATE TABLE storage.objects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
""")
        for name in ("0000_academy_invited_accounts.sql", "0001_academy_private_course_access.sql"):
            cls.sql((MIGRATIONS / name).read_text())
        for n in (SELF_PACED, MENTORED, SUSPENDED, OUTSIDER, ADMIN):
            cls.sql(f"INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data) "
                    f"VALUES ('{uid(n)}','u{n}@example.test',now(),'{{\"full_name\":\"Persona {n}\"}}');")
        for n in (SELF_PACED, MENTORED, SUSPENDED, OUTSIDER):
            cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(n)}','student');")
        cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(ADMIN)}','admin');")
        for n in (PROGRAM, OTHER_PROGRAM):
            cls.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) VALUES ('{uid(n)}','p{n}','Habla con Impacto',true);")
        for n, student, program, status in [(21, SELF_PACED, PROGRAM, "active"), (22, MENTORED, PROGRAM, "active"),
                                            (23, SUSPENDED, PROGRAM, "suspended"), (24, OUTSIDER, OTHER_PROGRAM, "active")]:
            cls.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status) "
                    f"VALUES ('{uid(n)}','{uid(student)}','{uid(program)}','{status}');")
        cls.sql((MIGRATIONS / "0012_academy_simulator.sql").read_text())
        # Applying it twice must not fail (the SQL is meant to be re-runnable in the hosted editor).
        cls.sql((MIGRATIONS / "0012_academy_simulator.sql").read_text())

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

    def start(self, user, scenario="entrevista-jurado", commit=False):
        return self.attempt(f"SELECT public.academy_simulator_start('{uid(PROGRAM)}', 'certamen-de-belleza', '{scenario}');",
                            user, commit=commit)

    def test_monthly_limit_is_eight_for_students_and_twenty_for_admins(self):
        many = lambda n: "\n".join([f"SELECT public.academy_simulator_start('{uid(PROGRAM)}','habla-con-impacto','presentate');"] * n)
        for user in (SELF_PACED, MENTORED):
            self.assertTrue(self.attempt(many(8), user)[0])
            ok, error = self.attempt(many(9), user)
            self.assertFalse(ok)
            self.assertIn("54000", error)
        self.assertTrue(self.attempt(many(20), ADMIN)[0])
        self.assertIn("54000", self.attempt(many(21), ADMIN)[1])
        ok, status = self.attempt(f"SELECT used || '/' || monthly_limit FROM public.academy_simulator_status('{uid(PROGRAM)}');", MENTORED)
        self.assertEqual((ok, status), (True, "0/8"))

    def test_only_current_enrollment_can_start(self):
        for user in (SUSPENDED, OUTSIDER, None):
            self.assertFalse(self.start(user)[0], user)
        self.assertFalse(self.attempt(f"SELECT public.academy_simulator_start('{uid(PROGRAM)}','x','y');", None, role="anon")[0])
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_start('{uid(PROGRAM)}','Curso Raro','y');", SELF_PACED)[1])

    def test_conversation_flow_privacy_and_admin_reports(self):
        program = uid(PROGRAM)
        ok, session = self.start(SELF_PACED, commit=True)
        self.assertTrue(ok, session)
        # Nobody else can answer, check or finish it; nobody reads the table directly.
        for query in (f"SELECT public.academy_simulator_turn('{session}');", f"SELECT public.academy_simulator_check('{session}');",
                      f"SELECT public.academy_simulator_complete('{session}', '{{}}');"):
            self.assertIn("22023", self.attempt(query, MENTORED)[1])
        self.assertFalse(self.attempt("SELECT count(*) FROM public.academy_simulator_sessions;", SELF_PACED)[0])
        # Without an answer the report cannot be saved.
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_complete('{session}', '{{\"a\":1}}');", SELF_PACED)[1])
        for expected in range(1, 9):
            self.assertEqual(self.attempt(f"SELECT public.academy_simulator_turn('{session}');", SELF_PACED, commit=True), (True, str(expected)))
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_turn('{session}');", SELF_PACED)[1])
        self.attempt(f"SELECT public.academy_simulator_untake('{session}');", SELF_PACED, commit=True)
        self.assertEqual(self.attempt(f"SELECT public.academy_simulator_check('{session}');", SELF_PACED)[1], "7")
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_complete('{session}', '[]');", SELF_PACED)[1])
        ok, _ = self.attempt(f"SELECT public.academy_simulator_complete('{session}', '{{\"average\": 4}}');", SELF_PACED, commit=True)
        self.assertTrue(ok)
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_complete('{session}', '{{\"average\": 5}}');", SELF_PACED)[1])
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_turn('{session}');", SELF_PACED)[1])
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_simulator_history('{program}');", SELF_PACED)[1], "1")
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_simulator_history('{program}');", MENTORED)[1], "0")
        self.assertFalse(self.attempt(f"SELECT count(*) FROM public.academy_admin_simulator_reports('{program}');", SELF_PACED)[0])
        self.assertEqual(self.attempt(
            f"SELECT full_name || '|' || course || '|' || (report->>'average') FROM public.academy_admin_simulator_reports('{program}');", ADMIN),
            (True, f"Persona {SELF_PACED}|certamen-de-belleza|4"))
        self.sql(f"DELETE FROM public.academy_simulator_sessions WHERE student_id='{uid(SELF_PACED)}';")

    def test_unanswered_conversations_stop_counting_and_old_ones_close(self):
        program = uid(PROGRAM)
        self.sql(f"INSERT INTO public.academy_simulator_sessions(program_id,student_id,course,scenario,created_at) VALUES "
                 f"('{program}','{uid(MENTORED)}','habla-con-impacto','presentate', now() - interval '11 minutes'),"
                 f"('{program}','{uid(MENTORED)}','habla-con-impacto','presentate', now() - interval '20 minutes');")
        self.sql(f"UPDATE public.academy_simulator_sessions SET turns = 2 WHERE student_id='{uid(MENTORED)}' AND created_at < now() - interval '15 minutes';")
        self.assertEqual(self.attempt(f"SELECT used FROM public.academy_simulator_status('{program}');", MENTORED)[1], "1")
        old = self.sql(f"INSERT INTO public.academy_simulator_sessions(program_id,student_id,course,scenario,created_at) VALUES "
                       f"('{program}','{uid(MENTORED)}','habla-con-impacto','presentate', now() - interval '50 minutes') RETURNING id;")
        self.assertIn("22023", self.attempt(f"SELECT public.academy_simulator_turn('{old}');", MENTORED)[1])
        self.sql(f"DELETE FROM public.academy_simulator_sessions WHERE student_id='{uid(MENTORED)}';")


if __name__ == "__main__":
    unittest.main()
