"""Final exam (class 12): real PostgreSQL, temporary Unix socket only.

Applies the migrations the feature depends on (0000, 0001, 0004, 0006, 0008, 0009) and 0010, then
checks the 4–8 minute limit of the final exam, that a student never sees the draft dictamen, and
that only an administrator approves it. No hosted connections; the cluster is removed afterwards.
"""
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MIGRATIONS = ROOT / "drizzle" / "migrations"
PORT = "55443"


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


PROGRAM = 11
SELF_PACED, MENTORED, OUTSIDER, ADMIN = 1, 2, 4, 9


class FinalExam(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bin_dir = "/usr/lib/postgresql/16/bin"
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.environment["PATH"] = f"{bin_dir}:{cls.environment.get('PATH', '')}"
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool, path=cls.environment["PATH"]):
                raise unittest.SkipTest(f"Missing {tool}")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-final-", dir="/tmp"))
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
CREATE TABLE storage.objects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text, name text, metadata jsonb);
CREATE TABLE storage.buckets (id text PRIMARY KEY, name text, public boolean, file_size_limit bigint,
  allowed_mime_types text[]);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
""")
        for name in ("0000_academy_invited_accounts.sql", "0001_academy_private_course_access.sql"):
            cls.sql((MIGRATIONS / name).read_text())
        for n in (SELF_PACED, MENTORED, OUTSIDER, ADMIN):
            cls.sql(f"INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data) "
                    f"VALUES ('{uid(n)}','u{n}@example.test',now(),'{{\"full_name\":\"Persona {n}\"}}');")
        for n in (SELF_PACED, MENTORED, OUTSIDER):
            cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(n)}','student');")
        cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(ADMIN)}','admin');")
        cls.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) VALUES ('{uid(PROGRAM)}','p','Habla con Impacto',true);")
        for n, student in [(21, SELF_PACED), (22, MENTORED)]:
            cls.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status) "
                    f"VALUES ('{uid(n)}','{uid(student)}','{uid(PROGRAM)}','active');")
        for name in sorted(path.name for path in MIGRATIONS.glob("00*.sql"))[2:]:
            cls.sql((MIGRATIONS / name).read_text())
        # The paste-ready file for Lovable Cloud must run again without errors.
        cls.sql((ROOT / "academy-local" / "APLICAR-EN-LOVABLE-CLOUD.sql").read_text())
        program = uid(PROGRAM)
        for student in (SELF_PACED, MENTORED):
            cls.sql(f"INSERT INTO public.academy_class_access VALUES ('{program}','{uid(student)}',12),"
                    f"('{program}','{uid(student)}',3);")
        cls.final_question = cls.sql(
            "INSERT INTO public.academy_practice_questions(lesson,category,difficulty,prompt) "
            "VALUES (12,'criterio',1,'Entrega de la clase 12 · Examen final') RETURNING id;")
        cls.class_question = cls.sql(
            "INSERT INTO public.academy_practice_questions(lesson,category,difficulty,prompt) "
            "VALUES (3,'criterio',1,'Entrega de la clase 03 · Práctica') RETURNING id;")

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

    def new_attempt(self, student, question):
        attempt = self.sql(
            f"INSERT INTO public.academy_practice_attempts(program_id,student_id,question_id) "
            f"VALUES ('{uid(PROGRAM)}','{uid(student)}',{question}) RETURNING id;")
        self.sql(f"INSERT INTO storage.objects(bucket_id,name,metadata) VALUES "
                 f"('academy-recordings','{attempt}','{{\"mimetype\":\"video/webm\"}}');")
        return attempt

    def submit(self, student, attempt, seconds):
        return self.attempt(
            f"SELECT public.academy_practice_submit('{uid(PROGRAM)}','{attempt}',{seconds});", student)

    def test_final_exam_lasts_up_to_eight_minutes_other_classes_three(self):
        final = self.new_attempt(SELF_PACED, self.final_question)
        self.assertFalse(self.submit(SELF_PACED, final, 481)[0])
        self.assertTrue(self.submit(SELF_PACED, final, 470)[0])
        practice = self.new_attempt(MENTORED, self.class_question)
        self.assertFalse(self.submit(MENTORED, practice, 240)[0])
        self.assertTrue(self.submit(MENTORED, practice, 170)[0])

    def test_draft_is_hidden_until_the_instructor_approves(self):
        attempt = self.new_attempt(MENTORED, self.final_question)
        self.sql(f"SELECT set_config('request.jwt.claim.sub','{uid(MENTORED)}',false);"
                 f"UPDATE public.academy_practice_attempts SET submitted_at=now(),duration_seconds=300 "
                 f"WHERE id='{attempt}';")
        draft = json.dumps({"version": 1, "summary": "Borrador"})
        self.sql(f"INSERT INTO public.academy_final_reviews(attempt_id,draft) VALUES ('{attempt}','{draft}');")
        # The student sees that a dictamen exists, never the draft.
        ok, row = self.attempt(f"SELECT has_draft::text || '|' || coalesce(published::text,'') "
                               f"FROM public.academy_final_review('{uid(PROGRAM)}') WHERE attempt_id='{attempt}';",
                               MENTORED)
        self.assertEqual((ok, row), (True, "true|"))
        # Nobody but an administrator reads drafts or approves.
        for user in (MENTORED, OUTSIDER, SELF_PACED):
            self.assertFalse(self.attempt(
                f"SELECT * FROM public.academy_admin_final_reviews('{uid(PROGRAM)}');", user)[0])
            self.assertFalse(self.attempt(
                f"SELECT public.academy_admin_final_approve('{uid(PROGRAM)}','{attempt}','{{}}'::jsonb,"
                f"ARRAY[5,5,5,5,5]::smallint[],'');", user)[0])
        self.assertFalse(self.attempt(f"SELECT * FROM public.academy_final_reviews;", MENTORED)[0])
        ok, drafts = self.attempt(
            f"SELECT count(*) FROM public.academy_admin_final_reviews('{uid(PROGRAM)}') WHERE published IS NULL;",
            ADMIN)
        self.assertEqual((ok, drafts), (True, "1"))
        published = json.dumps({"version": 1, "summary": "Aprobado por tu instructor"})
        self.assertTrue(self.attempt(
            f"SELECT public.academy_admin_final_approve('{uid(PROGRAM)}','{attempt}','{published}'::jsonb,"
            f"ARRAY[4,4,3,4,5]::smallint[],'Muy bien');", ADMIN, commit=True)[0])
        ok, row = self.attempt(f"SELECT published->>'summary' FROM public.academy_final_review('{uid(PROGRAM)}') "
                               f"WHERE attempt_id='{attempt}';", MENTORED)
        self.assertEqual((ok, row), (True, "Aprobado por tu instructor"))
        self.assertEqual(self.sql(f"SELECT scores::text || feedback FROM public.academy_practice_attempts "
                                  f"WHERE id='{attempt}';"), "{4,4,3,4,5}Muy bien")
        ok, extras = self.attempt(
            f"SELECT (public.academy_admin_student_extras('{uid(PROGRAM)}','{uid(MENTORED)}')->'final_exam'"
            f"->>'approved_at') IS NOT NULL;", ADMIN)
        self.assertEqual((ok, extras), (True, "t"))

    def test_only_class_twelve_is_approved_as_final_exam(self):
        attempt = self.new_attempt(SELF_PACED, self.class_question)
        self.assertTrue(self.submit(SELF_PACED, attempt, 60)[0])
        ok, error = self.attempt(
            f"SELECT public.academy_admin_final_approve('{uid(PROGRAM)}','{attempt}','{{}}'::jsonb,"
            f"ARRAY[5,5,5,5,5]::smallint[],'');", ADMIN)
        self.assertFalse(ok)
        self.assertIn("22023", error)


if __name__ == "__main__":
    unittest.main()
