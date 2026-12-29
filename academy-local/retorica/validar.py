#!/usr/bin/env python3
"""Valida el contenido del Laboratorio de Retórica e Impacto (ver ESQUEMA.md).

Uso: python3 academy-local/retorica/validar.py [id ...]
Sin argumentos valida todo; con ids, solo esas fichas (útil mientras se redacta).
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CATALOG = json.loads((ROOT / "catalogo.json").read_text(encoding="utf-8"))
IDS = [row[0] for row in CATALOG]
CATEGORIES = {"atencion", "emocion", "claridad", "argumentos", "impacto", "inspirar"}
CONTEXTS = {"cotidiano", "certamen", "entrevista", "liderazgo", "negocios", "ventas", "conferencia",
            "presentacion", "redes", "debate"}
PROFILES = {"general", "certamen", "liderazgo", "empresarial", "comercial", "interpersonal",
            "conferencias", "medios", "digital"}
SCENARIOS = {"trabajo", "periodistica", "prensa", "certamen", "comercial", "reunion", "conferencia",
             "dificil"}
LEVELS = {"principiante", "intermedio", "avanzado"}
FORBIDDEN = re.compile(r"persua", re.I)
SUSPECT = re.compile(r"(según (un|una|el|la) (estudio|investigaci)|un estudio (de|demostr|revel)|"
                     r"harvard|stanford|\bmit\b|universidad de|\d+\s?%|por ciento)", re.I)

errors: list[str] = []


def err(where: str, message: str) -> None:
    errors.append(f"{where}: {message}")


def text_ok(where: str, value, minimum: int = 3) -> bool:
    if not isinstance(value, str) or len(value.strip()) < minimum:
        err(where, "texto vacío o demasiado corto")
        return False
    return True


def scan(where: str, data) -> None:
    raw = json.dumps(data, ensure_ascii=False)
    if FORBIDDEN.search(raw):
        err(where, "usa «persuadir/persuasión»")
    for match in SUSPECT.finditer(raw):
        err(where, f"posible dato o atribución inventada: «{match.group(0)}»")


def check_resource(rid: str) -> None:
    path = ROOT / "recursos" / f"{rid}.json"
    if not path.exists():
        err(rid, "falta el archivo")
        return
    try:
        d = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        err(rid, f"JSON inválido: {exc}")
        return
    w = rid
    scan(w, d)
    if d.get("id") != rid:
        err(w, "id distinto del nombre del archivo")
    if d.get("level") not in LEVELS:
        err(w, "level inválido")
    if not (d.get("pronunciation") is None or isinstance(d.get("pronunciation"), str)):
        err(w, "pronunciation debe ser texto o null")
    if not set(d.get("alsoIn", [])) <= CATEGORIES:
        err(w, "alsoIn con categoría inválida")
    for key in ("simple", "technical", "purpose", "when"):
        text_ok(f"{w}.{key}", d.get(key), 15)
    how = d.get("how", [])
    if not (3 <= len(how) <= 5) or not all(isinstance(s, str) and s.strip() for s in how):
        err(w, "how: 3 a 5 pasos")
    if d.get("formula") is not None:
        text_ok(f"{w}.formula", d["formula"])
        text_ok(f"{w}.formulaNote", d.get("formulaNote"), 15)
    o = d.get("ordinary") or {}
    text_ok(f"{w}.ordinary.before", o.get("before"))
    text_ok(f"{w}.ordinary.after", o.get("after"))
    ex = d.get("examples", [])
    if len(ex) < 5:
        err(w, "examples: mínimo 5")
    if len({e.get("context") for e in ex}) < min(5, len(ex)):
        err(w, "examples: al menos 5 contextos distintos")
    texts = set()
    for i, e in enumerate(ex):
        if e.get("context") not in CONTEXTS:
            err(f"{w}.examples[{i}]", f"context inválido: {e.get('context')}")
        text_ok(f"{w}.examples[{i}].text", e.get("text"), 15)
        texts.add((e.get("text") or "").strip().lower())
    if len(texts) < len(ex):
        err(w, "examples repetidos")
    if len(d.get("incorrect", [])) < 2:
        err(w, "incorrect: mínimo 2")
    for i, e in enumerate(d.get("incorrect", [])):
        text_ok(f"{w}.incorrect[{i}].text", e.get("text"))
        text_ok(f"{w}.incorrect[{i}].why", e.get("why"), 15)
    if len(d.get("mistakes", [])) < 3:
        err(w, "mistakes: mínimo 3")
    diffs = d.get("differences", [])
    if not diffs:
        err(w, "differences: mínimo 1")
    for i, e in enumerate(diffs):
        if e.get("vs") not in IDS or e.get("vs") == rid:
            err(f"{w}.differences[{i}]", f"vs inválido: {e.get('vs')}")
        text_ok(f"{w}.differences[{i}].text", e.get("text"), 20)
    if len(d.get("naturalness", [])) < 3:
        err(w, "naturalness: mínimo 3")
    ident = d.get("identify", [])
    if len(ident) != 3:
        err(w, "identify: exactamente 3")
    for i, q in enumerate(ident):
        where = f"{w}.identify[{i}]"
        if q.get("type") not in {"single", "multi"}:
            err(where, "type inválido")
        opts = q.get("options", [])
        if len(opts) != 4 or len({str(x).strip().lower() for x in opts}) != 4:
            err(where, "4 opciones distintas")
        ans = q.get("answers", [])
        if not ans or not all(isinstance(a, int) and 0 <= a < 4 for a in ans) or len(set(ans)) != len(ans):
            err(where, "answers inválidas")
        if q.get("type") == "single" and len(ans) != 1:
            err(where, "single con más de una respuesta")
        if q.get("type") == "multi" and not (2 <= len(ans) <= 3):
            err(where, "multi necesita 2 o 3 respuestas")
        text_ok(f"{where}.prompt", q.get("prompt"))
        text_ok(f"{where}.explanation", q.get("explanation"), 15)
        if len(q.get("optionNotes", [])) != 4:
            err(where, "optionNotes: 4")
    prac = d.get("practice", [])
    if len(prac) != 3:
        err(w, "practice: exactamente 3")
    kinds = {p.get("type") for p in prac}
    if not {"transform", "construct"} <= kinds:
        err(w, "practice: al menos un transform y un construct")
    for i, p in enumerate(prac):
        where = f"{w}.practice[{i}]"
        if p.get("type") == "transform":
            text_ok(f"{where}.original", p.get("original"))
        text_ok(f"{where}.instruction", p.get("instruction"))
        if len(p.get("hints", [])) != 2:
            err(where, "hints: 2")
        sols = p.get("solutions", [])
        if len(sols) < 2 or len({s.strip().lower() for s in sols}) != len(sols):
            err(where, "solutions: mínimo 2 distintas")
    oral = d.get("oral", [])
    if len(oral) != 3:
        err(w, "oral: exactamente 3")
    for i, r in enumerate(oral):
        where = f"{w}.oral[{i}]"
        text_ok(f"{where}.prompt", r.get("prompt"), 20)
        if r.get("context") not in CONTEXTS:
            err(where, "context inválido")
        if not (isinstance(r.get("prepSeconds"), int) and 0 <= r["prepSeconds"] <= 60):
            err(where, "prepSeconds 0–60")
        if not (isinstance(r.get("speakSeconds"), int) and 30 <= r["speakSeconds"] <= 180):
            err(where, "speakSeconds 30–180")
        if not (isinstance(r.get("minUses"), int) and 1 <= r["minUses"] <= 5):
            err(where, "minUses 1–5")
    prof = d.get("professional") or {}
    if prof.get("context") not in CONTEXTS:
        err(w, "professional.context inválido")
    text_ok(f"{w}.professional.prompt", prof.get("prompt"), 20)
    comb = d.get("combinesWith", [])
    if not (2 <= len(comb) <= 4) or not all(c in IDS and c != rid for c in comb):
        err(w, "combinesWith: 2 a 4 ids válidos")
    if not (4 <= len(d.get("selfCheck", [])) <= 5):
        err(w, "selfCheck: 4 o 5")


def load_bank(name: str):
    path = ROOT / "bancos" / f"{name}.json"
    if not path.exists():
        err(name, "falta el banco")
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        err(name, f"JSON inválido: {exc}")
        return None
    scan(name, data)
    return data


def unique_ids(name: str, items) -> None:
    ids = [i.get("id") for i in items]
    if len(set(ids)) != len(ids) or not all(isinstance(i, str) and i for i in ids):
        err(name, "ids repetidos o vacíos")


def check_profiles(name: str, items) -> None:
    for item in items:
        if not item.get("profiles") or not set(item["profiles"]) <= PROFILES:
            err(f"{name}.{item.get('id')}", "profiles inválidos")


def check_banks() -> None:
    f = load_bank("fundamentos")
    if f is not None:
        pillars = {p.get("id") for p in f.get("pillars", [])}
        if pillars != {"ethos", "pathos", "logos", "kairos", "topos"}:
            err("fundamentos", "los 5 pilares")
        if len(f.get("classify", [])) < 15:
            err("fundamentos", "classify: mínimo 15")
        for c in f.get("classify", []):
            if c.get("answer") not in pillars:
                err("fundamentos", "classify.answer inválido")
    t = load_bank("temas")
    if t is not None:
        if len(t) < 150:
            err("temas", f"mínimo 150 (hay {len(t)})")
        unique_ids("temas", t)
        check_profiles("temas", t)
        if len({x.get("topic", "").lower() for x in t}) != len(t):
            err("temas", "temas repetidos")
    p = load_bank("presion")
    if p is not None:
        if len(p) < 150:
            err("presion", f"mínimo 150 (hay {len(p)})")
        unique_ids("presion", p)
        check_profiles("presion", p)
        for x in p:
            if x.get("scenario") not in SCENARIOS:
                err(f"presion.{x.get('id')}", "scenario inválido")
        if len({x.get("question", "").lower() for x in p}) != len(p):
            err("presion", "preguntas repetidas")
    a = load_bank("argumentos")
    if a is not None:
        if len(a) < 60:
            err("argumentos", f"mínimo 60 (hay {len(a)})")
        unique_ids("argumentos", a)
        check_profiles("argumentos", a)
        for x in a:
            if len(x.get("pro", [])) < 3 or len(x.get("con", [])) < 3:
                err(f"argumentos.{x.get('id')}", "pro y con: 3 ideas")
    c = load_bank("combinaciones")
    if c is not None:
        if len(c) < 50:
            err("combinaciones", f"mínimo 50 (hay {len(c)})")
        unique_ids("combinaciones", c)
        for x in c:
            if not (2 <= len(x.get("resources", [])) <= 6) or not set(x["resources"]) <= set(IDS):
                err(f"combinaciones.{x.get('id')}", "resources inválidos")
            if x.get("level") not in LEVELS | {"dominio"}:
                err(f"combinaciones.{x.get('id')}", "level inválido")
    s = load_bank("discursos")
    if s is not None:
        if len(s) < 30:
            err("discursos", f"mínimo 30 (hay {len(s)})")
        unique_ids("discursos", s)
        check_profiles("discursos", s)
        for x in s:
            gaps = [g for g in x.get("parts", []) if g.get("kind") == "gap"]
            if not (2 <= len(gaps) <= 4):
                err(f"discursos.{x.get('id')}", "2 a 4 huecos")
            for g in gaps:
                if g.get("gap") not in {"apertura", "transicion", "argumento", "analogia", "frase", "cierre"}:
                    err(f"discursos.{x.get('id')}", "gap inválido")
                text_ok(f"discursos.{x.get('id')}.sample", g.get("sample"))
    for name, minimum in (("detectives", 60), ("fabrica", 60), ("ideas", 30)):
        b = load_bank(name)
        if b is None:
            continue
        if len(b) < minimum:
            err(name, f"mínimo {minimum} (hay {len(b)})")
        unique_ids(name, b)
        for x in b:
            refs = x.get("resources") or [v.get("resource") for v in x.get("versions", [])]
            if not refs or not set(refs) <= set(IDS):
                err(f"{name}.{x.get('id')}", "recursos inválidos")
            if name == "ideas" and len(x.get("versions", [])) < 10:
                err(f"ideas.{x.get('id')}", "10 versiones")
            if name == "fabrica":
                for sample in x.get("samples", []):
                    if sample.get("resource") not in IDS:
                        err(f"fabrica.{x.get('id')}", "sample.resource inválido")


def main() -> int:
    only = sys.argv[1:]
    for rid in only or IDS:
        if rid not in IDS:
            err(rid, "no está en el catálogo")
            continue
        check_resource(rid)
    if not only:
        check_banks()
    for line in errors:
        print(line)
    print(f"{len(errors)} errores" if errors else "OK")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
