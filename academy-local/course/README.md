# Official course — isolated local preparation

Not connected to any route, public asset, application import, or hosted service.
The Vite development server also explicitly denies `academy-local` file access.
Never upload these materials to public CDN storage or import `manual.json` into
the public client graph. This is source preparation, NOT authenticated access.

## Contents

- `manual.json`: all substantive text from the official 25-page PDF, seven
  introductory/sheet units, twelve sessions in order and four annexes. Page 8
  contains only a repeated footer. Each unit records original page numbers.
- `extract_manual.py`: dependency-free extraction using existing `pdftotext`.
  It verifies exact whitespace-normalized source fidelity before writing JSON.
  Only repeated running headers/footers and empty writing rules are removed.
  Source wording, exercises, scales, prompts and blank labelled fields remain.
- `types.ts` and `CourseReader.tsx`: one reusable, controlled-data React reader
  with an index, grouped navigation, previous/next controls and keyboard focus.
  It uses existing site Button and semantic theme tokens. It does not load the
  manual, implement authentication, save answers or expose a route.
- `test_course.py`: session/annex completeness, public-source isolation and
  exact re-extraction comparison when the original attachment is available.

Regenerate only from the official PDF:

```sh
python3 academy-local/course/extract_manual.py /path/to/official.pdf academy-local/course/manual.json
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s academy-local/course -p 'test_*.py' -v
```

For isolated UI checks, use a temporary local harness outside the app. Never
add a preview course route or a dummy signed-in session to the public site.
The global stylesheet scans only `src`; an isolated harness must explicitly
compile the reader's utility candidates without changing the public stylesheet.

## Remaining boundary

No educational text is available through the running app. Future integration
requires a real identity provider and server-side enrollment checks BEFORE
returning any unit, a protected content store, real invitation/recovery/logout
flows, and end-to-end negative access tests. Public bundles must contain neither
the full manual nor inaccessible session bodies. Existing SQL remains unapplied
and unchanged. Answers, uploads, grading, payments and admin panels are excluded.