"""Real PostgreSQL RLS tests. Temporary Unix socket only; no hosted connections."""
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


class LocalPermissions(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool):
                raise RuntimeError(f"Missing {tool}; installation requires separate approval")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-rls-", dir="/tmp"))
        os.chown(cls.directory, 1000, 1000)
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.prefix = ["setpriv", "--reuid=1000", "--regid=1000", "--clear-groups", "--"]
        cls.addClassCleanup(cls.cleanup)
        cls.command(cls.prefix + ["initdb", "-D", str(cls.directory / "data"), "-A", "trust", "-U", "local_operator", "--no-locale"])
        cls.command(cls.prefix + ["pg_ctl", "-D", str(cls.directory / "data"), "-l", str(cls.directory / "server.log"), "-o", f"-k {cls.directory} -p 55439 -c listen_addresses=''", "-w", "start"])
        cls.sql("""
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY, email_confirmed_at timestamptz);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
""")
        cls.sql((ROOT / "drafts" / "001_academy_foundation.sql").read_text())
        for n in range(1, 6):
            cls.sql(f"INSERT INTO auth.users VALUES ('{uid(n)}', now()); INSERT INTO public.academy_profiles(user_id,full_name) VALUES ('{uid(n)}','Temporary user {n}');")
        for n, role in [(1, "student"), (2, "student"), (3, "instructor"), (4, "admin"), (5, "student")]:
            cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(n)}','{role}');")
        for n in range(11, 17):
            cls.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) VALUES ('{uid(n)}','test-{n}','Temporary program {n}', {str(n != 16).lower()});")
        for n, program, status, end, start in [
            (21, 11, "active", "NULL", "now()"),
            (22, 12, "suspended", "NULL", "now()"),
            (23, 13, "revoked", "NULL", "now()"),
            (24, 14, "active", "now()-interval '1 day'", "now()-interval '2 days'"),
            (25, 15, "active", "NULL", "now()+interval '1 day'"),
            (26, 16, "active", "NULL", "now()"),
        ]:
            cls.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status,starts_at,ends_at) VALUES ('{uid(n)}','{uid(1)}','{uid(program)}','{status}',{start},{end});")
        cls.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status) VALUES ('{uid(27)}','{uid(2)}','{uid(11)}','active'); INSERT INTO public.academy_instructor_assignments(enrollment_id,instructor_id) VALUES ('{uid(21)}','{uid(3)}');")

    @classmethod
    def command(cls, args, input=None):
        result = subprocess.run(args, input=input, text=True, capture_output=True, env=cls.environment)
        if result.returncode:
            raise RuntimeError(result.stderr)
        return result

    @classmethod
    def sql(cls, query, user=None, role="authenticated", deny=False):
        if user is not None or role == "anon":
            query = f"BEGIN; SET LOCAL ROLE {role}; SELECT set_config('request.jwt.claim.sub','{uid(user) if user else ''}',true);\n" + query + "\nROLLBACK;"
        result = subprocess.run(["psql", "-X", "-h", str(cls.directory), "-p", "55439", "-U", "local_operator", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-Atq"], input=query, text=True, capture_output=True, env=cls.environment)
        if deny:
            if result.returncode == 0 or "permission denied" not in result.stderr:
                raise AssertionError(f"Expected permission denial: {result.stdout} {result.stderr}")
        elif result.returncode:
            raise AssertionError(result.stderr)
        return result.stdout.strip().splitlines()[-1] if result.stdout.strip() else ""

    @classmethod
    def cleanup(cls):
        try:
            if (cls.directory / "data" / "postmaster.pid").exists():
                cls.command(cls.prefix + ["pg_ctl", "-D", str(cls.directory / "data"), "-m", "immediate", "-w", "stop"])
        finally:
            shutil.rmtree(cls.directory)

    def test_student_reads_only_own_profile_and_enrollments(self):
        self.assertEqual(self.sql("SELECT count(*) FROM public.academy_profiles;", 1), "1")
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_profiles WHERE user_id='{uid(2)}';", 1), "0")
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_enrollments WHERE student_id='{uid(2)}';", 1), "0")

    def test_student_can_edit_self_but_not_other_profile(self):
        self.assertEqual(self.sql(f"WITH changed AS (UPDATE public.academy_profiles SET preferred_name='Allowed' WHERE user_id='{uid(1)}' RETURNING user_id) SELECT count(*) FROM changed;", 1), "1")
        self.assertEqual(self.sql(f"WITH changed AS (UPDATE public.academy_profiles SET preferred_name='Denied' WHERE user_id='{uid(2)}' RETURNING user_id) SELECT count(*) FROM changed;", 1), "0")

    def test_instructor_reads_assigned_student_only(self):
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_profiles WHERE user_id='{uid(1)}';", 3), "1")
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_profiles WHERE user_id='{uid(2)}';", 3), "0")
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_enrollments WHERE id='{uid(27)}';", 3), "0")
        self.assertEqual(self.sql(f"WITH changed AS (UPDATE public.academy_profiles SET preferred_name='Denied' WHERE user_id='{uid(1)}' RETURNING user_id) SELECT count(*) FROM changed;", 3), "0")

    def test_active_enrollment_allows_program(self):
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_programs WHERE id='{uid(11)}';", 1), "1")

    def test_suspended_enrollment_blocks_program(self):
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_programs WHERE id='{uid(12)}';", 1), "0")

    def test_revoked_enrollment_blocks_program(self):
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_programs WHERE id='{uid(13)}';", 1), "0")

    def test_expired_enrollment_blocks_program(self):
        self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_programs WHERE id='{uid(14)}';", 1), "0")

    def test_future_enrollment_and_disabled_program_block_access(self):
        for program in (15, 16):
            with self.subTest(program=program):
                self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_programs WHERE id='{uid(program)}';", 1), "0")

    def test_account_and_student_role_without_enrollment_grant_no_access(self):
        self.assertEqual(self.sql("SELECT count(*) FROM public.academy_profiles;", 5), "1")
        self.assertEqual(self.sql("SELECT count(*) FROM public.academy_programs;", 5), "0")

    def test_all_users_including_admin_cannot_write_roles(self):
        for user in range(1, 6):
            for query in (
                f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(user)}','admin');",
                f"UPDATE public.academy_user_roles SET role='admin' WHERE user_id='{uid(user)}';",
                f"DELETE FROM public.academy_user_roles WHERE user_id='{uid(user)}';",
            ):
                with self.subTest(user=user, query=query.split()[0]):
                    self.sql(query, user, deny=True)

    def test_student_cannot_activate_suspended_enrollment(self):
        self.assertEqual(self.sql(f"WITH changed AS (UPDATE public.academy_enrollments SET status='active' WHERE id='{uid(22)}' RETURNING id) SELECT count(*) FROM changed;", 1), "0")

    def test_instructor_cannot_assign_self(self):
        query = f"INSERT INTO public.academy_instructor_assignments VALUES ('{uid(27)}','{uid(3)}',now());"
        with self.assertRaisesRegex(AssertionError, "row-level security"):
            self.sql(query, 3)

    def test_admin_suspension_revocation_and_reactivation_take_effect(self):
        for state, expected in [("suspended", "0"), ("revoked", "0"), ("active", "1")]:
            self.sql(f"BEGIN; SET LOCAL ROLE authenticated; SELECT set_config('request.jwt.claim.sub','{uid(4)}',true); UPDATE public.academy_enrollments SET status='{state}' WHERE id='{uid(21)}'; COMMIT;")
            self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_programs WHERE id='{uid(11)}';", 1), expected)
            self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_profiles WHERE user_id='{uid(1)}';", 3), expected)

    def test_anonymous_reads_and_helper_calls_are_rejected(self):
        for table in ("profiles", "user_roles", "programs", "enrollments", "instructor_assignments"):
            self.sql(f"SELECT * FROM public.academy_{table};", role="anon", deny=True)
        self.sql("SELECT public.academy_is_admin();", role="anon", deny=True)

    def test_removed_assignment_immediately_blocks_instructor(self):
        self.sql(f"DELETE FROM public.academy_instructor_assignments WHERE enrollment_id='{uid(21)}';")
        try:
            self.assertEqual(self.sql(f"SELECT count(*) FROM public.academy_profiles WHERE user_id='{uid(1)}';", 3), "0")
            self.assertEqual(self.sql("SELECT count(*) FROM public.academy_programs;", 3), "0")
        finally:
            self.sql(f"INSERT INTO public.academy_instructor_assignments VALUES ('{uid(21)}','{uid(3)}',now());")


if __name__ == "__main__":
    unittest.main(verbosity=2)