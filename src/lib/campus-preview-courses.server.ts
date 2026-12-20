// Server-only: course sessions prepared in academy-local for the admin "Ver como estudiante" view.
// Imported only by campus.server.ts, after the administrator role has been verified, so these
// course bodies never reach public bundles.
import certamen from "../../academy-local/cursos/certamen-de-belleza/manual.json";
import conecta from "../../academy-local/cursos/comunicacion-que-conecta/manual.json";
import convencer from "../../academy-local/cursos/el-arte-de-convencer/manual.json";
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
};
type Source = {
  title: string;
  units: { id: string; title: string; sessionNumber: number; blocks: Block[] }[];
  introduction?: { id: string; title: string; blocks: Block[] }[];
  annexes?: { id: string; title: string; blocks: Block[] }[];
};

const sources: Partial<Record<PreviewCourseSlug, Source>> = {
  // The new pageant course keeps the enabled program's introduction, sheets and annexes.
  "certamen-nuevo": certamen as Source,
  "habla-con-impacto": impacto as Source,
  "comunicacion-que-conecta": conecta as Source,
  "el-arte-de-convencer": convencer as Source,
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
  }));
  const ownAnnexes = new Map((source.annexes ?? []).map((annex) => [annex.id, annex]));
  const annexes: Unit[] = base.units
    .filter(({ kind }) => kind === "annex")
    .map((unit) => {
      const own = ownAnnexes.get(unit.id);
      return own ? { ...unit, title: own.title, sourcePages: [], blocks: own.blocks } : unit;
    });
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
