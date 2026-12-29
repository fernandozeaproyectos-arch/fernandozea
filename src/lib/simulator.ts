// Browser-safe contracts of the Simulador de Conversaciones: requests, the model's answers and the
// report that is stored (the only thing kept: never the audio nor the transcript).
import { z } from "zod";
import { previewCourseSlugs } from "./campus-preview-courses";
import { simulatorAnswerMaxSeconds, type SimulatorScenario } from "./simulator-scenarios";

const signature = z.string().regex(/^[0-9a-f]{64}$/);
const line = z.string().trim().min(1).max(1500);

/** One finished exchange: what the persona said and what the student answered, signed by the server. */
export const exchangeSchema = z
  .object({ persona: line, answer: z.string().trim().min(1).max(5000), sig: signature })
  .strict();
export type Exchange = z.infer<typeof exchangeSchema>;

const base = {
  scenario: z.string().regex(/^[a-z0-9-]{1,60}$/),
  course: z.enum(previewCourseSlugs),
};
const conversation = {
  ...base,
  session: z.string().uuid(),
  history: z.array(exchangeSchema).max(8),
};

export const simulatorRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), ...base }).strict(),
  z
    .object({
      action: z.literal("turn"),
      ...conversation,
      /** The persona's line the student is answering, signed when the server said it. */
      persona: line,
      personaSig: signature,
      // 16 kHz mono WAV of up to two minutes, in base64.
      wavBase64: z
        .string()
        .min(100)
        .max(Math.ceil(((simulatorAnswerMaxSeconds + 5) * 16000 * 2 + 44) / 3) * 4),
      durationSeconds: z
        .number()
        .min(1)
        .max(simulatorAnswerMaxSeconds + 5),
    })
    .strict(),
  z.object({ action: z.literal("finish"), ...conversation }).strict(),
]);
export type SimulatorRequest = z.infer<typeof simulatorRequestSchema>;

export const turnModelSchema = z.object({
  speech_detected: z.boolean(),
  transcript: z.string().max(6000),
  reply: z.string().max(1500),
});

const score = z.coerce.number().int().min(1).max(5);
export const reportModelSchema = z.object({
  summary: z.string().min(1).max(1500),
  criteria: z
    .array(z.object({ score, comment: z.string().min(1).max(500) }))
    .min(1)
    .max(6),
  strong_phrases: z.array(z.string().min(1).max(300)).max(3).default([]),
  improve_phrases: z
    .array(z.object({ quote: z.string().min(1).max(300), better: z.string().min(1).max(400) }))
    .max(3)
    .default([]),
  next_challenge: z.string().min(1).max(500),
});

export type SimulatorReport = {
  version: 1;
  course: string;
  scenario: string;
  title: string;
  role: string;
  answers: number;
  criteria: { name: string; score: number; comment: string }[];
  average: number;
  summary: string;
  strong: string[];
  improve: { quote: string; better: string }[];
  nextChallenge: string;
};

export function buildSimulatorReport(
  scenario: SimulatorScenario,
  answers: number,
  model: z.infer<typeof reportModelSchema>,
): SimulatorReport {
  const criteria = scenario.criteria.map((name, index) => ({
    name,
    score: model.criteria[index]?.score ?? 3,
    comment: model.criteria[index]?.comment ?? "Sin comentario.",
  }));
  const average =
    Math.round((criteria.reduce((sum, item) => sum + item.score, 0) / criteria.length) * 10) / 10;
  return {
    version: 1,
    course: scenario.course,
    scenario: scenario.id,
    title: scenario.title,
    role: scenario.role,
    answers,
    criteria,
    average,
    summary: model.summary.trim(),
    strong: model.strong_phrases.map((item) => item.trim()).filter(Boolean),
    improve: model.improve_phrases,
    nextChallenge: model.next_challenge.trim(),
  };
}

export type SimulatorStatus = { used: number; monthly_limit: number; resets_at: string };
export type SimulatorHistoryItem = {
  id: string;
  scenario: string;
  completed_at: string;
  report: SimulatorReport;
};
export type SimulatorAdminItem = SimulatorHistoryItem & {
  student_id: string;
  full_name: string | null;
  course: string;
};

export type StartResult = { session: string; persona: string; personaSig: string; audio?: string };
export type TurnResult = {
  transcript: string;
  exchangeSig: string;
  reply: string;
  replySig: string;
  /** True when the persona closed the conversation: the next step is the report. */
  done: boolean;
  audio?: string;
};
export type FinishResult = { id: string; report: SimulatorReport };
