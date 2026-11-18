# Official course source

The Vite development server denies `academy-local` file access. Keep
`manual.json` outside public builds and follow the [campus activation guide](../access/README.md)
to put it in private storage.

## Contents

- `manual.json`: all substantive text from the official 25-page PDF, seven
  introductory/sheet units, twelve sessions in order and four annexes. Page 8
  contains only a repeated footer. Each unit records original page numbers.
- `extract_manual.py`: dependency-free extraction using existing `pdftotext`.
  It verifies exact whitespace-normalized source fidelity before writing JSON.
  Only repeated running headers/footers and empty writing rules are removed.
  Source wording, exercises, scales, prompts and blank labelled fields remain.
- `src/components/campus/CourseReader.tsx`: reader with grouped navigation,
  previous/next controls, keyboard focus and temporary notes by section. The
  campus supplies the JSON only after the server grants access.
- `test_course.py`: session/annex completeness, public-source isolation and
  exact re-extraction comparison when the original attachment is available.

Regenerate only from the official PDF:

```sh
python3 academy-local/course/extract_manual.py /path/to/official.pdf academy-local/course/manual.json
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s academy-local/course -p 'test_*.py' -v
```
