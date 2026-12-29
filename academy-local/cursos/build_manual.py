"""Convierte las clases en Markdown de un curso al formato del campus (manual.json).

Uso:
    python3 academy-local/cursos/build_manual.py academy-local/cursos/<slug>

Formato de cada clase (clases/clase-NN.md):

    # Clase 01 · Título de la clase
    ## Reflexión para pensar y subrayar
    “Frase original.”
    ## Lo que vas a lograr
    - Objetivo medible.
    ## ...secciones...
    ## Mi práctica
    ? Pregunta que la persona responde y guarda en su campus.
    ## Comprueba lo aprendido
    P: Pregunta del quiz
    a) Opción
    b) Opción
    c) Opción
    R: b · Explicación de la respuesta.

Bloques del campus: heading, paragraph, prompt (los mismos que el curso actual). Los párrafos
conservan **negritas** y *cursivas*; un párrafo entero en negritas se muestra como subtítulo.
El quiz también se guarda estructurado en `quiz` para el formato interactivo.
"""

import json
import re
import sys
from pathlib import Path

REQUIRED_SECTIONS = [
    "Reflexión para pensar y subrayar",
    "Lo que vas a lograr",
    "La idea clave",
    "Lo que dice la evidencia",
    "Ejemplo",
    "Entrenamiento",
    "Mi práctica",
    "Mi fortaleza de hoy y mi siguiente mejora",
]
LIVE_SECTION = "Para la sesión en vivo"
LIVE_FOR_ALL = {1, 6, 12}
# The course has three graded exams: the diagnostic (introduccion/intro-9.md), the midterm in
# class 6 and the final in class 12. The other classes carry no quiz.
EXAMS = {6: "Evaluación de mitad de curso", 12: "Evaluación final"}
DIAGNOSTIC = "Evaluación diagnóstica"


def check_questions(path: Path, quiz: list[dict]) -> None:
    for q in quiz:
        if len(q["options"]) != 4 or not q["answer"] or not q["explanation"]:
            raise ValueError(f"{path}: cada pregunta de evaluación necesita 4 opciones, respuesta y explicación")
        if q["answer"] not in "abcd":
            raise ValueError(f"{path}: respuesta inválida {q['answer']!r}")


def rich(text: str) -> str:
    """Conserva **negritas** y *cursivas*: el lector del campus las muestra con énfasis."""
    return re.sub(r"\s+", " ", text).strip()


def plain(text: str) -> str:
    """Quita el énfasis de Markdown: el campus muestra texto plano."""
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"\1", text)
    return text.strip()


def parse_class(path: Path) -> dict:
    lines = path.read_text(encoding="utf-8").splitlines()
    title_line = next(line for line in lines if line.startswith("# "))
    match = re.match(r"# Clase (\d{2}) · (.+)$", title_line)
    if not match:
        raise ValueError(f"{path}: el título debe ser '# Clase NN · Título'")
    number = int(match.group(1))
    blocks: list[dict] = []
    quiz: list[dict] = []
    sections: list[str] = []
    current: dict | None = None
    paragraph: list[str] = []

    def flush() -> None:
        if paragraph:
            blocks.append({"kind": "paragraph", "text": rich(" ".join(paragraph))})
            paragraph.clear()

    for raw in lines[lines.index(title_line) + 1 :]:
        line = raw.strip()
        if not line:
            flush()
            continue
        if line.startswith("## "):
            flush()
            heading = line[3:].strip()
            sections.append(heading)
            blocks.append({"kind": "heading", "text": heading})
        elif line.startswith("### "):
            flush()
            blocks.append({"kind": "heading", "text": plain(line[4:])})
        elif re.match(r"\d+\. ", line):
            flush()
            paragraph.append(line)
        elif line.startswith("? "):
            flush()
            blocks.append({"kind": "prompt", "text": plain(line[2:])})
        elif line.startswith("P: "):
            flush()
            current = {"question": line[3:].strip(), "options": [], "answer": "", "explanation": ""}
            quiz.append(current)
            blocks.append({"kind": "paragraph", "text": line[3:].strip()})
        elif re.match(r"[a-d]\) ", line) and current is not None:
            flush()
            current["options"].append(line[3:].strip())
            blocks.append({"kind": "paragraph", "text": line})
        elif line.startswith("R: ") and current is not None:
            flush()
            answer, _, explanation = line[3:].partition(" · ")
            current["answer"] = answer.strip()
            current["explanation"] = explanation.strip()
            blocks.append({"kind": "paragraph", "text": f"Respuesta: {answer.strip()}) {explanation.strip()}"})
            current = None
        elif line.startswith("- "):
            flush()
            blocks.append({"kind": "paragraph", "text": "• " + rich(line[2:])})
        else:
            paragraph.append(line)
    flush()

    missing = [s for s in REQUIRED_SECTIONS if s not in sections]
    if missing:
        raise ValueError(f"{path}: faltan secciones {missing}")
    if LIVE_SECTION not in sections:
        raise ValueError(f"{path}: falta '{LIVE_SECTION}'")
    if number in EXAMS:
        if EXAMS[number] not in sections or not quiz:
            raise ValueError(f"{path}: la clase {number} necesita '## {EXAMS[number]}' con sus preguntas")
    elif quiz:
        raise ValueError(f"{path}: solo las clases 6 y 12 llevan evaluación")
    check_questions(path, quiz)
    assignment = parse_assignment(path)
    return {
        "id": f"clase-{number:02d}",
        "kind": "session",
        "title": f"CLASE {number:02d} · {match.group(2).strip()}",
        "sessionNumber": number,
        "liveForAll": number in LIVE_FOR_ALL,
        "blocks": blocks,
        "quiz": quiz,
        "assignment": assignment,
    }


def parse_assignment(path: Path) -> dict:
    """La sección '## Tu entrega' define la práctica oral que la persona entrega en esa clase."""
    text = path.read_text(encoding="utf-8")
    section = re.search(r"^## Tu entrega\n(.*?)(?=^## |\Z)", text, re.S | re.M)
    if not section:
        raise ValueError(f"{path}: falta '## Tu entrega'")
    body = section.group(1)
    prompt = re.search(r"\*\*Consigna:\*\* (.+)", body)
    duration = re.search(r"\*\*Duración:\*\* de (.+?) a (.+?)\.\n", body)
    focus = re.search(r"\*\*En esta clase se observa especialmente:\*\* (.+?)\.\n", body)
    if not prompt or not duration or not focus:
        raise ValueError(f"{path}: 'Tu entrega' necesita consigna, duración y foco")

    def seconds(value: str) -> int:
        total = 0
        for amount, unit in re.findall(r"(\d+) (segundos|min|s)\b", value):
            total += int(amount) * (60 if unit == "min" else 1)
        if not total:
            raise ValueError(f"{path}: duración inválida {value!r}")
        return total

    low, high = seconds(duration.group(1) + (" segundos" if duration.group(1).isdigit() else "")), seconds(duration.group(2))
    if path.stem == "clase-12":
        # The final exam: one full take of 4 to 8 minutes.
        if not 240 <= low <= high <= 480:
            raise ValueError(f"{path}: el examen final debe durar de 4 a 8 minutos")
    elif not 1 <= low <= high <= 180:
        raise ValueError(f"{path}: la entrega debe durar como máximo 3 minutos")
    return {
        "prompt": plain(prompt.group(1).strip()),
        "minSeconds": low,
        "maxSeconds": high,
        "focus": plain(focus.group(1).strip()),
    }


def parse_page(path: Path, kind: str) -> dict:
    """Páginas propias del curso fuera de las clases.

    introduccion/intro-N.md (# Título) sustituye toda la introducción del tronco común;
    anexos/anexo-x.md (# Anexo X · Título) sustituye al anexo del mismo id.
    """
    lines = path.read_text(encoding="utf-8").splitlines()
    title_line = next(line for line in lines if line.startswith("# "))
    if kind == "annex":
        match = re.match(r"# Anexo ([A-Z]) · (.+)$", title_line)
        if not match or path.stem != f"anexo-{match.group(1).lower()}":
            raise ValueError(f"{path}: el título debe ser '# Anexo X · Título' y coincidir con el archivo")
        title = f"ANEXO {match.group(1)} · {match.group(2).strip()}"
    else:
        if not re.match(r"intro-\d+$", path.stem):
            raise ValueError(f"{path}: el archivo debe llamarse intro-N.md")
        title = plain(title_line[2:])
    blocks: list[dict] = []
    paragraph: list[str] = []
    quiz: list[dict] = []
    current: dict | None = None

    def flush() -> None:
        if paragraph:
            blocks.append({"kind": "paragraph", "text": rich(" ".join(paragraph))})
            paragraph.clear()

    for raw in lines[lines.index(title_line) + 1 :]:
        line = raw.strip()
        if not line:
            flush()
        elif line.startswith("P: "):
            flush()
            current = {"question": line[3:].strip(), "options": [], "answer": "", "explanation": ""}
            quiz.append(current)
            blocks.append({"kind": "paragraph", "text": line[3:].strip()})
        elif re.match(r"[a-d]\) ", line) and current is not None:
            flush()
            current["options"].append(line[3:].strip())
            blocks.append({"kind": "paragraph", "text": line})
        elif line.startswith("R: ") and current is not None:
            flush()
            answer, _, explanation = line[3:].partition(" · ")
            current["answer"] = answer.strip()
            current["explanation"] = explanation.strip()
            blocks.append({"kind": "paragraph", "text": f"Respuesta: {answer.strip()}) {explanation.strip()}"})
            current = None
        elif line.startswith("## ") or line.startswith("### "):
            flush()
            blocks.append({"kind": "heading", "text": plain(line.lstrip("#"))})
        elif line.startswith("? "):
            flush()
            blocks.append({"kind": "prompt", "text": plain(line[2:])})
        elif line.startswith("- "):
            flush()
            blocks.append({"kind": "paragraph", "text": "• " + rich(line[2:])})
        elif re.match(r"\d+\. ", line):
            flush()
            blocks.append({"kind": "paragraph", "text": rich(line)})
        else:
            paragraph.append(line)
    flush()
    if not blocks:
        raise ValueError(f"{path}: la página está vacía")
    check_questions(path, quiz)
    page = {"id": path.stem, "kind": kind, "title": title, "blocks": blocks}
    if quiz:
        page["quiz"] = quiz
    return page


def build(course_dir: Path) -> dict:
    meta = json.loads((course_dir / "curso.json").read_text(encoding="utf-8"))
    files = sorted((course_dir / "clases").glob("clase-*.md"))
    units = [parse_class(path) for path in files]
    numbers = [unit["sessionNumber"] for unit in units]
    if numbers != list(range(1, len(units) + 1)):
        raise ValueError(f"{course_dir}: las clases deben ir de 1 a {len(units)} sin huecos")
    data = {"title": meta["title"], "slug": meta["slug"], "units": units}
    intro_files = sorted(
        (course_dir / "introduccion").glob("intro-*.md"), key=lambda p: int(p.stem.split("-")[1])
    )
    introduction = [parse_page(path, "introduction") for path in intro_files]
    if introduction:
        data["introduction"] = introduction
    annexes = [parse_page(path, "annex") for path in sorted((course_dir / "anexos").glob("anexo-*.md"))]
    if annexes:
        data["annexes"] = annexes
    return data


if __name__ == "__main__":
    course = Path(sys.argv[1])
    data = build(course)
    out = course / "manual.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{out}: {len(data['units'])} clases, {len(data.get('introduction', []))} páginas de introducción, {len(data.get('annexes', []))} anexos propios")
