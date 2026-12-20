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
    name: "Curso Especializado en Certámenes de Belleza",
    tagline: "Oratoria, pensamiento crítico y comunicación de alto impacto para certámenes",
    stage: "from-slate-950 via-slate-950 to-fuchsia-950",
    accent: "text-pink-200",
    practice: [{ id: "certamen", label: "Certamen de belleza" }, critical],
  },
  "habla-con-impacto": {
    name: "Habla con Impacto",
    tagline: "Oratoria, pensamiento crítico y comunicación estratégica",
    stage: "from-slate-950 via-slate-950 to-blue-950",
    accent: "text-sky-200",
    practice: [critical],
  },
  "comunicacion-que-conecta": {
    name: "Comunicación que Conecta",
    tagline: "Comunicación asertiva, empática y emocionalmente inteligente",
    stage: "from-slate-950 via-slate-950 to-teal-950",
    accent: "text-teal-200",
    practice: [critical],
  },
  "el-arte-de-convencer": {
    name: "El Arte de Convencer",
    tagline: "Persuasión ética, argumentación y storytelling",
    stage: "from-slate-950 via-slate-950 to-amber-950",
    accent: "text-amber-200",
    practice: [critical],
  },
  "comunica-como-lider": {
    name: "Comunica como Líder",
    tagline: "Presentaciones, reuniones y pitch para tu trabajo",
    stage: "from-slate-950 via-slate-950 to-indigo-950",
    accent: "text-indigo-200",
    practice: [critical],
  },
  "vende-con-confianza": {
    name: "Vende con Confianza",
    tagline: "Comunicación para vender productos, servicios, eventos y desde el escenario",
    stage: "from-slate-950 via-slate-950 to-emerald-950",
    accent: "text-emerald-200",
    practice: [critical],
  },
};

export function courseIdentity(slug?: string): CourseIdentity {
  return identities[slug ?? ""] ?? identities["certamen-de-belleza"];
}
