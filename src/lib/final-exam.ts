import { z } from "zod";
import { countWords, paceLabel, type CoachHistoryItem } from "./campus-coach";
import { rubric } from "./campus-practice";

// Shared by the browser and the server: the final exam of class 12 and its dictamen.

export const examMinSeconds = 240;
export const examMaxSeconds = 480;
/** 8 kHz mono keeps eight minutes of speech near 10 MB in base64 and is enough to transcribe it. */
export const examSampleRate = 8000;

export const examDraftRequestSchema = z.object({
  action: z.literal("draft"),
  consent: z.literal(true),
  attempt: z.string().uuid(),
  durationSeconds: z
    .number()
    .min(60)
    .max(examMaxSeconds + 5),
  speakingSeconds: z
    .number()
    .min(0)
    .max(examMaxSeconds + 5),
  pauses: z.number().int().min(0).max(5000),
  longPauses: z.number().int().min(0).max(5000),
  longestPause: z
    .number()
    .min(0)
    .max(examMaxSeconds + 5),
  wavBase64: z
    .string()
    .min(1000)
    .max(11_000_000)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/),
});
export type ExamDraftRequest = z.infer<typeof examDraftRequestSchema>;

const scored = z.object({ score: z.number().int().min(1).max(5), comment: z.string().max(500) });
const moment = z.object({
  time: z.string().regex(/^\d{1,2}:\d{2}$/),
  kind: z.enum(["acierto", "mejora"]),
  note: z.string().trim().min(1).max(400),
});

/** What the model must return; every number shown to people is computed on the server. */
export const examModelSchema = z.object({
  speech_detected: z.boolean(),
  transcript: z.string().max(60000),
  fillers: z
    .array(
      z.object({
        word: z.string().trim().min(1).max(40),
        count: z.number().int().min(1).max(2000),
      }),
    )
    .max(20),
  criteria: z
    .array(
      z.object({
        score: z.number().int().min(1).max(5),
        evidence: z.string().trim().min(1).max(500),
        comment: z.string().trim().min(1).max(500),
      }),
    )
    .length(rubric.length),
  moments: z.array(moment).min(2).max(8),
  central_message: z.object({ summary: z.string().max(400), comment: z.string().max(500) }),
  structure: z.object({ opening: scored, development: scored, closing: scored }),
  strengths: z.array(z.string().trim().min(1).max(400)).min(2).max(3),
  improvements: z.array(z.string().trim().min(1).max(400)).min(2).max(3),
  summary: z.string().trim().min(1).max(2500),
});
export type ExamModelResult = z.infer<typeof examModelSchema>;

const metrics = z.object({
  wordsPerMinute: z.number().int(),
  fillersPerMinute: z.number(),
  longPauses: z.number().int(),
});

export const dictamenSchema = z.object({
  version: z.literal(1),
  course: z.string().max(200),
  prompt: z.string().max(600),
  durationSeconds: z.number(),
  words: z.number().int(),
  wordsPerMinute: z.number().int(),
  pace: z.enum(["lento", "adecuado", "rápido"]),
  pauses: z.number().int(),
  longPauses: z.number().int(),
  longestPause: z.number(),
  fillers: z.array(z.object({ word: z.string(), count: z.number().int() })),
  fillerTotal: z.number().int(),
  fillersPerMinute: z.number(),
  criteria: z
    .array(
      z.object({
        criterion: z.string(),
        score: z.number().int().min(1).max(5),
        evidence: z.string(),
        comment: z.string(),
      }),
    )
    .length(rubric.length),
  average: z.number(),
  meetsDiploma: z.boolean(),
  moments: z.array(moment).max(8),
  centralMessage: z.object({ summary: z.string(), comment: z.string() }),
  structure: z.object({ opening: scored, development: scored, closing: scored }),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  summary: z.string().max(3000),
  /** The student's first Coach analysis (class 1 when there is one), to show the change. */
  baseline: metrics.extend({ lesson: z.number().int().nullable(), date: z.string() }).nullable(),
  /** Who wrote it: the Coach's draft or the instructor's own dictamen. */
  source: z.enum(["coach", "instructor"]),
});
export type Dictamen = z.infer<typeof dictamenSchema>;

/** The diploma asks for an average of at least 3.5 with no criterion below 3. */
export function meetsDiploma(scores: number[]) {
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  return {
    average: Math.round(average * 10) / 10,
    meets: average >= 3.5 && Math.min(...scores) >= 3,
  };
}

const round = (value: number, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits;

/** The first analysis the student made, preferring class 1, as the point of comparison. */
export function baselineFrom(history: CoachHistoryItem[]): Dictamen["baseline"] {
  const ordered = [...history].sort((a, b) => a.completed_at.localeCompare(b.completed_at));
  const first = ordered.find(({ lesson }) => lesson === 1) ?? ordered[0];
  if (!first) return null;
  return {
    lesson: first.lesson,
    date: first.completed_at,
    wordsPerMinute: first.report.wordsPerMinute,
    fillersPerMinute: first.report.fillersPerMinute,
    longPauses: first.report.longPauses,
  };
}

export function buildDictamen(
  input: Pick<
    ExamDraftRequest,
    "durationSeconds" | "speakingSeconds" | "pauses" | "longPauses" | "longestPause"
  >,
  model: ExamModelResult,
  context: { course: string; prompt: string; baseline: Dictamen["baseline"] },
): Dictamen {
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
  const criteria = model.criteria.map((item, index) => ({ criterion: rubric[index], ...item }));
  const { average, meets } = meetsDiploma(criteria.map(({ score }) => score));
  return {
    version: 1,
    course: context.course,
    prompt: context.prompt,
    durationSeconds: round(input.durationSeconds),
    words,
    wordsPerMinute,
    pace: paceLabel(wordsPerMinute),
    pauses: input.pauses,
    longPauses: input.longPauses,
    longestPause: round(input.longestPause),
    fillers,
    fillerTotal,
    fillersPerMinute: round(fillerTotal / minutes),
    criteria,
    average,
    meetsDiploma: meets,
    moments: [...model.moments].sort((a, b) => seconds(a.time) - seconds(b.time)),
    centralMessage: model.central_message,
    structure: model.structure,
    strengths: model.strengths,
    improvements: model.improvements,
    summary: model.summary,
    baseline: context.baseline,
    source: "coach",
  };
}

export function seconds(time: string) {
  const [minutes, rest] = time.split(":").map(Number);
  return minutes * 60 + rest;
}

/** What the instructor approves: the reviewed scores and words replace the Coach's. */
export const examApproveSchema = z.object({
  action: z.literal("approve"),
  attempt: z.string().uuid(),
  scores: z.array(z.number().int().min(1).max(5)).length(rubric.length),
  feedback: z.string().trim().min(1).max(3000),
  dictamen: dictamenSchema.nullable(),
});
export type ExamApprove = z.infer<typeof examApproveSchema>;

export function approvedDictamen(input: ExamApprove, base: Partial<Dictamen>): Dictamen {
  const draft = input.dictamen;
  const { average, meets } = meetsDiploma(input.scores);
  const criteria = rubric.map((criterion, index) => ({
    criterion,
    score: input.scores[index],
    evidence: draft?.criteria[index]?.evidence ?? "",
    comment: draft?.criteria[index]?.comment ?? "",
  }));
  return {
    version: 1,
    course: draft?.course ?? base.course ?? "",
    prompt: draft?.prompt ?? base.prompt ?? "",
    durationSeconds: draft?.durationSeconds ?? base.durationSeconds ?? 0,
    words: draft?.words ?? 0,
    wordsPerMinute: draft?.wordsPerMinute ?? 0,
    pace: draft?.pace ?? "adecuado",
    pauses: draft?.pauses ?? 0,
    longPauses: draft?.longPauses ?? 0,
    longestPause: draft?.longestPause ?? 0,
    fillers: draft?.fillers ?? [],
    fillerTotal: draft?.fillerTotal ?? 0,
    fillersPerMinute: draft?.fillersPerMinute ?? 0,
    criteria,
    average,
    meetsDiploma: meets,
    moments: draft?.moments ?? [],
    centralMessage: draft?.centralMessage ?? { summary: "", comment: "" },
    structure: draft?.structure ?? {
      opening: { score: input.scores[1], comment: "" },
      development: { score: input.scores[1], comment: "" },
      closing: { score: input.scores[1], comment: "" },
    },
    strengths: draft?.strengths ?? [],
    improvements: draft?.improvements ?? [],
    summary: input.feedback,
    baseline: draft?.baseline ?? null,
    source: draft ? "coach" : "instructor",
  };
}

export type FinalReviewStatus = {
  attempt_id: string;
  has_draft: boolean;
  approved_at: string | null;
  published: Dictamen | null;
};
export type AdminFinalReview = {
  attempt_id: string;
  draft: Dictamen;
  published: Dictamen | null;
  approved_at: string | null;
};
