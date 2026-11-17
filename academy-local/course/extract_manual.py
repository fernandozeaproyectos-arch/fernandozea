"""Offline extraction only. Never import this content into the public application."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

FOOTER = re.compile(r"^(?:MÉTODO FERNANDO ZEA •|© 2026 Fernando Zea ·|MÉTODO FERNANDO ZEA /)")
HEADINGS = {
    "Una invitación personal", "La filosofía del método", "Seis principios de trabajo",
    "Frase", "Historia", "Dato o estadística", "Ejemplo o analogía", "Pregunta",
    "La comunicación cambia con el contexto", "Una persona", "Diez personas", "Auditorio",
    "Radio", "Televisión", "Transmisión en vivo", "Reel grabado",
    "Mi diagnóstico de comunicación", "Experiencia previa", "Comparación al finalizar el curso",
    "REFLEXIÓN PARA PENSAR Y SUBRAYAR", "Entrenamiento de hoy", "Mi práctica",
    "Identidad y desarrollo personal", "Certámenes y belleza", "Sociedad y liderazgo",
    "Actualidad y tecnología", "Valores y pregunta final", "Mi respuesta que quiero seguir trabajando",
    "Asociación inmediata", "Preguntas relámpago", "Basta / Stop", "Tres palabras, una historia",
    "La conexión imposible", "Cinco aperturas", "Mi compromiso de continuidad",
}

def clean_page(page):
    lines = []
    for line in page.splitlines():
        line = line.strip()
        if FOOTER.match(line) or re.fullmatch(r"_+", line):
            continue
        lines.append(line)
    return "\n".join(lines).strip()

def blocks(text):
    result = []
    for paragraph in re.split(r"\n\s*\n", text):
        # Headings can abut prose on the same PDF paragraph; split them explicitly.
        pending = []
        def flush():
            if pending:
                value = " ".join(pending)
                kind = "prompt" if (value.startswith("¿") or value.endswith((":", "…"))) else "paragraph"
                result.append({"kind": kind, "text": value})
                pending.clear()
        for line in paragraph.splitlines():
            if line in HEADINGS:
                flush()
                result.append({"kind": "heading", "text": line})
            else:
                pending.append(line)
        flush()
    return result

def extract(pdf):
    raw = subprocess.check_output(["pdftotext", "-layout", str(pdf), "-"], text=True)
    pages = [clean_page(page) for page in raw.split("\f") if page.strip()]
    if len(pages) != 25:
        raise ValueError("Expected the approved 25-page official manual")
    units = []
    def add(identifier, kind, text, page_numbers, number=None):
        title, _, body = text.strip().partition("\n")
        unit = {"id": identifier, "kind": kind, "title": title, "sourcePages": page_numbers,
                "blocks": blocks(body.strip())}
        if number is not None:
            unit["sessionNumber"] = number
        units.append(unit)
    # Keep PDF order, including the three initial participant sheets.
    for index in range(7):
        add(f"intro-{index + 1}", "introduction", pages[index], [index + 1])
    if pages[7]:
        raise ValueError("Page 8 expected to contain only a repeated footer")
    for number in range(1, 13):
        text = pages[number + 7]
        if not text.startswith(f"CLASE {number:02d} ·"):
            raise ValueError(f"Unexpected session order at {number}")
        add(f"clase-{number:02d}", "session", text, [number + 8], number)
    annex_text = "\n\n".join(pages[20:25])
    parts = re.split(r"(?=ANEXO [A-D] ·)", annex_text)
    for letter, text, page_numbers in zip("ABCD", parts[1:], [[21, 22, 23], [23], [23, 24], [24, 25]]):
        add(f"anexo-{letter.lower()}", "annex", text, page_numbers)
    if len(parts) != 5:
        raise ValueError("Expected all four original annexes")
    # Every original text token is retained; only layout whitespace, repeated
    # headers/footers and blank writing rules are removed.
    original = " ".join(" ".join(pages).split())
    structured = " ".join(" ".join([u["title"]] + [b["text"] for b in u["blocks"]]) for u in units)
    if original != " ".join(structured.split()):
        raise ValueError("Extraction changed or lost source text")
    return {"title": "MÉTODO FERNANDO ZEA", "sourceSha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
            "sourcePageCount": len(pages), "units": units}

if __name__ == "__main__":
    source = Path(sys.argv[1])
    output = Path(sys.argv[2])
    output.write_text(json.dumps(extract(source), ensure_ascii=False, indent=2) + "\n")