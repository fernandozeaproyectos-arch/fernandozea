import { annexToolKind, savedEntries } from "./annex-tools";
import type { CourseUnit } from "./types";

/** The training spaces sit above every course: they belong to the student, not to one class. */
export type SpaceId = "videoteca" | "retorica" | "simulador" | "voz" | "repertorio";
export type VoiceTab = "voz" | "diccion" | "teleprompter";
export type RepertoireTab = "datos" | "frases" | "historias" | "retorica";

/** Annexes that now live in a space; the course index opens the space instead of the slide. */
export const spaceAnnexes: Record<
  string,
  { space: "voz"; tab: VoiceTab } | { space: "repertorio"; tab: RepertoireTab }
> = {
  "anexo-k": { space: "voz", tab: "voz" },
  "anexo-j": { space: "voz", tab: "diccion" },
  "anexo-i": { space: "voz", tab: "teleprompter" },
  "anexo-d": { space: "repertorio", tab: "datos" },
  "anexo-e": { space: "repertorio", tab: "frases" },
  "anexo-f": { space: "repertorio", tab: "historias" },
};

export const voiceUnits: Record<VoiceTab, string> = {
  voz: "anexo-k",
  diccion: "anexo-j",
  teleprompter: "anexo-i",
};
export const bankUnits: Record<
  Exclude<RepertoireTab, "retorica">,
  { unit: string; prefix: string }
> = {
  datos: { unit: "anexo-d", prefix: "d" },
  frases: { unit: "anexo-e", prefix: "f" },
  // The stories bank is Anexo F; its entries are saved with the «h» prefix.
  historias: { unit: "anexo-f", prefix: "h" },
};

export const spaceUnitsReady = (units: CourseUnit[], ids: string[]) =>
  ids.every((id) => !!annexToolKind(units.find((unit) => unit.id === id)));
export const voiceReady = (units: CourseUnit[]) =>
  spaceUnitsReady(units, Object.values(voiceUnits));
export const repertoireReady = (units: CourseUnit[]) =>
  spaceUnitsReady(
    units,
    Object.values(bankUnits).map(({ unit }) => unit),
  );

export type Entry = {
  id: string;
  tab: RepertoireTab;
  title: string;
  detail: string;
  text: string;
};

/** Every saved fact, phrase and story, flattened so the student can search and draw from them. */
export function repertoireEntries(answers: Record<string, string>): Entry[] {
  const facts = savedEntries<{
    fact?: string;
    source?: string;
    year?: string;
    spoken?: string;
    topic?: string;
  }>(answers, "anexo-d", "d").map((item) => ({
    id: `d-${item.id}`,
    tab: "datos" as const,
    title: item.spoken?.trim() || item.fact?.trim() || "Dato",
    detail: [item.source, item.year].filter(Boolean).join(", "),
    text: [item.fact, item.spoken, item.source, item.topic].filter(Boolean).join(" "),
  }));
  const phrases = savedEntries<{ text?: string; author?: string; moment?: string; topic?: string }>(
    answers,
    "anexo-e",
    "f",
  ).map((item) => ({
    id: `f-${item.id}`,
    tab: "frases" as const,
    title: item.text?.trim() || "Frase",
    detail: [item.author, item.moment].filter(Boolean).join(" · "),
    text: [item.text, item.author, item.topic, item.moment].filter(Boolean).join(" "),
  }));
  const stories = savedEntries<{
    title?: string;
    lesson?: string;
    topics?: string;
    length?: string;
  }>(answers, "anexo-f", "h").map((item) => ({
    id: `h-${item.id}`,
    tab: "historias" as const,
    title: item.title?.trim() || "Historia",
    detail: [item.lesson, item.length].filter(Boolean).join(" · "),
    text: [item.title, item.lesson, item.topics].filter(Boolean).join(" "),
  }));
  return [...facts, ...phrases, ...stories].filter(({ title }) => title.trim());
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export function searchEntries(entries: Entry[], query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return entries.filter((entry) => {
    const haystack = normalize(`${entry.title} ${entry.detail} ${entry.text}`);
    return words.every((word) => haystack.includes(word));
  });
}

/** One suggestion per day of the week, so the hub always proposes a concrete next step. */
export const dailyPlan: { space: SpaceId; tab?: string; text: string }[] = [
  {
    space: "repertorio",
    tab: "historias",
    text: "Escribe una historia nueva y cuéntala en un minuto.",
  },
  { space: "voz", tab: "voz", text: "Haz la rutina de voz de 10 minutos antes de empezar tu día." },
  {
    space: "retorica",
    text: "Entrena un recurso retórico en el Laboratorio: identifícalo y úsalo.",
  },
  {
    space: "voz",
    tab: "diccion",
    text: "Calienta y domina un trabalenguas nuevo en sus tres vueltas.",
  },
  {
    space: "videoteca",
    text: "Mira un video de la Videoteca y anota una técnica que vas a imitar.",
  },
  {
    space: "voz",
    tab: "teleprompter",
    text: "Lee un texto en el teleprompter sin que se note que lees.",
  },
  {
    space: "repertorio",
    tab: "frases",
    text: "Guarda dos frases para tus aperturas y dilas en voz alta.",
  },
];
export const todayPlan = (date = new Date()) => dailyPlan[date.getDay()];
