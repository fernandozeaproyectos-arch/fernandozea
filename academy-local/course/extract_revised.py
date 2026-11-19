"""Create the private participant reader source from the revised PDF."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys


def extract(pdf):
    raw = subprocess.check_output(["pdftotext", "-layout", str(pdf), "-"], text=True)
    pages = raw.rstrip("\f\n").split("\f")
    if "MANUAL DE LA PARTICIPANTE" not in pages[0] or len(pages) != 44:
        raise ValueError("Expected the revised 44-page participant manual")
    topics = []
    lines = []
    boundaries = re.compile(r"^(CLASE (\d{2}) · .+|ANEXO ([A-D]) · .+)$")
    coverage = set()

    def flush():
        if not lines:
            return
        text = " ".join(lines)
        kind = "heading" if (
            re.match(r"^\d+\.\d+(?:\.\d+)?\s+[A-Za-zÁÉÍÓÚ]", text)
            or text.isupper() or text.startswith("Reto de cierre ·")
        ) else "paragraph"
        if (re.match(r"^(?:Mi |Mis |Una mejora |Pregunta de práctica).+:", text)
                or text.startswith("Pregunta de práctica:")
                or text.endswith("…")):
            kind = "prompt"
        if text.startswith(("Reto de grabación:", "Elige una pregunta del Anexo A")):
            lines.clear()
            return
        units["blocks"].append({"kind": kind, "text": text})
        lines.clear()

    units = {"id": "intro-revised", "kind": "introduction", "title": "Método Fernando Zea",
             "sourcePages": [], "blocks": []}
    for page_number, page in enumerate(pages, 1):
        for raw_line in page.splitlines():
            line = raw_line.strip()
            if not line or re.fullmatch(r"(?:_+|\d+)", line):
                flush()
                continue
            heading = boundaries.fullmatch(line)
            if heading:
                flush()
                topics.append(units)
                lesson = int(heading[2]) if heading[2] else None
                if lesson:
                    coverage.add(lesson)
                units = {"id": f"clase-{lesson:02}" if lesson else f"anexo-{heading[3].lower()}",
                         "kind": "session" if lesson else "annex", "title": line,
                         "sourcePages": [], "blocks": []}
                if lesson:
                    units["sessionNumber"] = lesson
            else:
                if re.match(r"^\d+\.\d+(?:\.\d+)? [A-Za-zÁÉÍÓÚ]", line):
                    flush()
                    lines.append(line)
                    flush()
                else:
                    lines.append(re.sub(r"\s*_{3,}", "", line))
            if not units["sourcePages"] or units["sourcePages"][-1] != page_number:
                units["sourcePages"].append(page_number)
    flush()
    topics.append(units)
    if coverage != set(range(1, 13)):
        raise ValueError(f"Unexpected class coverage: {sorted(coverage)}")
    return {"title": "MÉTODO FERNANDO ZEA", "sourceSha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
            "sourcePageCount": len(pages), "units": [unit for unit in topics if unit["id"] != "anexo-a"]}


if __name__ == "__main__":
    Path(sys.argv[2]).write_text(json.dumps(extract(Path(sys.argv[1])), ensure_ascii=False, indent=2) + "\n")
