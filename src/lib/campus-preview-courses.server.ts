// Server-only: course sessions prepared in academy-local for the admin "Ver como estudiante" view.
// Imported only by campus.server.ts, after the administrator role has been verified, so these
// course bodies never reach public bundles.
import certamen from "../../academy-local/cursos/certamen-de-belleza/manual.json";
import conecta from "../../academy-local/cursos/comunicacion-que-conecta/manual.json";
import convencer from "../../academy-local/cursos/el-arte-de-convencer/manual.json";
import lider from "../../academy-local/cursos/comunica-como-lider/manual.json";
import vende from "../../academy-local/cursos/comunicacion-que-vende/manual.json";
import impacto from "../../academy-local/cursos/habla-con-impacto/manual.json";
import { previewCourseSlugs, type PreviewCourseSlug } from "./campus-preview-courses";

type Block = { kind: "heading" | "paragraph" | "prompt"; text: string };
type Unit = {
  id: string;
  kind: "introduction" | "session" | "annex";
  title: string;
  sourcePages: number[];
  blocks: Block[];
  sessionNumber?: number;
  assignment?: Assignment;
};
type Assignment = { prompt: string; minSeconds: number; maxSeconds: number; focus: string };
type Source = {
  title: string;
  units: {
    id: string;
    title: string;
    sessionNumber: number;
    blocks: Block[];
    assignment?: Assignment;
  }[];
  introduction?: { id: string; title: string; blocks: Block[] }[];
  annexes?: { id: string; title: string; blocks: Block[] }[];
};

const sources: Partial<Record<PreviewCourseSlug, Source>> = {
  "habla-con-impacto": impacto as Source,
  "comunicacion-que-conecta": conecta as Source,
  "el-arte-de-convencer": convencer as Source,
  "comunica-como-lider": lider as Source,
  "comunicacion-que-vende": vende as Source,
};

export function parsePreviewCourse(value: string | null): PreviewCourseSlug | null {
  return previewCourseSlugs.includes(value as PreviewCourseSlug)
    ? (value as PreviewCourseSlug)
    : null;
}

/**
 * The enabled program's introduction, sheets and annexes are the shared trunk of every course;
 * a prepared course replaces the 12 sessions, its whole introduction when it writes one, and any
 * annex it writes for itself (same id, such as its own 50 practice questions). Without prepared sessions, the enabled
 * program is shown unchanged.
 */
export function previewCourse<T extends { title: string; sourceSha256: string; units: Unit[] }>(
  base: T,
  slug: PreviewCourseSlug | null,
): { course: T; replaced: boolean } {
  const source = slug ? sources[slug] : undefined;
  if (!source) return { course: base, replaced: false };
  const sessions: Unit[] = source.units.map((unit) => ({
    id: unit.id,
    kind: "session",
    title: unit.title,
    sourcePages: [],
    blocks: unit.blocks,
    sessionNumber: unit.sessionNumber,
    assignment: unit.assignment,
  }));
  const annexes = withOwnAnnexes(base.units, source.annexes);
  const introduction: Unit[] = source.introduction?.length
    ? source.introduction.map((page) => ({
        id: page.id,
        kind: "introduction",
        title: page.title,
        sourcePages: [],
        blocks: page.blocks,
      }))
    : base.units.filter(({ kind }) => kind === "introduction");
  return {
    replaced: true,
    course: {
      ...base,
      title: source.title,
      // A separate key keeps the enabled program's reading and question edits out of this view.
      sourceSha256: `preview-${slug}`,
      units: [...introduction, ...sessions, ...annexes],
    },
  };
}

/**
 * The enabled program (Certámenes de Belleza) is served with its rewritten 12 classes, keeping the
 * program's own introduction, sheets, annexes, title and source version (so students' answers and
 * the introduction edits stay). Reading edits of the new classes are stored under their own unit
 * key, so edits made to the earlier classes never land on the new text.
 */
export function liveCourse<T extends { title: string; sourceSha256: string; units: Unit[] }>(
  base: T,
): T {
  const source = certamen as Source;
  // Only the pageant program's own manual is replaced: its classes must carry the same titles.
  const name = (title: string) =>
    title
      .replace(/^clase\s*\d+\s*·\s*/i, "")
      .trim()
      .toLowerCase();
  const baseSessions = base.units.filter(({ kind }) => kind === "session");
  const matches =
    baseSessions.length === source.units.length &&
    baseSessions.every((unit) =>
      source.units.some(
        (own) => own.sessionNumber === unit.sessionNumber && name(own.title) === name(unit.title),
      ),
    );
  if (!matches) return base;
  const sessions = source.units.map((unit) => ({
    id: unit.id,
    kind: "session" as const,
    title: unit.title,
    sourcePages: [],
    blocks: unit.blocks,
    sessionNumber: unit.sessionNumber,
    assignment: unit.assignment,
    editUnit: `v2/${unit.id}`,
  }));
  // Pages the course adds after the program's own introduction (how the diploma is earned).
  const added = (source.introduction ?? [])
    .filter((page) => !base.units.some(({ id }) => id === page.id))
    .map((page) => ({
      id: page.id,
      kind: "introduction" as const,
      title: page.title,
      sourcePages: [],
      blocks: page.blocks,
    }));
  // Reading pages the course rewrote replace the program's text. Pages where the participant
  // writes answers (profile, starting point, filler words, diagnosis) keep the program's version,
  // so no answer is lost; reading edits of rewritten pages are kept apart.
  const ownPages = new Map((source.introduction ?? []).map((page) => [page.id, page]));
  const introduction = base.units
    .filter(({ kind }) => kind === "introduction")
    .map((unit) => {
      const page = ownPages.get(unit.id);
      // The same names in every course; the page and its answers stay the program's.
      if (unit.id === "intro-3") return { ...unit, title: "Mi autoevaluación inicial" };
      if (!page || unit.blocks.some((block) => block.kind === "prompt")) return unit;
      return {
        ...unit,
        title: page.title,
        blocks: page.blocks,
        editUnit: `v2/${unit.id}`,
      };
    });
  return {
    ...base,
    units: [
      ...introduction,
      ...added,
      ...sessions,
      ...withOwnAnnexes(base.units, source.annexes, "v2/"),
    ],
  };
}

/**
 * The program's annexes with the course's own versions (same id) and the annexes only the
 * course has (such as its phrase bank), in letter order. With `editPrefix`, reading edits made
 * to the program's earlier annex text are kept apart from the course's new text.
 */
function withOwnAnnexes(units: Unit[], own: Source["annexes"], editPrefix?: string): Unit[] {
  const mine = new Map((own ?? []).map((annex) => [annex.id, annex]));
  const base = units.filter(({ kind }) => kind === "annex");
  const merged: Unit[] = base.map((unit) => {
    const page = mine.get(unit.id);
    return page
      ? {
          ...unit,
          title: page.title,
          sourcePages: [],
          blocks: page.blocks,
          ...(editPrefix ? { editUnit: `${editPrefix}${unit.id}` } : {}),
        }
      : unit;
  });
  for (const page of own ?? [])
    if (!base.some(({ id }) => id === page.id))
      merged.push({
        id: page.id,
        kind: "annex",
        title: page.title,
        sourcePages: [],
        blocks: page.blocks,
        ...(editPrefix ? { editUnit: `${editPrefix}${page.id}` } : {}),
      });
  return merged.sort((left, right) => left.id.localeCompare(right.id));
}

/**
 * The class assignment of the student's course, checked on the server. Without a prepared course,
 * the enabled program (Certámenes de Belleza).
 */
export function liveAssignment(
  lesson: number,
  course?: PreviewCourseSlug | null,
): Assignment | undefined {
  const source = (course && sources[course]) || (certamen as Source);
  return source.units.find((unit) => unit.sessionNumber === lesson)?.assignment;
}

/** Training-space tools are the same in every course, so the Club takes them from Habla con Impacto. */
export const spaceAnnexIds = ["anexo-d", "anexo-e", "anexo-f", "anexo-i", "anexo-j", "anexo-k"];
export function sharedSpaceUnits(): Unit[] {
  return ((impacto as Source).annexes ?? [])
    .filter(({ id }) => spaceAnnexIds.includes(id))
    .map((annex) => ({ ...annex, kind: "annex" as const, sourcePages: [] }));
}
