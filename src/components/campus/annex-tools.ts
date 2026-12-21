import type { CourseUnit } from "./types";

/**
 * Annexes are practice tools, not reading: each one is written in Markdown (sections with
 * "## Título") and the campus turns it into an interactive tool. The content stays editable in
 * the course files; this module only reads it.
 */
export type AnnexToolKind =
  | "ruleta"
  | "gimnasio"
  | "bitacora"
  | "datos"
  | "frases"
  | "historias"
  | "planificador"
  | "teleprompter"
  | "diccion"
  | "voz";

const toolByAnnex: Record<string, AnnexToolKind> = {
  "anexo-a": "ruleta",
  "anexo-b": "gimnasio",
  "anexo-c": "bitacora",
  "anexo-d": "datos",
  "anexo-e": "frases",
  "anexo-f": "historias",
  "anexo-g": "planificador",
  "anexo-i": "teleprompter",
  "anexo-j": "diccion",
  "anexo-k": "voz",
};

export type AnnexSection = { title: string; paragraphs: string[]; prompts: string[] };

export function annexToolKind(unit: CourseUnit | undefined): AnnexToolKind | undefined {
  if (!unit || unit.kind !== "annex") return undefined;
  const kind = toolByAnnex[unit.id];
  if (!kind) return undefined;
  const parts = annexSections(unit);
  // A tool needs its own sections; an annex in the older format keeps the reading slides.
  const ready: Record<AnnexToolKind, boolean> = {
    ruleta: questionBank(parts).levels.some(({ questions }) => questions.length > 0),
    gimnasio: gym(parts).games.length > 0,
    bitacora: trainingLog(parts).routine.length > 0,
    datos: parts.some(({ title }) => /cinco recursos/i.test(title)),
    frases: parts.some(({ title }) => /^Tipos de frase/i.test(title)),
    historias: parts.some(({ title }) => /^Estructura de una historia/i.test(title)),
    planificador: parts.some(({ title }) => /^Mapa de audiencia/i.test(title)),
    teleprompter: teleprompter(parts).levels.some(({ scripts }) => scripts.length > 0),
    diccion: diction(parts).sounds.length > 0,
    voz: voiceGuide(parts).exercises.length > 0,
  };
  return ready[kind] ? kind : undefined;
}

export function annexSections(unit: CourseUnit): AnnexSection[] {
  const hidden = new Set(unit.hiddenReadingBlocks ?? []);
  const sections: AnnexSection[] = [{ title: "", paragraphs: [], prompts: [] }];
  unit.blocks.forEach((block, index) => {
    if (hidden.has(index)) return;
    const text = (unit.readingEdits?.[index] ?? block.text).trim();
    if (!text) return;
    if (block.kind === "heading") sections.push({ title: text, paragraphs: [], prompts: [] });
    else if (block.kind === "prompt") sections[sections.length - 1].prompts.push(text);
    else sections[sections.length - 1].paragraphs.push(text);
  });
  return sections.filter(
    ({ title, paragraphs, prompts }) =>
      (title || paragraphs.length || prompts.length) && !isStepGuide(title),
  );
}

const isStepGuide = (title: string) => /^Paso a paso$/i.test(title.trim());

/** The annex's "Paso a paso": numbered steps shown above every tool. */
export function annexSteps(unit: CourseUnit): string[] {
  const steps: string[] = [];
  let inside = false;
  unit.blocks.forEach((block, index) => {
    if (unit.hiddenReadingBlocks?.includes(index)) return;
    const text = (unit.readingEdits?.[index] ?? block.text).trim();
    if (block.kind === "heading") inside = isStepGuide(text);
    else if (inside && text) steps.push(text.replace(/^\d+\.\s*/, ""));
  });
  return steps;
}

export const bullet = (text: string) => text.replace(/^•\s*/, "");
const isBullet = (text: string) => text.startsWith("•");
const plain = (text: string) => text.replace(/\*\*/g, "").replace(/\*/g, "");
const listOf = (section?: AnnexSection) =>
  (section?.paragraphs ?? []).filter(isBullet).map((item) => plain(bullet(item)));
const find = (parts: AnnexSection[], pattern: RegExp) =>
  parts.find(({ title }) => pattern.test(title));
/** "Etiqueta: texto" lines inside a section (Material: palabra, Tiempo: 20 segundos…). */
function field(section: AnnexSection, label: string) {
  const line = section.paragraphs.find((text) =>
    plain(text).toLowerCase().startsWith(`${label.toLowerCase()}:`),
  );
  return line
    ? plain(line)
        .slice(label.length + 1)
        .trim()
    : undefined;
}
const isField = (text: string) =>
  /^(Material|Tiempo|Partes|Reto extra|Pensar):/i.test(plain(text).trim());

const numberWords: Record<string, number> = {
  tres: 3,
  cinco: 5,
  diez: 10,
  quince: 15,
  veinte: 20,
  treinta: 30,
};
/** Seconds in "20 segundos", "15 y 45 segundos", "1 minuto", "diez segundos". */
export function secondsIn(text: string): number[] {
  const minutes = text.match(/(\d+)\s*min/);
  if (minutes) return [Number(minutes[1]) * 60];
  const numbers = [...text.matchAll(/\d+/g)].map(([value]) => Number(value));
  if (numbers.length) return numbers.filter((value) => value > 0 && value <= 600);
  const word = Object.keys(numberWords).find((name) => text.toLowerCase().includes(name));
  return word ? [numberWords[word]] : [];
}

/* ------------------------------ Anexo A · Ruleta ------------------------------ */

export type BankQuestion = { number: number; text: string; level: number };
export type BankLevel = {
  title: string;
  seconds: number;
  intro: string[];
  questions: BankQuestion[];
};

export function questionBank(parts: AnnexSection[]) {
  const levels: BankLevel[] = [];
  const guide: AnnexSection[] = [];
  let evaluation: AnnexSection | undefined;
  for (const part of parts) {
    const questions = part.paragraphs.filter((text) => /^\d+\.\s/.test(text));
    if (questions.length) {
      const level = levels.length;
      levels.push({
        title: part.title.replace(/\s*\(.*\)\s*$/, ""),
        seconds: secondsIn(part.title.match(/\(([^)]*)\)/)?.[1] ?? "")[0] ?? 45,
        intro: part.paragraphs.filter((text) => !/^\d+\.\s/.test(text)),
        questions: questions.map((text) => {
          const [, number, body] = text.match(/^(\d+)\.\s*(.*)$/) ?? [];
          return { number: Number(number), text: plain(body ?? text), level };
        }),
      });
    } else if (/evaluar|califica/i.test(part.title)) evaluation = part;
    else guide.push(part);
  }
  const thinkLine = guide
    .flatMap(({ paragraphs }) => paragraphs)
    .find((t) => /para pensar/i.test(t));
  const think = thinkLine ? (secondsIn(thinkLine.match(/(\S+)\s+segundos/)?.[0] ?? "")[0] ?? 5) : 5;
  const criteria = listOf(evaluation).map((item) => {
    const [name, ...rest] = item.split(":");
    return { name: name.trim(), question: rest.join(":").trim() };
  });
  return { guide, levels, think: Math.min(think, 30), criteria };
}

/* ---------------------------- Anexo B · Gimnasio ----------------------------- */

export type GymMaterial =
  | "palabra"
  | "palabras"
  | "par"
  | "pregunta"
  | "tema"
  | "letra"
  | "giro"
  | "frase"
  | "lista"
  | "ninguno";
export type GymGame = {
  title: string;
  instruction: string[];
  material: GymMaterial;
  seconds: number[];
  /** Names of the timer parts ("Partes: Frase | Historia | Dato…"). */
  parts?: string[];
  /** The bank a "lista" game draws from ("Material: lista Juicios"). */
  list?: string;
  extra?: string;
};
export type GymBanks = {
  words: { level: string; items: string[] }[];
  stories: string[];
  questions: string[];
  pairs: [string, string][];
  topics: string[];
  phrases: string[];
  categories: string[];
  /** Every "Banco · Nombre" list, by lower-case name. */
  lists: Record<string, string[]>;
};

const materials: GymMaterial[] = [
  "palabra",
  "palabras",
  "par",
  "pregunta",
  "tema",
  "letra",
  "giro",
  "frase",
  "lista",
  "ninguno",
];

export function gym(parts: AnnexSection[]) {
  const games: GymGame[] = parts
    .filter(({ title }) => /^Juego\s*·/i.test(title))
    .map((part) => {
      const [kind, ...rest] = (field(part, "Material") ?? "ninguno").split(/\s+/);
      const parts = field(part, "Partes")
        ?.split("|")
        .map((item) => item.trim())
        .filter(Boolean);
      return {
        title: part.title.replace(/^Juego\s*·\s*/i, ""),
        instruction: part.paragraphs.filter((text) => !isField(text)),
        material: (materials.includes(kind.toLowerCase() as GymMaterial)
          ? kind.toLowerCase()
          : "ninguno") as GymMaterial,
        list: rest.join(" ").trim().toLowerCase() || undefined,
        seconds: secondsIn(field(part, "Tiempo") ?? "").slice(0, 6),
        parts,
        extra: field(part, "Reto extra"),
      };
    });
  const wordsPart = find(parts, /^Banco\s*·\s*Palabras/i);
  const words = (wordsPart?.paragraphs ?? []).flatMap((text) => {
    const [level, list] = plain(text).split(/:\s*/, 2);
    return list
      ? [
          {
            level: level.trim(),
            items: list
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
          },
        ]
      : [];
  });
  const pairs = listOf(find(parts, /^Banco\s*·\s*Pares/i)).flatMap((item) => {
    const [left, right] = item.split(/\s+[/·]\s+/);
    return left && right ? [[left.trim(), right.trim()] as [string, string]] : [];
  });
  const categories =
    listOf(find(parts, /^Banco\s*·\s*Categor/i)).length > 0
      ? listOf(find(parts, /^Banco\s*·\s*Categor/i))
      : ["Nombre", "Ciudad o país", "Animal", "Fruta o flor", "Objeto", "Valor"];
  const banks: GymBanks = {
    words,
    stories: listOf(find(parts, /^Banco\s*·\s*Historias/i)),
    questions: listOf(find(parts, /^Banco\s*·\s*Preguntas/i)),
    pairs,
    topics: listOf(find(parts, /^Banco\s*·\s*Temas/i)),
    phrases: listOf(find(parts, /^Banco\s*·\s*Frases/i)),
    categories,
    lists: Object.fromEntries(
      parts
        .filter(({ title }) => /^Banco\s*·/i.test(title))
        .map((part) => [
          part.title
            .replace(/^Banco\s*·\s*/i, "")
            .trim()
            .toLowerCase(),
          listOf(part),
        ]),
    ),
  };
  const guide = parts.filter(({ title }) => !/^(Juego|Banco)\s*·/i.test(title));
  return { guide, games, banks };
}

export type Rng = () => number;
export const pick = <T>(items: T[], rng: Rng): T | undefined =>
  items.length ? items[Math.floor(rng() * items.length) % items.length] : undefined;
export function sample<T>(items: T[], count: number, rng: Rng): T[] {
  const pool = [...items];
  const chosen: T[] = [];
  while (pool.length && chosen.length < count)
    chosen.push(pool.splice(Math.floor(rng() * pool.length) % pool.length, 1)[0]);
  return chosen;
}

export type GymChallenge = {
  /** What the student works with: words, a question, a topic… */
  chips: string[];
  /** The mission in one sentence. */
  mission?: string;
  /** Words that appear while the timer runs (Cambio de rumbo). */
  twists?: string[];
  /** A hidden answer the student reveals after trying ("frase → respuesta" in a bank). */
  answer?: string;
};

const letters = "ABCDEFGHIJLMNOPRSTUV".split("");

export function drawChallenge(
  game: GymGame,
  banks: GymBanks,
  level: number,
  rng: Rng,
  count = 3,
): GymChallenge {
  const tier = banks.words[Math.min(level, banks.words.length - 1)]?.items ?? [];
  const allWords = banks.words.flatMap(({ items }) => items);
  const words = tier.length ? tier : allWords;
  switch (game.material) {
    case "palabra":
      return { chips: sample(words, 1, rng) };
    case "palabras": {
      const story = pick(banks.stories, rng);
      return {
        chips: sample(words, count, rng),
        mission: story ?? "Cuenta una historia con inicio, conflicto y cierre.",
      };
    }
    case "par": {
      const pair = pick(banks.pairs, rng);
      if (pair) return { chips: pair };
      return { chips: sample(allWords, 2, rng) };
    }
    case "pregunta":
      return { chips: [pick(banks.questions, rng) ?? pick(banks.topics, rng) ?? ""] };
    case "tema":
      return { chips: [pick(banks.topics, rng) ?? pick(words, rng) ?? ""] };
    case "letra":
      return {
        chips: [pick(letters, rng) ?? "M"],
        mission: `Di en voz alta, con esa letra: ${banks.categories.join(", ").toLowerCase()}. Después arma una frase con tres de tus respuestas.`,
      };
    case "giro": {
      const topic = pick(banks.topics, rng) ?? pick(words, rng) ?? "";
      return {
        chips: [topic],
        twists: sample(
          words.filter((word) => word !== topic),
          8,
          rng,
        ),
      };
    }
    case "lista": {
      const item = pick(banks.lists[game.list ?? ""] ?? [], rng) ?? "";
      const [shown, answer] = item.split(/\s+→\s+/);
      return answer ? { chips: [shown.trim()], answer: answer.trim() } : { chips: [item] };
    }
    case "frase":
      return { chips: [pick(banks.phrases, rng) ?? ""] };
    default:
      return { chips: [] };
  }
}

/* --------------------------- Anexo C · Bitácora ------------------------------ */

export type RoutineStep = { title: string; minutes: number; text: string; material?: string };

export function trainingLog(parts: AnnexSection[]) {
  const routinePart = find(parts, /^Rutina guiada/i);
  const routine: RoutineStep[] = (routinePart?.paragraphs ?? [])
    .filter((text) => /^\d+\.\s/.test(text))
    .map((text) => {
      const body = text.replace(/^\d+\.\s*/, "");
      const head = body.match(/^\*\*(.+?)\*\*\s*/);
      const title = plain(head?.[1] ?? body.split(".")[0]);
      const minutes = Number(title.match(/\((\d+)\s*min/)?.[1] ?? 3);
      const rest = head ? body.slice(head[0].length) : body;
      const material = rest.match(/\[(trabalenguas|lectura|pregunta|recurso|respiración)\]/i)?.[1];
      return {
        title: title.replace(/\.$/, "").replace(/\s*\(.*\)\s*$/, ""),
        minutes,
        text: plain(rest.replace(/\s*\[[^\]]+\]\s*/, " ").trim()),
        material: material?.toLowerCase(),
      };
    });
  const banks = {
    tongueTwisters: listOf(find(parts, /^Banco\s*·\s*Trabalenguas/i)),
    readings: listOf(find(parts, /^Banco\s*·\s*Lecturas/i)),
    resources: listOf(find(parts, /^Banco\s*·\s*Retos/i)),
    activities: listOf(find(parts, /^Banco\s*·\s*Qué practiqué/i)),
  };
  const commitment = find(parts, /compromiso/i);
  const guide = parts.filter(
    (part) => part !== routinePart && part !== commitment && !/^Banco\s*·/i.test(part.title),
  );
  return { guide, routine, banks, commitment };
}

/* -------------------------- Anexo D · Datos y fuentes ------------------------- */

export function factsGuide(parts: AnnexSection[]) {
  const checklist = listOf(find(parts, /^Cómo comprobar/i));
  const examples = parts.filter(({ title }) => /^Ejemplo/i.test(title));
  return {
    guide: parts.filter((part) => !examples.includes(part)),
    checklist,
    examples,
  };
}

/* ------------------------------ Anexo E · Frases ------------------------------ */

export type StarterPhrase = { text: string; author: string; type: string };

export function phraseBank(parts: AnnexSection[]) {
  const types = listOf(find(parts, /^Tipos de frase/i)).map((item) => {
    const [name, ...rest] = item.split(":");
    return { name: name.trim(), description: rest.join(":").trim() };
  });
  const starters: StarterPhrase[] = listOf(find(parts, /^Para empezar tu colección/i)).flatMap(
    (item) => {
      const match = item.match(/^(.+?)\s+—\s+(.+?)(?:\s*\|\s*(.+))?$/);
      return match
        ? [{ text: match[1].trim(), author: match[2].trim(), type: (match[3] ?? "").trim() }]
        : [];
    },
  );
  const templates = listOf(find(parts, /^Fórmulas/i));
  const special = [/^Tipos de frase/i, /^Para empezar tu colección/i, /^Fórmulas/i];
  return {
    guide: parts.filter(({ title }) => !special.some((pattern) => pattern.test(title))),
    types,
    starters,
    templates,
  };
}

/* ------------------------------ Saved entries -------------------------------- */

/** Entries a tool saves for the student, one answer row each (unit:prefix-id → JSON). */
export function savedEntries<T>(
  answers: Record<string, string>,
  unitId: string,
  prefix: string,
): (T & { id: string })[] {
  const start = `${unitId}:${prefix}-`;
  return Object.entries(answers)
    .filter(([key, value]) => key.startsWith(start) && value.trim())
    .flatMap(([key, value]) => {
      try {
        const parsed: unknown = JSON.parse(value);
        return parsed && typeof parsed === "object"
          ? [{ ...(parsed as T), id: key.slice(start.length) }]
          : [];
      } catch {
        return [];
      }
    })
    .sort((left, right) => (left.id < right.id ? 1 : -1));
}

export const newEntryId = () =>
  `${Date.now().toString(36)}${Math.floor(Math.random() * 1296)
    .toString(36)
    .padStart(2, "0")}`;

/* --------------------------- Anexo F · Historias ----------------------------- */

export function storyBank(parts: AnnexSection[]) {
  const structure = listOf(find(parts, /^Estructura de una historia/i)).map((item) => {
    const [name, ...rest] = item.split(":");
    return { name: name.trim(), description: rest.join(":").trim() };
  });
  const prompts = listOf(find(parts, /^Dónde encontrar/i));
  const special = [/^Estructura de una historia/i, /^Dónde encontrar/i];
  return {
    guide: parts.filter(({ title }) => !special.some((pattern) => pattern.test(title))),
    structure,
    prompts,
  };
}

/* ------------------------- Anexo G · Planificador ---------------------------- */

export function speechPlanner(parts: AnnexSection[]) {
  const audience = listOf(find(parts, /^Mapa de audiencia/i));
  const checklist = parts
    .filter(({ title }) => /^Lista del día/i.test(title))
    .map((part) => ({
      title: part.title.replace(/^Lista del día\s*·\s*/i, ""),
      items: listOf(part),
    }));
  const guide = parts.filter(
    ({ title }) => !/^Mapa de audiencia/i.test(title) && !/^Lista del día/i.test(title),
  );
  return { guide, audience, checklist };
}

/** Minutes per section of a plan against the time available, with a 10 % margin. */
export function planTiming(sections: number[], available: number) {
  const used = sections.reduce((sum, value) => sum + (Number.isFinite(value) ? value : 0), 0);
  const target = Math.round(available * 0.9 * 10) / 10;
  return {
    used: Math.round(used * 100) / 100,
    target,
    over: used > target,
    left: Math.round((target - used) * 100) / 100,
  };
}

/* ---------------------------- Anexo I · Teleprompter ---------------------------- */

export type PromptToken = { kind: "word" | "pause" | "long"; text: string; emphasis?: boolean };
export type PromptScript = {
  title: string;
  level: number;
  paragraphs: PromptToken[][];
  words: number;
};
export type PromptLevel = {
  number: number;
  name: string;
  description: string;
  wpm: number;
  scripts: PromptScript[];
};

/** Seconds a script mark adds while reading: a short and a long pause. */
export const PAUSE_SECONDS = { pause: 0.45, long: 1 };

/** "Texto con / pausas, // pausas largas y **énfasis**" → tokens for the prompter. */
export function promptTokens(text: string): PromptToken[] {
  const tokens: PromptToken[] = [];
  let emphasis = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    if (raw === "//") tokens.push({ kind: "long", text: "//" });
    else if (raw === "/") tokens.push({ kind: "pause", text: "/" });
    else {
      const opens = raw.startsWith("**");
      const closes = raw.replace(/[.,;:!?¡¿»)]+$/, "").endsWith("**");
      if (opens) emphasis = true;
      tokens.push({
        kind: "word",
        text: raw.replace(/\*\*/g, ""),
        emphasis: emphasis || undefined,
      });
      if (closes) emphasis = false;
    }
  }
  return tokens;
}

/** Time a token takes at a given speed (words per minute). */
export const tokenSeconds = (token: PromptToken, wpm: number) =>
  token.kind === "word" ? 60 / wpm : PAUSE_SECONDS[token.kind];

export function scriptSeconds(script: PromptScript, wpm: number) {
  return script.paragraphs.flat().reduce((total, token) => total + tokenSeconds(token, wpm), 0);
}

export function teleprompter(parts: AnnexSection[]) {
  const levels: PromptLevel[] = [];
  const guide: AnnexSection[] = [];
  for (const part of parts) {
    const level = part.title.match(/^Nivel (\d+) · (.+)$/);
    if (level) {
      const speed = field(part, "Velocidad sugerida")?.match(/\d+/);
      levels.push({
        number: Number(level[1]),
        name: level[2].trim(),
        description: plain(
          part.paragraphs.find((text) => !/^velocidad sugerida:/i.test(plain(text))) ?? "",
        ),
        wpm: speed ? Number(speed[0]) : 120,
        scripts: [],
      });
    } else if (/^Texto · /.test(part.title) && levels.length) {
      const current = levels[levels.length - 1];
      const paragraphs = part.paragraphs.map(promptTokens).filter((tokens) => tokens.length);
      current.scripts.push({
        title: part.title.replace(/^Texto · /, "").trim(),
        level: current.number,
        paragraphs,
        words: paragraphs.flat().filter(({ kind }) => kind === "word").length,
      });
    } else guide.push(part);
  }
  return { guide, levels };
}

/* ------------------------- Anexo J · Dicción y trabalenguas ------------------------- */

export type WarmupStep = { name: string; seconds: number; text: string };
export type TwisterLevel = { level: number; text: string };
export type DictionSound = {
  name: string;
  forWhom: string;
  how: string;
  mistake: string;
  twisters: TwisterLevel[];
  pairs: [string, string][];
  pairsTip: string;
};

/** "si se te traban…" (after its label) → "Si se te traban…". */
const sentence = (text?: string) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

export function diction(parts: AnnexSection[]) {
  const warmupPart = find(parts, /^Calentamiento/i);
  const warmup: WarmupStep[] = (warmupPart?.paragraphs ?? []).filter(isBullet).flatMap((item) => {
    const match = plain(bullet(item)).match(/^(.+?)\s*\((\d+)\s*s\):\s*(.+)$/);
    return match
      ? [{ name: match[1].trim(), seconds: Number(match[2]), text: match[3].trim() }]
      : [];
  });
  const sounds: DictionSound[] = parts
    .filter(({ title }) => /^Sonido · /.test(title))
    .map((part) => ({
      name: part.title.replace(/^Sonido · /, "").trim(),
      forWhom: sentence(field(part, "Para quién")),
      how: sentence(field(part, "Cómo se articula")),
      mistake: sentence(field(part, "Error frecuente")),
      twisters: part.paragraphs.filter(isBullet).flatMap((item) => {
        const match = plain(bullet(item)).match(/^Nivel (\d+):\s*(.+)$/);
        return match ? [{ level: Number(match[1]), text: match[2].trim() }] : [];
      }),
      pairs: (field(part, "Pares") ?? "")
        .split("·")
        .map((pair) => pair.split("/").map((word) => word.trim()))
        .filter((pair): pair is [string, string] => pair.length === 2 && !!pair[0] && !!pair[1]),
      pairsTip: sentence(field(part, "Con los pares")),
    }))
    .filter(({ twisters }) => twisters.length > 0);
  const guide = parts.filter((part) => part !== warmupPart && !/^Sonido · /.test(part.title));
  return { warmup, sounds, guide };
}

/** Approximate Spanish syllables in a word (vowel nuclei, splitting hiatus). */
export function syllables(word: string): number {
  const clean = word
    .toLowerCase()
    .replace(/[^a-záéíóúüñy]/g, "")
    .replace(/(q|g)u([eiéí])/g, "$1$2")
    .replace(/y(?=[aeiouáéíóú])/g, "j");
  const groups = clean.match(/[aeiouáéíóúü]+y?|y$/g) ?? [];
  let count = 0;
  for (const group of groups) {
    count += 1;
    for (let index = 1; index < group.length; index += 1) {
      const a = group[index - 1];
      const b = group[index];
      const strong = (letter: string) => "aeoáéó".includes(letter);
      const stressedWeak = (letter: string) => "íú".includes(letter);
      if ((strong(a) && strong(b)) || stressedWeak(a) || stressedWeak(b)) count += 1;
    }
  }
  return Math.max(1, count);
}

export const ROUNDS = [
  { name: "Lenta", rate: 2.5 },
  { name: "Normal", rate: 4.5 },
  { name: "Rápida", rate: 6 },
];

/** Seconds each word of a tongue twister lasts at a rate in syllables per second. */
export function twisterTiming(text: string, rate: number) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const pause = /[.;:?!»]$/.test(word) ? 0.5 : /,$/.test(word) ? 0.3 : 0;
      return { word, seconds: syllables(word) / rate + pause };
    });
}

/* ----------------------------- Anexo K · Voz con presencia ----------------------------- */

export type VoiceExercise = {
  id: string;
  name: string;
  goal: string;
  minutes: number;
  steps: string[];
  example: string;
  mistakes: string[];
  method: string;
  check: string;
  goTo?: string;
  demo?: string;
};
export type VoiceTopic = { name: string; paragraphs: string[] };
export type VoiceRoutineStep = { name: string; minutes: number; text: string };

const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function voiceGuide(parts: AnnexSection[]) {
  const topics = (prefix: RegExp): VoiceTopic[] =>
    parts
      .filter(({ title }) => prefix.test(title))
      .map((part) => ({
        name: part.title.replace(prefix, "").trim(),
        paragraphs: part.paragraphs,
      }));
  const exercises: VoiceExercise[] = parts
    .filter(({ title }) => /^Ejercicio · /.test(title))
    .map((part) => {
      const name = part.title.replace(/^Ejercicio · /, "").trim();
      const demo = field(part, "Demostración");
      return {
        id: slug(name),
        name,
        goal: sentence(field(part, "Objetivo")),
        minutes: Number(field(part, "Duración")?.match(/\d+/)?.[0] ?? 2),
        steps: part.paragraphs
          .filter((text) => /^\d+\.\s/.test(text))
          .map((text) => text.replace(/^\d+\.\s*/, "")),
        example: field(part, "Ejemplo") ?? "",
        mistakes: part.paragraphs.filter(isBullet).map((item) => bullet(item)),
        method: field(part, "Método Fernando Zea") ?? "",
        check: sentence(field(part, "Lo haces bien si")),
        goTo: field(part, "Ir a")?.trim() || undefined,
        demo: demo && /^https?:\/\//.test(demo.trim()) ? demo.trim() : undefined,
      };
    })
    .filter(({ steps }) => steps.length > 0);
  const routinePart = find(parts, /^Rutina · /);
  const routine: VoiceRoutineStep[] = (routinePart?.paragraphs ?? [])
    .filter(isBullet)
    .flatMap((item) => {
      const match = plain(bullet(item)).match(/^(.+?)\s*\((\d+)\s*min\):\s*(.+)$/);
      return match
        ? [{ name: match[1].trim(), minutes: Number(match[2]), text: sentence(match[3].trim()) }]
        : [];
    });
  const challengePart = find(parts, /^Reto de \d+ días/i);
  const evaluation = find(parts, /^Autoevaluación/i);
  const known =
    /^(Concepto|Ejercicio|Situación|En tu día|Rutina) · |^Reto de|^Autoevaluación|^Antes de empezar/;
  return {
    intro: parts.find(({ title }) => !title)?.paragraphs ?? [],
    safety: (find(parts, /^Antes de empezar/i)?.paragraphs ?? []).filter(isBullet).map(bullet),
    concepts: topics(/^Concepto · /),
    exercises,
    situations: topics(/^Situación · /),
    daily: topics(/^En tu día · /),
    routine,
    routineTitle: routinePart?.title.replace(/^Rutina · /, "").trim() ?? "",
    challenge: {
      days: Number(challengePart?.title.match(/\d+/)?.[0] ?? 21),
      paragraphs: challengePart?.paragraphs ?? [],
    },
    aspects: (evaluation?.paragraphs ?? []).filter(isBullet).map((item) => plain(bullet(item))),
    evaluationTip: (evaluation?.paragraphs ?? []).filter((text) => !isBullet(text)),
    guide: parts.filter(({ title }) => title && !known.test(title)),
  };
}

/** The average of a set of 1–10 scores, to one decimal. */
export function scoreAverage(scores: Record<string, number>) {
  const values = Object.values(scores).filter((value) => Number.isFinite(value));
  return values.length
    ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10
    : 0;
}
