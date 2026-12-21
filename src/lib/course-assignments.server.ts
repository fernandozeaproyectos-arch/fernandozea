// Which of the six courses each enrolled student sees in the campus. Kept in the private bucket
// (served only through the server with the service key), like the Videoteca analyses, so the
// assignment works without a database migration. A student without an assignment keeps the
// enabled program's course (La Voz de una Reina), so current students are not affected.
import { z } from "zod";
import { previewCourseSlugs, type PreviewCourseSlug } from "./campus-preview-courses";

type Upstream = (path: string, key: string, init?: RequestInit) => Promise<Response>;

const assignmentsPath = (programId: string) =>
  `/storage/v1/object/academy-private/course-assignments/${programId}.json`;
const auth = (key: string): Record<string, string> =>
  key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };

const slugSchema = z.enum(previewCourseSlugs);
const storedSchema = z.record(
  z.string().uuid(),
  z.object({ course: slugSchema, updated_at: z.string() }),
);
export type CourseAssignments = z.infer<typeof storedSchema>;

export const DEFAULT_COURSE: PreviewCourseSlug = "certamen-de-belleza";

export async function readCourseAssignments(
  upstream: Upstream,
  key: string,
  programId: string,
): Promise<CourseAssignments> {
  const response = await upstream(
    assignmentsPath(programId).replace("/object/", "/object/authenticated/"),
    key,
    { headers: auth(key), cache: "no-store" },
  );
  // Nothing assigned yet.
  if (response.status === 400 || response.status === 404) return {};
  if (!response.ok) throw new Error("Course assignments unavailable");
  const parsed = storedSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new Error("Course assignments unreadable");
  return parsed.data;
}

export async function writeCourseAssignment(
  upstream: Upstream,
  key: string,
  programId: string,
  student: string,
  course: PreviewCourseSlug,
) {
  const current = await readCourseAssignments(upstream, key, programId);
  current[student] = { course, updated_at: new Date().toISOString() };
  const response = await upstream(assignmentsPath(programId), key, {
    method: "POST",
    headers: { ...auth(key), "Content-Type": "application/json", "x-upsert": "true" },
    body: JSON.stringify(current),
  });
  if (!response.ok) throw new Error("Course assignment not saved");
}

export const assignmentRequestSchema = z.object({
  student: z.string().uuid(),
  course: slugSchema,
});
