// Laboratorio de Retórica e Impacto: shared types, the transparent progress rules, the rubric and the
// selection of daily exercises. Pure functions, used by the campus, the panel and the tests.
import { z } from "zod";

export const categories = {
  atencion: { name: "Captar la atención", short: "Atención", tone: "amber" },
  emocion: { name: "Conectar emocionalmente", short: "Conexión", tone: "rose" },
  claridad: { name: "Explicar con claridad", short: "Claridad", tone: "sky" },
  argumentos: { name: "Construir argumentos", short: "Argumentos", tone: "emerald" },
  impacto: { name: "Impacto y recordación", short: "Impacto", tone: "violet" },
  inspirar: { name: "Inspirar y movilizar", short: "Inspirar", tone: "orange" },
} as const;
export type CategoryId = keyof typeof categories;
export const categoryIds = Object.keys(categories) as CategoryId[];

export const kinds = {
  figura: "Figura retórica",
  argumentacion: "Modo de argumentación",
  narrativa: "Técnica narrativa",
  estrategia: "Estrategia discursiva",
} as const;
export type KindId = keyof typeof kinds;

export const levels = {
  principiante: "Principiante",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
  dominio: "Dominio retórico",
} as const;
export type LevelId = keyof typeof levels;

export const contexts = {
  cotidiano: "Conversación cotidiana",
  certamen: "Certamen de belleza",
  entrevista: "Entrevista",
  liderazgo: "Liderazgo",
  negocios: "Negocios",
  ventas: "Ventas",
  conferencia: "Conferencia",
  presentacion: "Presentación profesional",
  redes: "Redes sociales",
  debate: "Debate",
} as const;
export type ContextId = keyof typeof contexts;

export const profiles = {
  general: "Oratoria general",
  certamen: "Certámenes de belleza",
  liderazgo: "Liderazgo",
  empresarial: "Comunicación empresarial",
  comercial: "Comunicación comercial",
  interpersonal: "Conversaciones interpersonales",
  conferencias: "Conferencias y presentaciones",
  medios: "Entrevistas y medios",
  digital: "Contenido digital",
} as const;
export type ProfileId = keyof typeof profiles;
export const profileIds = Object.keys(profiles) as ProfileId[];

/** Contexts closest to each profile, to personalize examples and challenges. */
export const profileContexts: Record<ProfileId, ContextId[]> = {
  general: ["cotidiano", "conferencia", "presentacion"],
  certamen: ["certamen", "entrevista", "redes"],
  liderazgo: ["liderazgo", "presentacion", "conferencia"],
  empresarial: ["negocios", "presentacion", "liderazgo"],
  comercial: ["ventas", "negocios", "redes"],
  interpersonal: ["cotidiano", "debate", "entrevista"],
  conferencias: ["conferencia", "presentacion", "debate"],
  medios: ["entrevista", "redes", "debate"],
  digital: ["redes", "ventas", "cotidiano"],
};

export const scenarios = {
  trabajo: "Entrevista de trabajo",
  periodistica: "Entrevista periodística",
  prensa: "Rueda de prensa",
  certamen: "Certamen de belleza",
  comercial: "Presentación comercial",
  reunion: "Reunión empresarial",
  conferencia: "Conferencia",
  dificil: "Conversación difícil",
} as const;
export type ScenarioId = keyof typeof scenarios;

/** Which pressure scenarios each profile practices first. */
export const profileScenarios: Record<ProfileId, ScenarioId[]> = {
  general: ["conferencia", "trabajo", "dificil"],
  certamen: ["certamen", "periodistica", "prensa"],
  liderazgo: ["reunion", "dificil", "conferencia"],
  empresarial: ["reunion", "comercial", "prensa"],
  comercial: ["comercial", "reunion", "dificil"],
  interpersonal: ["dificil", "trabajo", "reunion"],
  conferencias: ["conferencia", "prensa", "periodistica"],
  medios: ["periodistica", "prensa", "conferencia"],
  digital: ["periodistica", "comercial", "conferencia"],
};

// ——— Content ———
export type Example = { context: ContextId; text: string; note?: string };
export type IdentifyItem = {
  type: "single" | "multi";
  prompt: string;
  options: string[];
  answers: number[];
  explanation: string;
  optionNotes: string[];
};
export type PracticeItem = {
  type: "transform" | "construct";
  instruction: string;
  original: string | null;
  hints: string[];
  solutions: string[];
};
export type OralItem = {
  prompt: string;
  context: ContextId;
  prepSeconds: number;
  speakSeconds: number;
  minUses: number;
};
export type Resource = {
  id: string;
  number: number;
  name: string;
  category: CategoryId;
  kind: KindId;
  subkind: string;
  level: Exclude<LevelId, "dominio">;
  pronunciation: string | null;
  alsoIn: CategoryId[];
  simple: string;
  technical: string;
  purpose: string;
  when: string;
  how: string[];
  formula: string | null;
  formulaNote: string | null;
  ordinary: { before: string; after: string };
  examples: Example[];
  incorrect: { text: string; why: string }[];
  mistakes: string[];
  differences: { vs: string; text: string }[];
  naturalness: string[];
  identify: IdentifyItem[];
  practice: PracticeItem[];
  oral: OralItem[];
  professional: { context: ContextId; prompt: string };
  combinesWith: string[];
  selfCheck: string[];
};
export type Pillar = {
  id: "ethos" | "pathos" | "logos" | "kairos" | "topos";
  name: string;
  label: string;
  simple: string;
  why: string;
  everyday: string;
  professional: string;
  signals: string[];
};
export type Fundamentals = {
  pillars: Pillar[];
  combined: { text: string; example: string; breakdown: { pillar: Pillar["id"]; part: string }[] };
  classify: { text: string; answer: Pillar["id"]; explanation: string }[];
};
export type Topic = { id: string; topic: string; profiles: ProfileId[] };
export type PressureQuestion = {
  id: string;
  scenario: ScenarioId;
  profiles: ProfileId[];
  question: string;
  tip: string;
};
export type ArgumentScenario = {
  id: string;
  claim: string;
  profiles: ProfileId[];
  pro: string[];
  con: string[];
  evidence: string[];
  objection: string;
  concession: string;
};
export type Combination = {
  id: string;
  level: LevelId;
  resources: string[];
  topic: string;
  context: string;
  seconds: number;
  prompt: string;
};
export type SpeechPart =
  | { kind: "text"; text: string }
  | {
      kind: "gap";
      gap: "apertura" | "transicion" | "argumento" | "analogia" | "frase" | "cierre";
      instruction: string;
      sample: string;
    };
export type Speech = {
  id: string;
  title: string;
  context: string;
  profiles: ProfileId[];
  parts: SpeechPart[];
};
export type Fragment = {
  id: string;
  text: string;
  context: string;
  resources: string[];
  explanation: string;
};
export type FactoryIdea = {
  id: string;
  idea: string;
  resources: string[];
  samples: { resource: string; text: string }[];
};
export type TenWays = { id: string; idea: string; versions: { resource: string; text: string }[] };

export type LabContent = {
  version: string;
  resources: Resource[];
  fundamentals: Fundamentals;
  topics: Topic[];
  pressure: PressureQuestion[];
  arguments: ArgumentScenario[];
  combinations: Combination[];
  speeches: Speech[];
  fragments: Fragment[];
  factory: FactoryIdea[];
  ideas: TenWays[];
};

/** Content kinds the administrator can add or edit, and the content collection each one lives in. */
export const contentKinds = {
  recurso: "resources",
  tema: "topics",
  presion: "pressure",
  argumento: "arguments",
  combinacion: "combinations",
  discurso: "speeches",
  detective: "fragments",
  fabrica: "factory",
  idea: "ideas",
} as const satisfies Record<string, Exclude<keyof LabContent, "version" | "fundamentals">>;
export type ContentKind = keyof typeof contentKinds;

const idSchema = z.string().regex(/^[a-z0-9-]{2,60}$/);
const text = (max = 2000) => z.string().trim().min(2).max(max);
const contextSchema = z.enum(Object.keys(contexts) as [ContextId, ...ContextId[]]);
const profileSchema = z.enum(profileIds as [ProfileId, ...ProfileId[]]);

/** What the panel may save for each kind; ids are checked against the merged content on the server. */
export const contentSchemas = {
  recurso: z.object({
    id: idSchema,
    number: z.number().int().min(1).max(999),
    name: text(120),
    category: z.enum(categoryIds as [CategoryId, ...CategoryId[]]),
    kind: z.enum(Object.keys(kinds) as [KindId, ...KindId[]]),
    subkind: text(120),
    level: z.enum(["principiante", "intermedio", "avanzado"]),
    pronunciation: z.string().max(80).nullable(),
    alsoIn: z.array(z.enum(categoryIds as [CategoryId, ...CategoryId[]])).max(5),
    simple: text(600),
    technical: text(800),
    purpose: text(600),
    when: text(800),
    how: z.array(text(400)).min(2).max(6),
    formula: z.string().max(200).nullable(),
    formulaNote: z.string().max(500).nullable(),
    ordinary: z.object({ before: text(400), after: text(400) }),
    examples: z
      .array(
        z.object({ context: contextSchema, text: text(600), note: z.string().max(400).optional() }),
      )
      .min(1)
      .max(20),
    incorrect: z.array(z.object({ text: text(400), why: text(600) })).max(10),
    mistakes: z.array(text(400)).max(10),
    differences: z.array(z.object({ vs: idSchema, text: text(800) })).max(8),
    naturalness: z.array(text(400)).max(10),
    identify: z
      .array(
        z.object({
          type: z.enum(["single", "multi"]),
          prompt: text(400),
          options: z.array(text(400)).length(4),
          answers: z.array(z.number().int().min(0).max(3)).min(1).max(3),
          explanation: text(800),
          optionNotes: z.array(text(400)).length(4),
        }),
      )
      .max(12),
    practice: z
      .array(
        z.object({
          type: z.enum(["transform", "construct"]),
          instruction: text(400),
          original: z.string().max(400).nullable(),
          hints: z.array(text(400)).max(4),
          solutions: z.array(text(600)).min(1).max(8),
        }),
      )
      .max(12),
    oral: z
      .array(
        z.object({
          prompt: text(600),
          context: contextSchema,
          prepSeconds: z.number().int().min(0).max(120),
          speakSeconds: z.number().int().min(15).max(300),
          minUses: z.number().int().min(1).max(6),
        }),
      )
      .max(12),
    professional: z.object({ context: contextSchema, prompt: text(600) }),
    combinesWith: z.array(idSchema).max(6),
    selfCheck: z.array(text(300)).max(8),
  }),
  tema: z.object({ id: idSchema, topic: text(200), profiles: z.array(profileSchema).min(1) }),
  presion: z.object({
    id: idSchema,
    scenario: z.enum(Object.keys(scenarios) as [ScenarioId, ...ScenarioId[]]),
    profiles: z.array(profileSchema).min(1),
    question: text(400),
    tip: text(400),
  }),
  argumento: z.object({
    id: idSchema,
    claim: text(300),
    profiles: z.array(profileSchema).min(1),
    pro: z.array(text(400)).min(1).max(6),
    con: z.array(text(400)).min(1).max(6),
    evidence: z.array(text(400)).max(6),
    objection: text(400),
    concession: text(400),
  }),
  combinacion: z.object({
    id: idSchema,
    level: z.enum(["principiante", "intermedio", "avanzado", "dominio"]),
    resources: z.array(idSchema).min(2).max(6),
    topic: text(200),
    context: text(120),
    seconds: z.number().int().min(30).max(300),
    prompt: text(600),
  }),
  discurso: z.object({
    id: idSchema,
    title: text(200),
    context: text(120),
    profiles: z.array(profileSchema).min(1),
    parts: z
      .array(
        z.union([
          z.object({ kind: z.literal("text"), text: text(2000) }),
          z.object({
            kind: z.literal("gap"),
            gap: z.enum(["apertura", "transicion", "argumento", "analogia", "frase", "cierre"]),
            instruction: text(400),
            sample: text(800),
          }),
        ]),
      )
      .min(2)
      .max(16),
  }),
  detective: z.object({
    id: idSchema,
    text: text(1200),
    context: text(120),
    resources: z.array(idSchema).min(1).max(4),
    explanation: text(1200),
  }),
  fabrica: z.object({
    id: idSchema,
    idea: text(300),
    resources: z.array(idSchema).min(1).max(4),
    samples: z.array(z.object({ resource: idSchema, text: text(600) })).max(6),
  }),
  idea: z.object({
    id: idSchema,
    idea: text(300),
    versions: z
      .array(z.object({ resource: idSchema, text: text(600) }))
      .min(3)
      .max(12),
  }),
} satisfies Record<ContentKind, z.ZodTypeAny>;

export type ContentOverride = {
  id: string;
  kind: ContentKind;
  data: Record<string, unknown>;
  active: boolean;
  updated_at?: string;
};

/** Applies the administrator's items over the base content: same id replaces (or hides), new id adds. */
export function mergeContent(base: LabContent, overrides: ContentOverride[]): LabContent {
  const merged = { ...base } as LabContent;
  for (const [kind, key] of Object.entries(contentKinds) as [
    ContentKind,
    (typeof contentKinds)[ContentKind],
  ][]) {
    const own = overrides.filter((item) => item.kind === kind);
    if (!own.length) continue;
    const byId = new Map(own.map((item) => [item.id, item]));
    const list = (base[key] as { id: string }[])
      .filter((item) => byId.get(item.id)?.active !== false)
      .map((item) => {
        const override = byId.get(item.id);
        return override ? { ...item, ...override.data, id: item.id } : item;
      });
    const known = new Set(list.map((item) => item.id));
    for (const item of own)
      if (
        item.active &&
        !known.has(item.id) &&
        !(base[key] as { id: string }[]).some((b) => b.id === item.id)
      )
        list.push({ ...item.data, id: item.id } as { id: string });
    (merged as Record<string, unknown>)[key] = list;
  }
  merged.resources = [...merged.resources].sort((left, right) => left.number - right.number);
  return merged;
}

// ——— Progress ———
export type ProgressRow = {
  resource_id: string;
  explored_at: string | null;
  identify_ok: number;
  identify_total: number;
  written: number;
  oral: number;
  applied_days: number;
  applied_last: string | null;
  mastery_days: number;
  mastery_last: string | null;
  teacher_level: 5 | 6 | null;
  teacher_at: string | null;
  box: number;
  due_on: string | null;
  last_practiced_at: string | null;
};

export const states = [
  { id: 1, name: "Por descubrir", short: "Por descubrir" },
  { id: 2, name: "Conocido", short: "Conocido" },
  { id: 3, name: "Identificado", short: "Identificado" },
  { id: 4, name: "Practicado", short: "Practicado" },
  { id: 5, name: "Aplicación demostrada", short: "Demostrado" },
  { id: 6, name: "Dominado", short: "Dominado" },
] as const;
export type StateId = (typeof states)[number]["id"];

/** The transparent criteria shown to the student for each state. */
export const stateCriteria: Record<StateId, string> = {
  1: "Todavía no abres su ficha.",
  2: "Completaste la etapa Conoce: leíste la ficha y marcaste que la entendiste.",
  3: "Acertaste al menos 3 ejercicios de identificación, con 70 % de aciertos o más.",
  4: "Además, hiciste al menos 2 ejercicios escritos (transformar o construir) y 1 reto oral.",
  5: "Además, te autoevaluaste con 3 o más en «Aplicación» y «Naturalidad» en retos orales de 2 días distintos, o tu instructor validó tu aplicación.",
  6: "Además, lo usaste combinado con otros recursos con 4 en «Aplicación» y «Naturalidad» en 2 días distintos, o tu instructor validó tu dominio.",
};

export type ResourceState = {
  state: StateId;
  /** Who confirmed the last two levels: the student's self-evaluation or the instructor. */
  validatedBy: "autoevaluacion" | "instructor" | null;
  accuracy: number | null;
  due: boolean;
  next: string | null;
};

const today = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(now);

export function resourceState(row: ProgressRow | undefined, now = new Date()): ResourceState {
  if (!row)
    return { state: 1, validatedBy: null, accuracy: null, due: false, next: stateCriteria[2] };
  const accuracy = row.identify_total ? row.identify_ok / row.identify_total : null;
  const known = !!row.explored_at;
  const identified = known && row.identify_ok >= 3 && (accuracy ?? 0) >= 0.7;
  const practiced = identified && row.written >= 2 && row.oral >= 1;
  const demonstrated = practiced && (row.applied_days >= 2 || (row.teacher_level ?? 0) >= 5);
  const mastered = demonstrated && (row.mastery_days >= 2 || row.teacher_level === 6);
  const state: StateId = mastered
    ? 6
    : demonstrated
      ? 5
      : practiced
        ? 4
        : identified
          ? 3
          : known
            ? 2
            : 1;
  const validatedBy =
    state >= 5
      ? (state === 6 ? row.teacher_level === 6 : (row.teacher_level ?? 0) >= 5)
        ? "instructor"
        : "autoevaluacion"
      : null;
  const due = !!row.due_on && row.due_on <= today(now);
  const next = state < 6 ? stateCriteria[(state + 1) as StateId] : null;
  return { state, validatedBy, accuracy, due, next };
}

/** What is still missing for the next state, in concrete numbers. */
export function missingForNext(row: ProgressRow | undefined): string[] {
  const s = resourceState(row).state;
  const r =
    row ??
    ({
      identify_ok: 0,
      identify_total: 0,
      written: 0,
      oral: 0,
      applied_days: 0,
      mastery_days: 0,
    } as ProgressRow);
  if (s === 1) return ["Completa la etapa Conoce."];
  if (s === 2) {
    const missing = [];
    if (r.identify_ok < 3) missing.push(`${3 - r.identify_ok} identificaciones correctas más`);
    if (r.identify_total && r.identify_ok / r.identify_total < 0.7)
      missing.push("subir tu porcentaje de aciertos a 70 %");
    return missing;
  }
  if (s === 3) {
    const missing = [];
    if (r.written < 2) missing.push(`${2 - r.written} ejercicio(s) escrito(s)`);
    if (r.oral < 1) missing.push("1 reto oral");
    return missing;
  }
  if (s === 4)
    return [
      `${Math.max(0, 2 - r.applied_days)} día(s) con un reto oral autoevaluado con 3 o más en aplicación y naturalidad, o la validación de tu instructor`,
    ];
  if (s === 5)
    return [
      `${Math.max(0, 2 - r.mastery_days)} día(s) con una combinación evaluada con 4 en aplicación y naturalidad, o la validación de tu instructor`,
    ];
  return [];
}

// ——— Rubrics ———
export const selfScale = [
  { value: 1, name: "Inicial", text: "Me costó usarlo; lo forcé o no apareció." },
  { value: 2, name: "En desarrollo", text: "Apareció, pero se notó ensayado o poco claro." },
  {
    value: 3,
    name: "Competente",
    text: "Lo usé bien y se entendió; aún puedo hacerlo más natural.",
  },
  {
    value: 4,
    name: "Sobresaliente",
    text: "Salió natural, en el momento justo y con efecto claro.",
  },
] as const;

/** The quick self-evaluation after each oral challenge (stored as four values 1–4). */
export const selfCriteria = [
  {
    id: "aplicacion",
    name: "Aplicación",
    question: "¿Usé el recurso de forma correcta y con intención?",
  },
  { id: "naturalidad", name: "Naturalidad", question: "¿Sonó a mí, sin parecer memorizado?" },
  { id: "claridad", name: "Claridad", question: "¿Mi idea se entendió a la primera?" },
  {
    id: "fluidez",
    name: "Fluidez",
    question: "¿Hablé sin bloqueos largos ni muletillas excesivas?",
  },
] as const;

/** The full 12-criterion rubric for the instructor and the final challenge (0 = no aplica, 1–4). */
export const rubric = [
  {
    id: "identificacion",
    name: "Identificación correcta del recurso",
    levels: [
      "Confunde el recurso con otros.",
      "Lo reconoce con ayuda.",
      "Lo reconoce y lo nombra bien.",
      "Lo reconoce y explica por qué funciona.",
    ],
  },
  {
    id: "aplicacion",
    name: "Aplicación adecuada",
    levels: [
      "No aparece o está mal construido.",
      "Aparece, pero incompleto o forzado.",
      "Bien construido y pertinente.",
      "Preciso, oportuno y con efecto claro.",
    ],
  },
  {
    id: "naturalidad",
    name: "Naturalidad",
    levels: [
      "Suena leído o memorizado.",
      "Se nota ensayado.",
      "Suena propio la mayor parte del tiempo.",
      "Totalmente espontáneo y auténtico.",
    ],
  },
  {
    id: "originalidad",
    name: "Originalidad",
    levels: [
      "Frases hechas o copiadas.",
      "Algo de voz propia.",
      "Ideas propias y frescas.",
      "Sorprende y se recuerda.",
    ],
  },
  {
    id: "claridad",
    name: "Claridad",
    levels: [
      "Cuesta entender la idea.",
      "Se entiende con esfuerzo.",
      "Clara y directa.",
      "Cristalina, sin palabras de más.",
    ],
  },
  {
    id: "coherencia",
    name: "Coherencia",
    levels: [
      "Ideas sueltas.",
      "Hilo irregular.",
      "Orden lógico.",
      "Cada parte prepara la siguiente.",
    ],
  },
  {
    id: "agilidad",
    name: "Agilidad mental",
    levels: [
      "Se bloquea.",
      "Responde tarde o se desvía.",
      "Responde a tiempo y en tema.",
      "Responde rápido, con criterio y recursos.",
    ],
  },
  {
    id: "audiencia",
    name: "Adaptación a la audiencia",
    levels: [
      "Ignora a quién habla.",
      "Adaptación mínima.",
      "Lenguaje y ejemplos adecuados.",
      "Conecta con lo que esa audiencia valora.",
    ],
  },
  {
    id: "argumentacion",
    name: "Solidez argumentativa",
    levels: [
      "Afirma sin razones.",
      "Razones débiles o vagas.",
      "Razones y evidencia pertinentes.",
      "Argumenta, anticipa objeciones y concede con inteligencia.",
    ],
  },
  {
    id: "emocion",
    name: "Conexión emocional",
    levels: [
      "Distante.",
      "Algo de conexión.",
      "Genera interés y empatía.",
      "Conmueve sin exagerar.",
    ],
  },
  {
    id: "fluidez",
    name: "Fluidez",
    levels: [
      "Pausas largas y muletillas constantes.",
      "Algunos bloqueos.",
      "Ritmo estable.",
      "Ritmo y pausas con intención.",
    ],
  },
  {
    id: "impacto",
    name: "Impacto del mensaje",
    levels: [
      "Se olvida enseguida.",
      "Una idea rescatable.",
      "Mensaje claro que se recuerda.",
      "Deja una frase o una acción memorable.",
    ],
  },
] as const;

// ——— Selection ———
/** A seeded random generator, so a day's challenge stays the same if the page is reloaded. */
export function seededRandom(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Orders resources for review: first those due in their spaced review, then those with low accuracy,
 * then started ones not practiced for a while, then unmastered ones in catalog order.
 */
export function priorityResources(
  resources: Resource[],
  progress: ProgressRow[],
  now = new Date(),
  chosen: string[] = [],
): Resource[] {
  if (chosen.length) return resources.filter((r) => chosen.includes(r.id));
  const byId = new Map(progress.map((row) => [row.resource_id, row]));
  const days = (iso: string | null) =>
    iso ? (now.getTime() - new Date(iso).getTime()) / 86400000 : 999;
  const score = (resource: Resource) => {
    const row = byId.get(resource.id);
    const state = resourceState(row, now);
    if (state.state === 6 && !state.due) return 1000 + resource.number;
    let value = 500 + resource.number;
    if (state.due) value -= 400;
    if (state.accuracy !== null && state.accuracy < 0.7) value -= 300;
    if (row && days(row.last_practiced_at) > 7) value -= 200;
    if (state.state >= 2) value -= 100;
    return value;
  };
  return [...resources].sort((left, right) => score(left) - score(right));
}

export type DailyStep =
  | { kind: "identifica"; resource: string; item: number }
  | { kind: "practica"; resource: string; item: number }
  | { kind: "oral"; resource: string; item: number }
  | { kind: "detective"; fragment: string };

/** Builds a session of about the chosen minutes that mixes recognition, construction and speaking. */
export function dailySession(
  minutes: 5 | 10 | 15 | 20,
  content: LabContent,
  progress: ProgressRow[],
  seed: string,
  chosen: string[] = [],
): DailyStep[] {
  const random = seededRandom(seed);
  const plan = { 5: [2, 1, 1, 0], 10: [3, 2, 1, 1], 15: [4, 2, 2, 1], 20: [5, 3, 2, 2] }[minutes];
  const pool = priorityResources(content.resources, progress, new Date(), chosen).slice(
    0,
    Math.max(3, plan[0] + 1),
  );
  const resourceAt = (i: number) => pool[i % pool.length];
  const steps: DailyStep[] = [];
  for (let i = 0; i < plan[0]; i++) {
    const r = resourceAt(i);
    if (r.identify.length)
      steps.push({
        kind: "identifica",
        resource: r.id,
        item: Math.floor(random() * r.identify.length),
      });
  }
  const fragments = content.fragments.filter(
    (f) => !chosen.length || f.resources.some((id) => chosen.includes(id)),
  );
  for (let i = 0; i < plan[3] && fragments.length; i++)
    steps.push({ kind: "detective", fragment: pick(fragments, random).id });
  for (let i = 0; i < plan[1]; i++) {
    const r = resourceAt(i);
    if (r.practice.length)
      steps.push({
        kind: "practica",
        resource: r.id,
        item: Math.floor(random() * r.practice.length),
      });
  }
  for (let i = 0; i < plan[2]; i++) {
    const r = resourceAt(i);
    if (r.oral.length)
      steps.push({ kind: "oral", resource: r.id, item: Math.min(r.oral.length - 1, i) });
  }
  return steps;
}

/** Strengths and areas of opportunity from the progress, by category. */
export function categorySummary(resources: Resource[], progress: ProgressRow[]) {
  const byId = new Map(progress.map((row) => [row.resource_id, row]));
  return categoryIds.map((category) => {
    const list = resources.filter((r) => r.category === category);
    const values = list.map((r) => resourceState(byId.get(r.id)).state);
    const ok = list.reduce((sum, r) => sum + (byId.get(r.id)?.identify_ok ?? 0), 0);
    const total = list.reduce((sum, r) => sum + (byId.get(r.id)?.identify_total ?? 0), 0);
    return {
      category,
      count: list.length,
      average: values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0,
      accuracy: total ? ok / total : null,
      demonstrated: values.filter((v) => v >= 5).length,
    };
  });
}

export const activityNames: Record<string, string> = {
  conoce: "Conoce",
  identifica: "Identificación",
  transforma: "Transformación",
  construye: "Construcción",
  improvisa: "Reto oral",
  domina: "Aplicación real",
  fundamentos: "Fundamentos",
  detectives: "Detectives de la retórica",
  ruleta: "Ruleta de retos",
  fabrica: "Fábrica de frases",
  batalla: "Batalla de argumentos",
  presion: "Respuesta bajo presión",
  discurso: "Completa el discurso",
  combinacion: "Combinación retórica",
  ideas: "Una idea, diez maneras",
  "antes-despues": "Antes y después",
  reto: "Reto de hoy",
  diagnostico: "Diagnóstico inicial",
  final: "El desafío del gran comunicador",
};

/** Words the student must not see in the laboratory's own texts. */
export const avoidedWords = /persua/i;
