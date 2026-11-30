import importlib.util
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parents[1]
DATA = json.loads((ROOT / "manual.json").read_text())

class CourseContract(unittest.TestCase):
    def test_twelve_original_sessions_in_order(self):
        sessions = [u for u in DATA["units"] if u["kind"] == "session"]
        self.assertEqual([u["sessionNumber"] for u in sessions], list(range(1, 13)))
        self.assertEqual([u["sourcePages"] for u in sessions], [[n] for n in range(9, 21)])
        for unit in sessions:
            self.assertTrue(unit["title"].startswith(f'CLASE {unit["sessionNumber"]:02d} ·'))
            self.assertGreater(len(unit["blocks"]), 8)

    def test_introduction_sheets_and_four_annexes(self):
        self.assertEqual(len([u for u in DATA["units"] if u["kind"] == "introduction"]), 7)
        self.assertEqual([u["id"] for u in DATA["units"] if u["kind"] == "annex"],
                         ["anexo-a", "anexo-b", "anexo-c", "anexo-d"])
        annex = next(u for u in DATA["units"] if u["id"] == "anexo-a")
        numbers = [int(m.group(1)) for b in annex["blocks"] if (m := re.match(r"(\d+)\. ¿", b["text"]))]
        self.assertEqual(numbers, list(range(1, 51)))

    def test_no_public_import_or_copy(self):
        for base in (PROJECT / "src", PROJECT / "public"):
            for file in base.rglob("*"):
                if file.is_file() and file.suffix in {".ts", ".tsx", ".json", ".html", ".js", ".txt"}:
                    text = file.read_text(errors="ignore")
                    if file == PROJECT / "src/lib/campus.server.ts":
                        text = text.replace(
                            'from "../../academy-local/access/access.server";', ""
                        ).replace('from "../../academy-local/course/guided-sessions";', "").replace('from "../../academy-local/course/continuous";', "")
                    self.assertNotIn("academy-local", text, str(file))
                    self.assertNotIn("La palabra revela lo que la mente ha cultivado", text, str(file))
        self.assertFalse(any((PROJECT / "public").rglob("*Manual_Participante*")))

    def test_source_fidelity_when_official_attachment_available(self):
        source = Path("/mnt/user-uploads/Manual_Participante_Fernando_Zea.pdf")
        if not source.exists():
            self.skipTest("Official source attachment required for full fidelity comparison")
        spec = importlib.util.spec_from_file_location("extract_manual", ROOT / "extract_manual.py")
        if spec is None or spec.loader is None:
            self.fail("Extractor unavailable")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        self.assertEqual(module.extract(source), DATA)

if __name__ == "__main__":
    unittest.main()