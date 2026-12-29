"""Pruebas de los cursos redactados en Markdown (academy-local/cursos/<slug>).

    PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s academy-local/cursos -p 'test_*.py' -v
"""

import importlib.util
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parents[1]
spec = importlib.util.spec_from_file_location("build_manual", ROOT / "build_manual.py")
build_manual = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build_manual)

COURSES = sorted(p for p in ROOT.iterdir() if (p / "curso.json").exists())
CATALOG = (PROJECT / "src/lib/academy-courses.ts").read_text(encoding="utf-8")
SYLLABUS = (PROJECT / "src/lib/academy-syllabus.ts").read_text(encoding="utf-8")
# Nombres y frases de los programas de referencia de terceros: no deben aparecer en el contenido.
FORBIDDEN = [
    "Cala Academy",
    "Cómo Comunicarme Mejor",
    "Saber Comunicar",
    "Pepito Grillo",
    "Coach IA",
    "Coach de IA",
    "inteligencia artificial analiza",
]


class WrittenCourses(unittest.TestCase):
    def test_there_are_written_courses(self):
        self.assertGreaterEqual(len(COURSES), 2)

    def test_each_course_builds_twelve_classes(self):
        for course in COURSES:
            with self.subTest(course=course.name):
                data = build_manual.build(course)
                self.assertEqual([u["sessionNumber"] for u in data["units"]], list(range(1, 13)))
                live = [u["sessionNumber"] for u in data["units"] if u["liveForAll"]]
                self.assertEqual(live, [1, 6, 12])
                exams = {u["sessionNumber"]: len(u["quiz"]) for u in data["units"] if u["quiz"]}
                self.assertEqual(sorted(exams), [6, 12])
                self.assertGreaterEqual(exams[6], 8)
                self.assertGreaterEqual(exams[12], 6)
                diagnostic = [p for p in data.get("introduction", []) if p.get("quiz")]
                self.assertEqual(len(diagnostic), 1)
                self.assertGreaterEqual(len(diagnostic[0]["quiz"]), 10)
                for unit in data["units"]:
                    prompts = [b for b in unit["blocks"] if b["kind"] == "prompt"]
                    self.assertGreaterEqual(len(prompts), 3, unit["id"])
                    words = sum(len(b["text"].split()) for b in unit["blocks"])
                    self.assertGreater(words, 700, f"{unit['id']}: {words} palabras")

    def test_manual_json_is_up_to_date(self):
        for course in COURSES:
            with self.subTest(course=course.name):
                saved = json.loads((course / "manual.json").read_text(encoding="utf-8"))
                self.assertEqual(saved, build_manual.build(course))

    def test_course_is_in_public_catalog_with_matching_syllabus(self):
        for course in COURSES:
            with self.subTest(course=course.name):
                meta = json.loads((course / "curso.json").read_text(encoding="utf-8"))
                self.assertIn(f'"{meta["slug"]}"', CATALOG)
                titles = [u["title"].split(" · ", 1)[1] for u in build_manual.build(course)["units"]]
                block = SYLLABUS.split(f'"{meta["slug"]}": [', 1)[1].split("\n  ],", 1)[0]
                public = re.findall(r'title: "([^"]+)"', block)
                self.assertEqual(public, titles)

    def test_original_content_only(self):
        for course in COURSES:
            for file in course.rglob("*"):
                if file.suffix in {".md", ".json"}:
                    text = file.read_text(encoding="utf-8")
                    for phrase in FORBIDDEN:
                        with self.subTest(file=str(file.relative_to(ROOT)), phrase=phrase):
                            if file.name == "PROGRAMA.md" and phrase in FORBIDDEN[:3]:
                                continue  # el programa documenta qué se usó como referencia
                            self.assertNotIn(phrase, text)

    def test_private_content_stays_out_of_public_build(self):
        for course in COURSES:
            data = build_manual.build(course)
            sample = data["units"][0]["blocks"][1]["text"][:60]
            for base in (PROJECT / "src", PROJECT / "public"):
                for file in base.rglob("*"):
                    if file.is_file() and file.suffix in {".ts", ".tsx", ".json", ".txt", ".html"}:
                        self.assertNotIn(sample, file.read_text(errors="ignore"), str(file))


if __name__ == "__main__":
    unittest.main()
