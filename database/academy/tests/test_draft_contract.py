"""Static SQL contract checks only; not database execution or RLS proof."""
import re
import unittest
from pathlib import Path

SQL = (Path(__file__).resolve().parents[1] / "drafts" / "001_academy_foundation.sql").read_text()


class DraftContract(unittest.TestCase):
    def test_every_table_has_grants_and_rls(self):
        tables = re.findall(r"CREATE TABLE public\.(\w+)", SQL)
        self.assertEqual(len(tables), 5)
        for table in tables:
            self.assertRegex(SQL, rf"GRANT ALL ON public\.{table} TO service_role;")
            self.assertIn(f"ALTER TABLE public.{table} ENABLE ROW LEVEL SECURITY;", SQL)

    def test_roles_cannot_be_self_granted(self):
        self.assertIn("REVOKE INSERT, UPDATE, DELETE ON public.academy_user_roles FROM authenticated;", SQL)
        role_policies = re.findall(r"CREATE POLICY .*? ON public\.academy_user_roles FOR (\w+)", SQL)
        self.assertEqual(role_policies, ["SELECT"])

    def test_profile_and_instructor_identity_guards(self):
        self.assertIn("USING (user_id = auth.uid() OR public.academy_is_admin() OR public.academy_can_view_student(user_id))", SQL)
        self.assertIn("a.enrollment_id = e.id AND a.instructor_id = auth.uid()", SQL)
        self.assertIn("r.user_id = auth.uid() AND r.role = 'instructor'", SQL)

    def test_only_active_enrollment_contributes_access(self):
        helper = SQL.split("CREATE FUNCTION public.academy_can_view_enrollment", 1)[1].split("$$;", 1)[0]
        self.assertIn("e.status = 'active'", helper)
        self.assertIn("e.starts_at <= now()", helper)
        self.assertIn("e.ends_at > now()", helper)
        self.assertIn("p.id = e.program_id AND p.enabled", helper)
        self.assertIn("e.student_id = auth.uid()", helper)
        self.assertIn("r.role = 'student'", helper)

    def test_program_policy_requires_enrollment_helper(self):
        self.assertIn("USING (public.academy_is_admin() OR public.academy_can_access_program(id))", SQL)
        self.assertIn("e.program_id = target_program AND public.academy_can_view_enrollment(e.id)", SQL)


if __name__ == "__main__":
    unittest.main()