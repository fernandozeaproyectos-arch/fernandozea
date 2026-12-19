"""Oratory Lab shared access: real PostgreSQL, temporary Unix socket only, no hosted connections.

Applies the actual drafts (foundation -> lab -> shared access) and checks who can read, write and
review, and that applying the shared-access migration leaves every lab row untouched.
"""
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PORT = "55441"
DENIED = "42501"


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


HOME, OTHER, DISABLED = 11, 12, 13          # programs: lab home ("oratoria"), another course, disabled
S_HOME, S_OTHER, S_SUSPENDED, S_DISABLED, S_EXPIRED, S_NONE = 1, 2, 3, 4, 5, 6
I_ASSIGNED, I_OTHER, ADMIN = 7, 8, 9
VIDEO_PUBLISHED, VIDEO_DRAFT = 41, 42


class OratoryLabSharedAccess(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bin_dir = "/usr/lib/postgresql/16/bin"
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.environment["PATH"] = f"{bin_dir}:{cls.environment.get('PATH', '')}"
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool, path=cls.environment["PATH"]):
                raise unittest.SkipTest(f"Missing {tool}")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-lab-", dir="/tmp"))
        os.chown(cls.directory, 1000, 1000)
        cls.prefix = ["setpriv", "--reuid=1000", "--regid=1000", "--clear-groups", "--"]
        cls.addClassCleanup(cls.cleanup)
        data = str(cls.directory / "data")
        cls.run_cmd(cls.prefix + ["initdb", "-D", data, "-A", "trust", "-U", "local_operator", "--no-locale"])
        cls.run_cmd(cls.prefix + ["pg_ctl", "-D", data, "-l", str(cls.directory / "server.log"),
                                  "-o", f"-k {cls.directory} -p {PORT} -c listen_addresses=''", "-w", "start"])
        cls.sql("""
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY, email_confirmed_at timestamptz);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
""")
        cls.sql((ROOT / "drafts" / "001_academy_foundation.sql").read_text())
        for n in range(1, 10):
            cls.sql(f"INSERT INTO auth.users VALUES ('{uid(n)}', now()); "
                    f"INSERT INTO public.academy_profiles(user_id,full_name) VALUES ('{uid(n)}','Temporary {n}');")
        roles = {n: "student" for n in range(1, 7)} | {I_ASSIGNED: "instructor", I_OTHER: "instructor", ADMIN: "admin"}
        for n, role in roles.items():
            cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(n)}','{role}');")
        for n, enabled in [(HOME, True), (OTHER, True), (DISABLED, False)]:
            cls.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) "
                    f"VALUES ('{uid(n)}','p{n}','Program {n}',{str(enabled).lower()});")
        enrollments = [
            (21, S_HOME, HOME, "active", "now()", "NULL"),
            (22, S_OTHER, OTHER, "active", "now()", "NULL"),
            (23, S_SUSPENDED, OTHER, "suspended", "now()", "NULL"),
            (24, S_DISABLED, DISABLED, "active", "now()", "NULL"),
            (25, S_EXPIRED, OTHER, "active", "now()-interval '2 days'", "now()-interval '1 day'"),
        ]
        for n, student, program, status, start, end in enrollments:
            cls.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status,starts_at,ends_at) "
                    f"VALUES ('{uid(n)}','{uid(student)}','{uid(program)}','{status}',{start},{end});")
        cls.sql(f"INSERT INTO public.academy_instructor_assignments(enrollment_id,instructor_id) "
                f"VALUES ('{uid(22)}','{uid(I_ASSIGNED)}');")
        cls.sql((ROOT / "drafts" / "academy_oratory_lab.sql").read_text())
        category = cls.sql(f"SELECT id FROM public.academy_lab_categories WHERE program_id='{uid(HOME)}' ORDER BY sort_order LIMIT 1;")
        cls.sql(f"""
INSERT INTO public.academy_lab_videos(program_id,id,youtube_id,title,category_ids,published)
VALUES ('{uid(HOME)}','{uid(VIDEO_PUBLISHED)}','MM5X4gCnaiQ','Publicado','{{{category}}}',true),
       ('{uid(HOME)}','{uid(VIDEO_DRAFT)}','xDzas4CAAfY','Borrador','{{}}',false);
INSERT INTO public.academy_lab_activity(program_id,video_id,student_id,viewed_at,reflection)
VALUES ('{uid(HOME)}','{uid(VIDEO_PUBLISHED)}','{uid(S_HOME)}',now(),'Reflexión existente');
""")
        cls.category = category
        # Behaviour of the installed version, before the migration.
        cls.before_other_student = cls.attempt(cls.catalog(), S_OTHER)
        cls.before_instructor = cls.attempt(cls.catalog(), I_ASSIGNED)
        cls.snapshot_before = cls.snapshot()
        cls.sql((ROOT / "drafts" / "academy_oratory_lab_shared_access.sql").read_text())
        cls.snapshot_after = cls.snapshot()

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
             "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose", "-Atq"],
            input="\\set VERBOSITY verbose\n" + query, text=True, capture_output=True, env=cls.environment)

    @classmethod
    def sql(cls, query):
        result = cls.psql(query)
        if result.returncode:
            raise AssertionError(result.stderr)
        lines = result.stdout.strip().splitlines()
        return lines[-1] if lines else ""

    @classmethod
    def attempt(cls, query, user=None, role="authenticated"):
        """Runs as an app user inside a rolled-back transaction. Returns (ok, last line or error)."""
        wrapped = (f"BEGIN; SET LOCAL ROLE {role}; "
                   f"SELECT set_config('request.jwt.claim.sub','{uid(user) if user else ''}',true);\n"
                   f"{query}\nROLLBACK;")
        result = cls.psql(wrapped)
        if result.returncode:
            return False, result.stderr
        lines = result.stdout.strip().splitlines()
        return True, lines[-1] if lines else ""

    @staticmethod
    def catalog(admin=False):
        return (f"SELECT jsonb_array_length(c->'videos') || ':' || jsonb_array_length(c->'activity') "
                f"FROM public.academy_lab_catalog('{uid(HOME)}', {str(admin).lower()}) AS c;")

    @staticmethod
    def write(payload):
        return f"SELECT public.academy_lab_write('{uid(HOME)}', '{payload}'::jsonb);"

    @staticmethod
    def review(student):
        return f"SELECT count(*) FROM public.academy_admin_lab_review('{uid(HOME)}','{uid(student)}');"

    @classmethod
    def snapshot(cls):
        return cls.sql("""
SELECT (SELECT count(*) FROM public.academy_lab_categories) || '|' ||
       (SELECT count(*) FROM public.academy_lab_videos) || '|' ||
       (SELECT count(*) FROM public.academy_lab_activity) || '|' ||
       (SELECT md5(string_agg(to_jsonb(v)::text, ',' ORDER BY v.id)) FROM public.academy_lab_videos v) || '|' ||
       (SELECT md5(string_agg(to_jsonb(a)::text, ',' ORDER BY a.video_id, a.student_id)) FROM public.academy_lab_activity a);
""")

    @classmethod
    def cleanup(cls):
        try:
            if (cls.directory / "data" / "postmaster.pid").exists():
                cls.run_cmd(cls.prefix + ["pg_ctl", "-D", str(cls.directory / "data"), "-m", "immediate", "-w", "stop"])
        finally:
            shutil.rmtree(cls.directory)

    def assertDenied(self, outcome):
        ok, detail = outcome
        self.assertFalse(ok, f"Expected denial, got {detail}")
        self.assertIn(DENIED, detail)

    # --- Baseline: the problem this migration fixes -------------------------------------------
    def test_before_migration_other_course_and_instructor_were_denied(self):
        self.assertDenied(self.before_other_student)
        self.assertDenied(self.before_instructor)

    def test_migration_leaves_every_lab_row_untouched(self):
        self.assertEqual(self.snapshot_before, self.snapshot_after)

    # --- Students ------------------------------------------------------------------------------
    def test_home_course_student_still_reads_published_videos_and_own_activity(self):
        self.assertEqual(self.attempt(self.catalog(), S_HOME), (True, "1:1"))

    def test_student_of_another_course_reads_published_videos(self):
        self.assertEqual(self.attempt(self.catalog(), S_OTHER), (True, "1:0"))

    def test_student_of_another_course_saves_own_activity(self):
        payload = f'{{"action":"activity","video_id":"{uid(VIDEO_PUBLISHED)}","viewed":true,"favorite":true,"reflection":"Nota"}}'
        ok, _ = self.attempt(self.write(payload) + "\n" + self.catalog(), S_OTHER)
        self.assertTrue(ok)

    def test_inactive_or_missing_enrollment_is_denied(self):
        for student in (S_SUSPENDED, S_DISABLED, S_EXPIRED, S_NONE):
            with self.subTest(student=student):
                self.assertDenied(self.attempt(self.catalog(), student))

    def test_anonymous_cannot_execute(self):
        ok, detail = self.attempt(self.catalog(), role="anon")
        self.assertFalse(ok)
        self.assertIn("permission denied", detail)

    def test_students_cannot_edit_library_or_use_admin_view(self):
        video = f'{{"action":"video","video":{{"youtube_id":"dnxBjoyKzD0","title":"X","thumbnail":"","category_ids":[],"classification":"good","description":"","observation":"","question":"","start_seconds":null,"end_seconds":null,"sort_order":0,"featured":false,"published":false}}}}'
        for student in (S_HOME, S_OTHER):
            with self.subTest(student=student):
                self.assertDenied(self.attempt(self.write(video), student))
                self.assertDenied(self.attempt(self.catalog(admin=True), student))
                self.assertDenied(self.attempt(self.review(S_HOME), student))

    # --- Instructors ---------------------------------------------------------------------------
    def test_instructor_reads_published_catalog_only(self):
        self.assertEqual(self.attempt(self.catalog(), I_ASSIGNED), (True, "1:0"))
        self.assertDenied(self.attempt(self.catalog(admin=True), I_ASSIGNED))

    def test_instructor_reviews_only_assigned_students(self):
        payload = f'{{"action":"activity","video_id":"{uid(VIDEO_PUBLISHED)}","viewed":true}}'
        query = (f"SET LOCAL request.jwt.claim.sub = '{uid(S_OTHER)}'; {self.write(payload)}\n"
                 f"SET LOCAL request.jwt.claim.sub = '{uid(I_ASSIGNED)}'; {self.review(S_OTHER)}")
        self.assertEqual(self.attempt(query, S_OTHER), (True, "1"))
        self.assertDenied(self.attempt(self.review(S_HOME), I_ASSIGNED))
        self.assertDenied(self.attempt(self.review(S_OTHER), I_OTHER))

    def test_instructor_cannot_edit_library(self):
        category = f'{{"action":"category","name":"Nueva","sort_order":9}}'
        self.assertDenied(self.attempt(self.write(category), I_ASSIGNED))

    # --- Administrators ------------------------------------------------------------------------
    def test_admin_keeps_full_access(self):
        self.assertEqual(self.attempt(self.catalog(admin=True), ADMIN), (True, "2:0"))
        self.assertEqual(self.attempt(self.review(S_HOME), ADMIN), (True, "1"))
        category = f'{{"action":"category","name":"Nueva","sort_order":9}}'
        self.assertTrue(self.attempt(self.write(category), ADMIN)[0])


if __name__ == "__main__":
    unittest.main()
