"""Builds the private instructor guide of a course (instructor.json).

Usage: python3 academy-local/cursos/build_instructor.py academy-local/cursos/<slug>

It joins three sources:
- GUIA_INSTRUCTOR_COMUN.md: what applies to every course (preparation, feedback, tools).
- GUIA_INSTRUCTOR_ANEXOS.md: how to present, assign and review each annex, step by step.
- <slug>/instructor/guia.md: the course overview (focus, criteria, what usually costs work).
- <slug>/instructor/clase-NN.md: the session guide written for the instructor.
And it takes from each student class (<slug>/clases/clase-NN.md) what the instructor must
have at hand: goals, the live-session plan, the quiz answers and the assignment.

The result is only imported by server code and is served to administrators.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIVE_FOR_ALL = {1, 6, 12}


def sections(text: str) -> list[dict]:
    """Markdown '## ' sections as {title, blocks}, keeping inline **bold** for the reader."""
    found: list[dict] = []
    for chunk in re.split(r"^## ", text, flags=re.M)[1:]:
        title, _, body = chunk.partition("\n")
        found.append({"title": title.strip(), "blocks": blocks(body)})
    return found


def blocks(body: str) -> list[dict]:
    result: list[dict] = []
    for raw in re.split(r"\n\s*\n", body.strip()):
        lines = [line.rstrip() for line in raw.strip().splitlines() if line.strip()]
        if not lines:
            continue
        if all(re.match(r"^\s*-\s", line) for line in lines):
            result.append({"type": "ul", "items": [re.sub(r"^\s*-\s+", "", l) for l in lines]})
        elif all(re.match(r"^\s*\d+\.\s", line) for line in lines):
            result.append({"type": "ol", "items": [re.sub(r"^\s*\d+\.\s+", "", l) for l in lines]})
        else:
            # A paragraph followed by a list in the same chunk.
            text: list[str] = []
            items: list[str] = []
            kind = ""
            for line in lines:
                bullet = re.match(r"^\s*(-|\d+\.)\s+(.*)", line)
                if bullet:
                    kind = kind or ("ol" if bullet.group(1)[0].isdigit() else "ul")
                    items.append(bullet.group(2))
                elif items:
                    items[-1] += " " + line.strip()
                else:
                    text.append(line.strip())
            if text:
                result.append({"type": "p", "text": " ".join(text)})
            if items:
                result.append({"type": kind, "items": items})
    return result


def section(text: str, title: str) -> str:
    match = re.search(rf"^## {re.escape(title)}[^\n]*\n(.*?)(?=^## |\Z)", text, flags=re.M | re.S)
    return match.group(1).strip() if match else ""


def quiz(text: str) -> list[dict]:
    body = section(text, "Evaluación") or section(text, "Comprueba lo aprendido")
    questions = []
    for block in re.split(r"\n\s*\n", body):
        lines: list[str] = []
        for line in (raw.strip() for raw in block.splitlines()):
            if not line:
                continue
            if lines and not re.match(r"^(P:|R:|[abcd]\)\s)", line):
                lines[-1] += " " + line
            else:
                lines.append(line)
        if not lines or not lines[0].startswith("P:"):
            continue
        options = {
            line[0]: line[3:].strip() for line in lines if re.match(r"^[abcd]\)\s", line)
        }
        answer = next((line[2:].strip() for line in lines if line.startswith("R:")), "")
        letter, _, why = answer.partition("·")
        letter = letter.strip()
        questions.append(
            {
                "question": lines[0][2:].strip(),
                "answer": options.get(letter, letter),
                "why": why.strip(),
            }
        )
    return questions


def field(body: str, name: str) -> str:
    match = re.search(rf"\*\*{re.escape(name)}:\*\*\s*(.+?)(?:\n\s*\n|\Z)", body, flags=re.S)
    return re.sub(r"\s+", " ", match.group(1)).strip() if match else ""


def session(course: Path, number: int) -> dict:
    student = (course / "clases" / f"clase-{number:02d}.md").read_text(encoding="utf-8")
    title = student.splitlines()[0].lstrip("# ").strip()
    goals = [
        item
        for block in blocks(section(student, "Lo que vas a lograr").split("**Tiempo")[0])
        if block["type"] == "ul"
        for item in block["items"]
    ]
    live = section(student, "Para la sesión en vivo")
    delivery = section(student, "Tu entrega")
    guide_path = course / "instructor" / f"clase-{number:02d}.md"
    guide = sections(guide_path.read_text(encoding="utf-8")) if guide_path.exists() else []
    return {
        "number": number,
        "title": title,
        "liveForAll": number in LIVE_FOR_ALL,
        "goals": goals,
        "guide": guide,
        "studentPlan": blocks(live),
        "quiz": quiz(student),
        "assignment": {
            "prompt": field(delivery, "Consigna"),
            "duration": field(delivery, "Duración"),
            "focus": field(delivery, "En esta clase se observa especialmente"),
        },
    }


def build(course: Path) -> dict:
    meta = json.loads((course / "curso.json").read_text(encoding="utf-8"))
    overview = course / "instructor" / "guia.md"
    common = HERE / "GUIA_INSTRUCTOR_COMUN.md"
    annexes = HERE / "GUIA_INSTRUCTOR_ANEXOS.md"
    return {
        "slug": meta["slug"],
        "title": meta["title"],
        "overview": sections(overview.read_text(encoding="utf-8")) if overview.exists() else [],
        "common": sections(common.read_text(encoding="utf-8")) if common.exists() else [],
        "annexes": sections(annexes.read_text(encoding="utf-8")) if annexes.exists() else [],
        "sessions": [session(course, number) for number in range(1, 13)],
    }


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve()
    data = build(target)
    out = target / "instructor.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    written = sum(1 for item in data["sessions"] if item["guide"])
    print(f"{out.relative_to(HERE.parent.parent)}: {written} de 12 guías de sesión")
