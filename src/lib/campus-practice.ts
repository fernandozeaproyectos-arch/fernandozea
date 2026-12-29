import { z } from "zod";

const lesson = z.number().int().min(1).max(12);
const rating = z.number().int().min(1).max(5);
export const practiceAction = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("draw"),
    lesson,
    category: z.enum(["certamen", "criterio"]),
    difficulty: z.number().int().min(1).max(3),
  }),
  z.object({
    action: z.literal("guided"),
    lesson: lesson.min(2),
    activity: z.string().regex(/^[a-z0-9-]{1,40}$/),
    take: z.number().int().min(0).max(3),
  }),
  z.object({
    action: z.literal("assignment"),
    lesson,
  }),
  z.object({
    action: z.literal("submit"),
    attempt: z.string().uuid(),
    // Class 12 is the final exam (4 to 8 minutes); the database applies each class's limit.
    seconds: z.number().int().min(1).max(480),
  }),
  z.object({
    action: z.literal("lessons"),
    student: z.string().uuid(),
    lessons: z.array(lesson).max(12).optional(),
  }),
  z.object({
    action: z.literal("grade"),
    attempt: z.string().uuid(),
    scores: z.array(rating).length(5),
    feedback: z.string().max(3000),
  }),
]);
export type PracticeAction = z.infer<typeof practiceAction>;
export type DrawnQuestion = {
  id: string;
  prompt: string;
  category: "certamen" | "criterio";
  difficulty: number;
  submitted_at?: string | null;
};
export type PracticeAttempt = DrawnQuestion & {
  lesson: number;
  full_name: string;
  student_id: string;
  submitted_at: string | null;
  duration_seconds: number | null;
  scores: number[] | null;
  feedback: string | null;
};
export const rubric = [
  "Claridad de idea",
  "Estructura",
  "Escucha y pertinencia",
  "Voz y pausas",
  "Presencia y autenticidad",
];
