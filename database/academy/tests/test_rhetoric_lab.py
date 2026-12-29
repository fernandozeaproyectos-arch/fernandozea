"""Laboratorio de Retórica (migration 0011): real PostgreSQL, temporary Unix socket only.

Applies every migration in order and checks that each student only reaches their own progress, that the
counters and spaced review follow the transparent rules, that the instructor's review validates
application or mastery, and that only the administrator edits content or creates program challenges.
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
PORT = "55447"


def uid(number):
    return f"00000000-0000-0000-0000-{number:012d}"


PROGRAM = 11
SELF_PACED, MENTORED, OUTSIDER, ADMIN, INSTRUCTOR, INSTRUCTOR_OTHER = 1, 2, 4, 9, 7, 8


class RhetoricLab(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bin_dir = "/usr/lib/postgresql/16/bin"
        cls.environment = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
        cls.environment["LC_ALL"] = "C"
        cls.environment["PATH"] = f"{bin_dir}:{cls.environment.get('PATH', '')}"
        for tool in ("initdb", "pg_ctl", "psql", "setpriv"):
            if not shutil.which(tool, path=cls.environment["PATH"]):
                raise unittest.SkipTest(f"Missing {tool}")
        cls.directory = Path(tempfile.mkdtemp(prefix="academy-rhetoric-", dir="/tmp"))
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
        for n in (SELF_PACED, MENTORED, OUTSIDER, ADMIN, INSTRUCTOR, INSTRUCTOR_OTHER):
            cls.sql(f"INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data) "
                    f"VALUES ('{uid(n)}','u{n}@example.test',now(),'{{\"full_name\":\"Persona {n}\"}}');")
        for n in (SELF_PACED, MENTORED, OUTSIDER):
            cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(n)}','student');")
        cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(ADMIN)}','admin');")
        for n in (INSTRUCTOR, INSTRUCTOR_OTHER):
            cls.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(n)}','instructor');")
        cls.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) VALUES ('{uid(PROGRAM)}','p','Habla con Impacto',true);")
        for n, student in [(21, SELF_PACED), (22, MENTORED)]:
            cls.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status) "
                    f"VALUES ('{uid(n)}','{uid(student)}','{uid(PROGRAM)}','active');")
        cls.sql("INSERT INTO public.academy_profiles(user_id,full_name) SELECT id, email FROM auth.users ON CONFLICT DO NOTHING;")
        cls.sql(f"INSERT INTO public.academy_instructor_assignments(enrollment_id,instructor_id) "
                f"VALUES ('{uid(22)}','{uid(INSTRUCTOR)}');")
        for name in sorted(path.name for path in MIGRATIONS.glob("00*.sql"))[2:]:
            cls.sql((MIGRATIONS / name).read_text())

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

    P = None

    def call(self, query, user):
        ok, out = self.attempt(query, user, commit=True)
        self.assertTrue(ok, out)
        return out

    def state(self, user):
        return json.loads(self.call(f"SELECT public.academy_rhetoric_state('{uid(PROGRAM)}');", user))

    def record(self, user, kind, resources, correct="NULL", total="NULL", scores="NULL", data="{}"):
        arr = "ARRAY[" + ",".join(f"'{r}'" for r in resources) + "]::text[]"
        return self.attempt(
            f"SELECT public.academy_rhetoric_record('{uid(PROGRAM)}','{kind}',{arr},'{data}'::jsonb,30,"
            f"{correct}::smallint,{total}::smallint,{scores}::smallint[],NULL);", user, commit=True)

    def progress(self, user, resource):
        rows = [g for g in self.state(user)["progress"] if g["resource_id"] == resource]
        return rows[0] if rows else None

    def test_outsiders_and_anonymous_are_denied(self):
        self.assertFalse(self.attempt(f"SELECT public.academy_rhetoric_state('{uid(PROGRAM)}');", OUTSIDER)[0])
        self.assertFalse(self.attempt(f"SELECT public.academy_rhetoric_state('{uid(PROGRAM)}');", None)[0])
        self.assertFalse(self.attempt("SELECT count(*) FROM public.academy_rhetoric_progress;", SELF_PACED)[0])
        self.assertFalse(self.attempt(
            f"SELECT public.academy_rhetoric_snapshot('{uid(MENTORED)}','{uid(PROGRAM)}',10);", SELF_PACED)[0])

    def test_counters_follow_the_rules_and_stay_private(self):
        r = "antitesis"
        self.assertTrue(self.record(SELF_PACED, "conoce", [r])[0])
        g = self.progress(SELF_PACED, r)
        self.assertIsNotNone(g["explored_at"])
        for correct in (1, 1, 0, 1):
            self.assertTrue(self.record(SELF_PACED, "identifica", [r], correct, 1)[0])
        g = self.progress(SELF_PACED, r)
        self.assertEqual((g["identify_ok"], g["identify_total"]), (3, 4))
        self.assertEqual(g["box"], 2)  # right, right (box 2), miss (back to 1), right (2)
        self.record(SELF_PACED, "transforma", [r])
        self.record(SELF_PACED, "improvisa", [r], scores="ARRAY[3,3,2,2]")
        self.record(SELF_PACED, "improvisa", [r], scores="ARRAY[4,4,3,3]")
        g = self.progress(SELF_PACED, r)
        self.assertEqual((g["written"], g["oral"]), (1, 2))
        self.assertEqual(g["applied_days"], 1)  # same day counts once
        self.assertIsNone(self.progress(MENTORED, r))
        self.assertEqual(self.state(SELF_PACED)["totals"]["activities"], 8)

    def test_invalid_input_is_rejected(self):
        self.assertFalse(self.record(SELF_PACED, "hackeo", ["antitesis"])[0])
        self.assertFalse(self.record(SELF_PACED, "identifica", ["Antítesis"], 1, 1)[0])
        self.assertFalse(self.record(SELF_PACED, "improvisa", ["antitesis"], scores="ARRAY[5,1,1,1]")[0])
        self.assertFalse(self.record(SELF_PACED, "identifica", ["antitesis"], 2, 1)[0])

    def test_repertoire_is_personal(self):
        saved = self.call(f"SELECT public.academy_rhetoric_repertoire_save('{uid(PROGRAM)}','antitesis',"
                          f"'Un jefe da órdenes; un líder da ejemplo.','Para mi junta');", MENTORED)
        self.call(f"SELECT public.academy_rhetoric_repertoire_delete('{uid(PROGRAM)}','{saved}');", SELF_PACED)
        self.assertEqual(len(self.state(MENTORED)["repertoire"]), 1)
        self.call(f"SELECT public.academy_rhetoric_repertoire_delete('{uid(PROGRAM)}','{saved}');", MENTORED)
        self.assertEqual(len(self.state(MENTORED)["repertoire"]), 0)

    def test_profile_and_reports_are_kept(self):
        self.call(f"SELECT public.academy_rhetoric_set_profile('{uid(PROGRAM)}','certamen','Responder al jurado',"
                  f"'{{\"score\":4}}'::jsonb,NULL);", MENTORED)
        self.call(f"SELECT public.academy_rhetoric_set_profile('{uid(PROGRAM)}',NULL,NULL,NULL,"
                  f"'{{\"done\":true}}'::jsonb);", MENTORED)
        profile = self.state(MENTORED)["profile"]
        self.assertEqual(profile["profile"], "certamen")
        self.assertEqual(profile["diagnostic"], {"score": 4})
        self.assertEqual(profile["final_report"], {"done": True})
        self.assertFalse(self.attempt(f"SELECT public.academy_rhetoric_set_profile('{uid(PROGRAM)}','pirata',"
                                      f"NULL,NULL,NULL);", MENTORED, commit=True)[0])

    def test_instructor_review_validates_application_and_mastery(self):
        ok, activity = self.record(MENTORED, "combinacion", ["metafora", "anafora"], scores="ARRAY[2,2,2,2]",
                                   data='{"forReview":true}')
        self.assertTrue(ok)
        review = (f"SELECT public.academy_admin_rhetoric_review('{uid(PROGRAM)}','{activity}',"
                  f"ARRAY[3,4,4,3,3,3,3,3,0,3,3,3]::smallint[],'Muy natural');")
        self.assertFalse(self.attempt(review, SELF_PACED)[0])
        self.assertFalse(self.attempt(review, INSTRUCTOR_OTHER)[0])
        self.call(review, INSTRUCTOR)
        g = self.progress(MENTORED, "metafora")
        self.assertEqual(g["teacher_level"], 6)
        overview = self.call(f"SELECT jsonb_agg(o) FROM public.academy_admin_rhetoric_overview('{uid(PROGRAM)}') o;", INSTRUCTOR)
        self.assertEqual([o["student_id"] for o in json.loads(overview)], [uid(MENTORED)])
        everyone = json.loads(self.call(
            f"SELECT jsonb_agg(o) FROM public.academy_admin_rhetoric_overview('{uid(PROGRAM)}') o;", ADMIN))
        self.assertEqual(len(everyone), 2)

    def test_only_admin_creates_program_challenges_and_content(self):
        create = (f"SELECT public.academy_admin_rhetoric_assign('{uid(PROGRAM)}',NULL,NULL,'reto-semanal',"
                  f"'Semana de la antítesis','Usa dos antítesis al día',ARRAY['antitesis'],CURRENT_DATE,NULL,true);")
        self.assertFalse(self.attempt(create, INSTRUCTOR)[0])
        self.call(create, ADMIN)
        personal = (f"SELECT public.academy_admin_rhetoric_assign('{uid(PROGRAM)}',NULL,'{uid(MENTORED)}','ejercicio',"
                    f"'Practica la metáfora','Tres metáforas sobre tu causa',ARRAY['metafora'],CURRENT_DATE,NULL,true);")
        self.call(personal, INSTRUCTOR)
        self.assertFalse(self.attempt(personal.replace(uid(MENTORED), uid(SELF_PACED)), INSTRUCTOR)[0])
        titles = {a["title"] for a in self.state(MENTORED)["assignments"]}
        self.assertEqual(titles, {"Semana de la antítesis", "Practica la metáfora"})
        self.assertNotIn("Practica la metáfora", {a["title"] for a in self.state(SELF_PACED)["assignments"]})
        items = '[{"id":"antitesis","kind":"recurso","data":{"simple":"Editado"},"active":false}]'
        save = f"SELECT public.academy_admin_rhetoric_content_save('{uid(PROGRAM)}','{items}'::jsonb);"
        self.assertFalse(self.attempt(save, INSTRUCTOR)[0])
        self.call(save, ADMIN)
        rows = json.loads(self.call(
            f"SELECT jsonb_agg(c) FROM public.academy_rhetoric_content_list('{uid(PROGRAM)}') c;", SELF_PACED))
        self.assertEqual(rows[0]["data"], {})
        self.assertFalse(rows[0]["active"])
        stats = json.loads(self.call(f"SELECT public.academy_admin_rhetoric_stats('{uid(PROGRAM)}');", ADMIN))
        self.assertIn("by_kind", stats)
        self.assertFalse(self.attempt(f"SELECT public.academy_admin_rhetoric_stats('{uid(PROGRAM)}');", INSTRUCTOR)[0])


    def test_paste_file_can_run_again_and_other_programs_can_train(self):
        # The file for the Lovable Cloud editor re-applies cleanly on a database that already has 0011.
        self.sql((ROOT / "academy-local" / "APLICAR-LABORATORIO-RETORICA.sql").read_text())
        # A student enrolled only in another program (e.g. the Club) can use the shared laboratory.
        self.sql(f"INSERT INTO public.academy_programs(id,slug,title,enabled) VALUES ('{uid(30)}','club','Club',true) "
                 "ON CONFLICT DO NOTHING;")
        self.sql(f"INSERT INTO auth.users(id,email,email_confirmed_at) VALUES ('{uid(31)}','u31@example.test',now()) "
                 "ON CONFLICT DO NOTHING;")
        self.sql(f"INSERT INTO public.academy_user_roles(user_id,role) VALUES ('{uid(31)}','student') ON CONFLICT DO NOTHING;")
        self.sql(f"INSERT INTO public.academy_enrollments(id,student_id,program_id,status) "
                 f"VALUES ('{uid(32)}','{uid(31)}','{uid(30)}','active') ON CONFLICT DO NOTHING;")
        self.assertTrue(self.record(31, "conoce", ["metafora"])[0])
        overview = json.loads(self.call(
            f"SELECT jsonb_agg(student_id) FROM public.academy_admin_rhetoric_overview('{uid(PROGRAM)}');", ADMIN))
        self.assertIn(uid(31), overview)
        self.assertEqual(len(overview), len(set(overview)))


if __name__ == "__main__":
    unittest.main()
