// Private instructor guides. Server-only: served to administrators by /api/campus/course?view=instructor-guide.
import certamen from "../../academy-local/cursos/certamen-de-belleza/instructor.json";
import impacto from "../../academy-local/cursos/habla-con-impacto/instructor.json";
import conecta from "../../academy-local/cursos/comunicacion-que-conecta/instructor.json";
import convencer from "../../academy-local/cursos/el-arte-de-convencer/instructor.json";
import lider from "../../academy-local/cursos/comunica-como-lider/instructor.json";
import vende from "../../academy-local/cursos/comunicacion-que-vende/instructor.json";
import type { PreviewCourseSlug } from "./campus-preview-courses";
import type { InstructorGuide } from "./instructor-guide";

const guides: Record<PreviewCourseSlug, InstructorGuide> = {
  "certamen-de-belleza": certamen as InstructorGuide,
  "habla-con-impacto": impacto as InstructorGuide,
  "comunicacion-que-conecta": conecta as InstructorGuide,
  "el-arte-de-convencer": convencer as InstructorGuide,
  "comunica-como-lider": lider as InstructorGuide,
  "comunicacion-que-vende": vende as InstructorGuide,
};

export function instructorGuide(slug: PreviewCourseSlug): InstructorGuide {
  return guides[slug];
}
