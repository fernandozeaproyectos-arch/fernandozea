"""Laboratorio de Oratoria: análisis profesional (migración 0009) sobre PostgreSQL desechable.

Reutiliza el entorno de test_oratory_lab_shared_access (borradores instalados) y aplica la migración
real: un análisis sin publicar nunca sale de la base de datos fuera de la vista administrativa.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import test_oratory_lab_shared_access as base  # noqa: E402

MIGRATION = Path(__file__).resolve().parents[3] / "drizzle" / "migrations" / "0009_academy_lab_analysis.sql"
uid = base.uid
HOME, ADMIN, S_HOME, S_OTHER, I_ASSIGNED = base.HOME, base.ADMIN, base.S_HOME, base.S_OTHER, base.I_ASSIGNED
VIDEO = base.VIDEO_PUBLISHED


class LabAnalysis(base.OratoryLabSharedAccess):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.before = cls.snapshot()
        cls.sql(MIGRATION.read_text())
        cls.after_rows = cls.sql("SELECT count(*) FROM public.academy_lab_videos WHERE analysis = '{}' AND NOT analysis_published;")

    @staticmethod
    def save(value, publish, video=VIDEO):
        return (f"SELECT public.academy_admin_lab_analysis('{uid(HOME)}','{uid(video)}',"
                f"'{value}'::jsonb,{str(publish).lower()});")

    @staticmethod
    def has_analysis(admin=False):
        return (f"SELECT coalesce(v ? 'analysis', false) || ':' || coalesce(v->'analysis'->>'verdict','') "
                f"FROM public.academy_lab_catalog('{uid(HOME)}', {str(admin).lower()}) AS c, "
                f"jsonb_array_elements(c->'videos') AS v WHERE v->>'id' = '{uid(VIDEO)}';")

    def test_existing_videos_start_without_analysis(self):
        self.assertEqual(self.after_rows, "2")

    def test_unpublished_analysis_stays_with_administration(self):
        query = self.save('{"verdict":"Gran apertura"}', False) + "\n" + self.has_analysis(True)
        self.assertEqual(self.attempt(query, ADMIN), (True, "true:Gran apertura"))

    def test_students_and_instructors_only_see_published_analysis(self):
        for viewer in (S_HOME, S_OTHER, I_ASSIGNED):
            with self.subTest(viewer=viewer):
                draft = self.save('{"verdict":"Borrador"}', False)
                published = self.save('{"verdict":"Publicado"}', True)
                script = (f"{draft}\nSELECT set_config('request.jwt.claim.sub','{uid(viewer)}',true);\n"
                          f"{self.has_analysis()}")
                self.assertEqual(self.attempt(script, ADMIN), (True, "false:"))
                script = script.replace(draft, published)
                self.assertEqual(self.attempt(script, ADMIN), (True, "true:Publicado"))

    def test_publishing_requires_a_verdict(self):
        ok, detail = self.attempt(self.save('{"summary":"Sin veredicto"}', True), ADMIN)
        self.assertFalse(ok)
        self.assertIn("22023", detail)

    def test_only_administrators_save_analysis(self):
        for user in (S_HOME, S_OTHER, I_ASSIGNED):
            with self.subTest(user=user):
                self.assertDenied(self.attempt(self.save('{"verdict":"X"}', True), user))

    def test_unknown_video_is_rejected(self):
        ok, detail = self.attempt(self.save('{"verdict":"X"}', False, video=99), ADMIN)
        self.assertFalse(ok)
        self.assertIn("22023", detail)

    def test_migration_keeps_existing_rows(self):
        # Only the three new columns are added; every previous value stays as it was.
        self.assertEqual(self.sql("SELECT count(*) FROM public.academy_lab_videos;"), self.before.split("|")[1])
