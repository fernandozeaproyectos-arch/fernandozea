import { expect, test } from "bun:test";
import { parsePreviewCourse, previewCourse } from "../../src/lib/campus-preview-courses.server";

const unit = (id: string, kind: "introduction" | "session" | "annex", sessionNumber?: number) => ({
  id,
  kind,
  title: id,
  sourcePages: [1],
  blocks: [{ kind: "paragraph" as const, text: id }],
  sessionNumber,
});
const base = {
  title: "Certámenes",
  sourceSha256: "abc",
  sourcePageCount: 25,
  units: [
    unit("intro-1", "introduction"),
    unit("clase-01", "session", 1),
    unit("anexo-a", "annex"),
  ],
};

test("keeps the enabled program for its own slug and unknown values", () => {
  for (const slug of [null, parsePreviewCourse("certamen-de-belleza")])
    expect(previewCourse(base, slug)).toEqual({ course: base, replaced: false });
  expect(parsePreviewCourse("../../etc")).toBeNull();
});

test("swaps only the 12 sessions and isolates edits for a prepared course", () => {
  const impacto = previewCourse(base, parsePreviewCourse("habla-con-impacto"));
  expect(impacto.replaced).toBe(true);
  expect(impacto.course.units.filter(({ kind }) => kind === "session")).toHaveLength(12);
  const annexes = impacto.course.units.filter(({ kind }) => kind === "annex");
  // The program's annex is replaced by the course's own; annexes only the course has follow it.
  expect(annexes.map(({ id }) => id)).toEqual([
    "anexo-a",
    "anexo-b",
    "anexo-c",
    "anexo-d",
    "anexo-e",
    "anexo-f",
    "anexo-g",
    "anexo-h",
    "anexo-i",
    "anexo-j",
    "anexo-k",
  ]);
  const ownAnnex = annexes[0];
  expect(ownAnnex?.title).toContain("50 preguntas");
  expect(ownAnnex?.blocks.map(({ text }) => text).join(" ")).not.toContain("reina");
  expect(base.units.at(-1)?.blocks[0].text).toBe("anexo-a");
  const intro = impacto.course.units.filter(({ kind }) => kind === "introduction");
  expect(intro.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `intro-${n}`));
  expect(intro.flatMap(({ blocks }) => blocks.map(({ text }) => text)).join(" ")).not.toMatch(
    /certamen|reina|participante ·/i,
  );
  const { course, replaced } = previewCourse(base, parsePreviewCourse("el-arte-de-convencer"));
  expect(replaced).toBe(true);
  expect(course.title).toBe("El Arte de Convencer");
  expect(course.sourceSha256).toBe("preview-el-arte-de-convencer");
  expect(course.units[0].id).toBe("intro-1");
  expect(course.units.at(-1)?.id).toBe("anexo-k");
  const sessions = course.units.filter(({ kind }) => kind === "session");
  expect(sessions.map(({ sessionNumber }) => sessionNumber)).toEqual([
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  ]);
  expect(sessions[0].title).toContain("Punto de partida");
});
