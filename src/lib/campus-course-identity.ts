// Browser-safe identity of each campus course: cover name, accent and oral-practice categories.
// The question bank has two categories; the pageant category is offered only in its own course.
export type PracticeCategory = "certamen" | "criterio";

export type CourseIdentity = {
  name: string;
  tagline: string;
  /** Tailwind gradient stops for the reading stage, darkest first. */
  stage: string;
  accent: string;
  practice: { id: PracticeCategory; label: string }[];
};

const critical = { id: "criterio", label: "Pensamiento crítico" } as const;

const identities: Record<string, CourseIdentity> = {
  "certamen-de-belleza": {
    name: "La Voz de una Reina",
    tagline: "Curso de oratoria para certámenes de belleza: entrevista, pregunta final y discurso",
    stage: "from-slate-950 via-slate-950 to-fuchsia-950",
    accent: "text-pink-200",
    practice: [{ id: "certamen", label: "Certamen de belleza" }, critical],
  },
  "habla-con-impacto": {
    name: "Habla con Impacto",
    tagline: "Curso de oratoria para hablar en público con seguridad",
    stage: "from-slate-950 via-slate-950 to-blue-950",
    accent: "text-sky-200",
    practice: [critical],
  },
  "comunicacion-que-conecta": {
    name: "Conversaciones que Conectan",
    tagline: "Curso de comunicación asertiva, escucha activa e inteligencia emocional",
    stage: "from-slate-950 via-slate-950 to-teal-950",
    accent: "text-teal-200",
    practice: [critical],
  },
  "el-arte-de-convencer": {
    name: "El Arte de Convencer",
    tagline: "Curso de persuasión, argumentación y storytelling",
    stage: "from-slate-950 via-slate-950 to-amber-950",
    accent: "text-amber-200",
    practice: [critical],
  },
  "comunica-como-lider": {
    name: "Comunica como Líder",
    tagline: "Curso de comunicación ejecutiva, presentaciones efectivas y liderazgo",
    stage: "from-slate-950 via-slate-950 to-indigo-950",
    accent: "text-indigo-200",
    practice: [critical],
  },
  "comunicacion-que-vende": {
    name: "Comunicación que Vende",
    tagline: "Curso de comunicación para ventas, técnicas de venta y oratoria comercial",
    stage: "from-slate-950 via-slate-950 to-emerald-950",
    accent: "text-emerald-200",
    practice: [critical],
  },
};

export function courseIdentity(slug?: string): CourseIdentity {
  return identities[slug ?? ""] ?? identities["certamen-de-belleza"];
}
