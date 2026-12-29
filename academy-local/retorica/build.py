#!/usr/bin/env python3
"""Junta catálogo, fichas y bancos en laboratorio.json, el contenido base que sirve el campus.

Uso: python3 academy-local/retorica/build.py  (corre antes validar.py; no escribe si hay errores)
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def main() -> int:
    check = subprocess.run([sys.executable, str(ROOT / "validar.py")], capture_output=True, text=True)
    if check.returncode:
        print(check.stdout)
        return 1
    catalog = json.loads((ROOT / "catalogo.json").read_text(encoding="utf-8"))
    resources = []
    for number, (rid, name, category, kind, subkind) in enumerate(catalog, start=1):
        ficha = json.loads((ROOT / "recursos" / f"{rid}.json").read_text(encoding="utf-8"))
        resources.append({"id": rid, "number": number, "name": name, "category": category, "kind": kind,
                          "subkind": subkind, **{k: v for k, v in ficha.items() if k != "id"}})
    bank = lambda name: json.loads((ROOT / "bancos" / f"{name}.json").read_text(encoding="utf-8"))
    content = {
        "resources": resources,
        "fundamentals": bank("fundamentos"),
        "topics": bank("temas"),
        "pressure": bank("presion"),
        "arguments": bank("argumentos"),
        "combinations": bank("combinaciones"),
        "speeches": bank("discursos"),
        "fragments": bank("detectives"),
        "factory": bank("fabrica"),
        "ideas": bank("ideas"),
    }
    raw = json.dumps(content, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    content = {"version": hashlib.sha256(raw.encode()).hexdigest()[:12], **content}
    out = ROOT / "laboratorio.json"
    out.write_text(json.dumps(content, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"laboratorio.json: {out.stat().st_size // 1024} KB, versión {content['version']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
