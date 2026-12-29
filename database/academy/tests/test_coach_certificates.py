"""Coach Interactivo limits and verifiable certificates: real PostgreSQL, temporary Unix socket only.

Applies the hosted migrations the feature depends on (0000, 0001) and 0008, then checks monthly
limits per modality, report ownership, admin-only certificate management and public verification.
No hosted connections; the cluster is removed afterwards.
"""
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MIGRATIONS = ROOT / "drizzle" / "migrations"
PORT = "55442"


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


PROGRAM, OTHER_PROGRAM = 11, 12
SELF_PACED, MENTORED, SUSPENDED, OUTSIDER, ADMIN = 1, 2, 3, 4, 9


class CoachAndCertificates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bin_dir = "/usr/lib/postgresql/16/bin"
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.environment["PATH"] = f"{bin_dir}:{cls.environment.get('PATH', '')}"
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool, path=cls.environment["PATH"]):
                raise unittest.SkipTest(f"Missing {tool}")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-coach-", dir="/tmp"))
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
        cls.sql((MIGRATIONS / "0008_academy_coach_certificates.sql").read_text())
        cls.sql((MIGRATIONS / "0009_academy_coach_self_paced_limit.sql").read_text())
        cls.sql(f"UPDATE public.academy_enrollments SET modality='mentoria' WHERE student_id='{uid(MENTORED)}';")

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

    def reserve_many(self, user, count):
        return self.attempt("\n".join(
            [f"SELECT public.academy_coach_reserve('{uid(PROGRAM)}', 1::smallint, 'Pregunta');"] * count), user)

    def test_monthly_limit_by_modality(self):
        self.assertTrue(self.reserve_many(SELF_PACED, 12)[0])
        ok, error = self.reserve_many(SELF_PACED, 13)
        self.assertFalse(ok)
        self.assertIn("54000", error)
        self.assertTrue(self.reserve_many(MENTORED, 20)[0])
        self.assertIn("54000", self.reserve_many(MENTORED, 21)[1])
        ok, status = self.attempt(f"SELECT used || '/' || monthly_limit FROM public.academy_coach_status('{uid(PROGRAM)}');", MENTORED)
        self.assertEqual((ok, status), (True, "0/20"))

    def test_only_current_enrollment_uses_coach(self):
        for user, program in [(SUSPENDED, PROGRAM), (OUTSIDER, PROGRAM), (None, PROGRAM)]:
            ok, error = self.attempt(f"SELECT public.academy_coach_reserve('{uid(program)}', NULL, NULL);", user)
            self.assertFalse(ok, user)
        ok, _ = self.attempt(f"SELECT public.academy_coach_reserve('{uid(PROGRAM)}', NULL, NULL);", None, role="anon")
        self.assertFalse(ok)

    def test_stale_reservations_free_the_slot_and_reports_are_private(self):
        program = uid(PROGRAM)
        ok, report = self.attempt(f"SELECT public.academy_coach_reserve('{program}', 2::smallint, 'Mi tema');",
                                  SELF_PACED, commit=True)
        self.assertTrue(ok)
        # Another student cannot complete, release or read it.
        self.assertFalse(self.attempt(f"SELECT public.academy_coach_complete('{report}', '{{}}');", MENTORED)[0])
        self.attempt(f"SELECT public.academy_coach_release('{report}');", MENTORED, commit=True)
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_coach_reports WHERE id='{report}';"), "1")
        self.assertFalse(self.attempt("SELECT count(*) FROM public.academy_coach_reports;", SELF_PACED)[0])
        ok, _ = self.attempt(f"SELECT public.academy_coach_complete('{report}', '{{\"words\": 10}}');", SELF_PACED, commit=True)
        self.assertTrue(ok)
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_coach_history('{program}');", SELF_PACED)[1], "1")
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_coach_history('{program}');", MENTORED)[1], "0")
        # A pending reservation older than ten minutes no longer counts.
        self.sql(f"INSERT INTO public.academy_coach_reports(program_id,student_id,created_at) "
                 f"VALUES ('{program}','{uid(SELF_PACED)}', now() - interval '11 minutes');")
        self.assertEqual(self.attempt(f"SELECT used FROM public.academy_coach_status('{program}');", SELF_PACED)[1], "1")
        self.sql(f"DELETE FROM public.academy_coach_reports WHERE student_id='{uid(SELF_PACED)}';")

    def test_certificates_admin_only_and_publicly_verifiable(self):
        program, student = uid(PROGRAM), uid(MENTORED)
        issue = (f"SELECT public.academy_admin_issue_certificate('{program}','{student}','Habla con Impacto',"
                 f"'diploma', 24, current_date - 90, current_date, ARRAY['Estructura del discurso',' Voz ']);")
        invalid = [issue.replace("'diploma'", "'titulo'"), issue.replace(" 24,", " 0,"),
                   issue.replace("current_date - 90, current_date", "current_date, current_date - 1"),
                   issue.replace("current_date - 90, current_date", "current_date, current_date + 1"),
                   issue.replace("ARRAY['Estructura del discurso',' Voz ']", "ARRAY[]::text[]")]
        for query in invalid:
            self.assertIn("22023", self.attempt(query, ADMIN)[1], query)
        self.assertFalse(self.attempt(issue, MENTORED)[0])
        ok, folio = self.attempt(issue, ADMIN, commit=True)
        self.assertTrue(ok, folio)
        self.assertRegex(folio, r"^FZ-\d{4}-[2-9A-HJ-NP-Z]{6}$")
        self.assertIn("23505", self.attempt(issue, ADMIN)[1])  # one active certificate per course
        verify = f"SELECT full_name || '|' || modality || '|' || revoked || '|' || hours || '|' || array_to_string(competencies, ',') FROM public.academy_verify_certificate('{folio.lower()}');"
        self.assertEqual(self.attempt(verify, None, role="anon"), (True, "Persona 2|mentoria|false|24|Estructura del discurso,Voz"))
        self.assertEqual(self.attempt("SELECT count(*) FROM public.academy_verify_certificate('FZ-2026-AAAAAA');",
                                      None, role="anon")[1], "0")
        self.assertFalse(self.attempt("SELECT count(*) FROM public.academy_certificates;", None, role="anon")[0])
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_my_certificates('{program}');", MENTORED)[1], "1")
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_my_certificates('{program}');", SELF_PACED)[1], "0")
        self.assertFalse(self.attempt(f"SELECT public.academy_admin_revoke_certificate('{folio}');", MENTORED)[0])
        self.assertTrue(self.attempt(f"SELECT public.academy_admin_revoke_certificate('{folio}');", ADMIN, commit=True)[0])
        self.assertEqual(self.attempt(verify, None, role="anon")[1], "Persona 2|mentoria|true|24|Estructura del discurso,Voz")
        self.assertEqual(self.attempt(f"SELECT count(*) FROM public.academy_my_certificates('{program}');", MENTORED)[1], "0")
        ok, extras = self.attempt(f"SELECT public.academy_admin_student_extras('{program}','{student}')->>'modality';", ADMIN)
        self.assertEqual((ok, extras), (True, "mentoria"))
        self.assertFalse(self.attempt(f"SELECT public.academy_admin_student_extras('{program}','{student}');", MENTORED)[0])

    def test_modality_changes_are_admin_only(self):
        program, student = uid(PROGRAM), uid(SELF_PACED)
        change = f"SELECT public.academy_admin_set_modality('{program}','{student}','mentoria');"
        self.assertFalse(self.attempt(change, SELF_PACED)[0])
        self.assertTrue(self.attempt(change, ADMIN)[0])
        self.assertFalse(self.attempt(
            f"SELECT public.academy_admin_set_modality('{program}','{student}','vip');", ADMIN)[0])


if __name__ == "__main__":
    unittest.main()
