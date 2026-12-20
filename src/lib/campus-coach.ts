import { z } from "zod";

// Shared by the browser and the server: request, report and the metrics computed from a transcript.

export const coachRequestSchema = z.object({
  consent: z.literal(true),
  lesson: z.number().int().min(1).max(12).nullable(),
  prompt: z.string().trim().max(500).nullable(),
  durationSeconds: z.number().min(5).max(181),
  speakingSeconds: z.number().min(0).max(181),
  pauses: z.number().int().min(0).max(1000),
  longPauses: z.number().int().min(0).max(1000),
  longestPause: z.number().min(0).max(181),
  // 16 kHz mono 16-bit WAV: three minutes is about 7.7 MB in base64.
  wavBase64: z
    .string()
    .min(1000)
    .max(8_000_000)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/),
});
export type CoachRequest = z.infer<typeof coachRequestSchema>;

const scored = z.object({ score: z.number().int().min(1).max(5), comment: z.string().max(400) });

/** What the model must return; the server computes every number from it deterministically. */
export const coachModelSchema = z.object({
  speech_detected: z.boolean(),
  transcript: z.string().max(20000),
  fillers: z
    .array(
      z.object({ word: z.string().trim().min(1).max(40), count: z.number().int().min(1).max(500) }),
    )
    .max(20),
  central_message: z.object({
    summary: z.string().max(400),
    clarity: z.number().int().min(1).max(5),
    comment: z.string().max(400),
  }),
  structure: z.object({ opening: scored, development: scored, closing: scored }),
  strengths: z.array(z.string().trim().min(1).max(400)).min(1).max(3),
  improvements: z.array(z.string().trim().min(1).max(400)).min(1).max(2),
});
export type CoachModelResult = z.infer<typeof coachModelSchema>;

export const coachReportSchema = z.object({
  version: z.literal(1),
  durationSeconds: z.number(),
  speakingSeconds: z.number(),
  words: z.number().int(),
  wordsPerMinute: z.number().int(),
  pace: z.enum(["lento", "adecuado", "rápido"]),
  pauses: z.number().int(),
  longPauses: z.number().int(),
  longestPause: z.number(),
  fillers: z.array(z.object({ word: z.string(), count: z.number().int() })),
  fillerTotal: z.number().int(),
  fillersPerMinute: z.number(),
  centralMessage: z.object({ summary: z.string(), clarity: z.number().int(), comment: z.string() }),
  structure: z.object({ opening: scored, development: scored, closing: scored }),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
});
export type CoachReport = z.infer<typeof coachReportSchema>;

export type CoachStatus = { used: number; monthly_limit: number; resets_at: string };
export type CoachHistoryItem = {
  id: string;
  lesson: number | null;
  prompt: string | null;
  completed_at: string;
  report: CoachReport;
};

/** Conversational Spanish usually sits around 130–160 words per minute; public speaking a bit lower. */
export function paceLabel(wordsPerMinute: number): CoachReport["pace"] {
  if (wordsPerMinute < 110) return "lento";
  if (wordsPerMinute > 170) return "rápido";
  return "adecuado";
}

export function countWords(transcript: string) {
  return transcript.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

const round = (value: number, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits;

export function buildCoachReport(
  input: Pick<
    CoachRequest,
    "durationSeconds" | "speakingSeconds" | "pauses" | "longPauses" | "longestPause"
  >,
  model: CoachModelResult,
): CoachReport {
  const words = countWords(model.transcript);
  const minutes = Math.max(input.durationSeconds, 1) / 60;
  const wordsPerMinute = Math.round(words / minutes);
  const merged = new Map<string, number>();
  for (const { word, count } of model.fillers) {
    const key = word
      .toLocaleLowerCase("es-MX")
      .replace(/[¿?¡!.,;:"«»]/g, "")
      .trim();
    if (key) merged.set(key, (merged.get(key) ?? 0) + count);
  }
  const fillers = [...merged]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count);
  const fillerTotal = fillers.reduce((sum, { count }) => sum + count, 0);
  return {
    version: 1,
    durationSeconds: round(input.durationSeconds),
    speakingSeconds: round(Math.min(input.speakingSeconds, input.durationSeconds)),
    words,
    wordsPerMinute,
    pace: paceLabel(wordsPerMinute),
    pauses: input.pauses,
    longPauses: input.longPauses,
    longestPause: round(input.longestPause),
    fillers,
    fillerTotal,
    fillersPerMinute: round(fillerTotal / minutes),
    centralMessage: model.central_message,
    structure: model.structure,
    strengths: model.strengths.slice(0, 3),
    improvements: model.improvements.slice(0, 2),
  };
}

export const coachModalities = {
  autodidacta: "Autodidacta",
  mentoria: "Mentoría en vivo",
} as const;
export type CoachModality = keyof typeof coachModalities;
