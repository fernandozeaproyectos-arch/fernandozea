import type { QuestionEdit } from "@/lib/campus-admin-contracts";

export type ReadingBlock = { kind: "heading" | "paragraph" | "prompt"; text: string };
export type CourseUnit = {
  id: string;
  kind: "introduction" | "session" | "annex";
  title: string;
  sourcePages: number[];
  blocks: ReadingBlock[];
  hiddenReadingBlocks?: number[];
  readingEdits?: Record<number, string>;
  answerSource?: { unitId: string; offset: number };
  sessionNumber?: number;
  guidedSlides?: GuidedSlide[];
  /** The oral practice the student hands in for this class (see "Tu entrega"). */
  assignment?: ClassAssignment;
};
export type ClassAssignment = {
  prompt: string;
  minSeconds: number;
  maxSeconds: number;
  focus: string;
};
export type Course = {
  title: string;
  /** Catalog slug of the course; decides its cover, accent color and practice categories. */
  courseSlug?: string;
  sourceSha256: string;
  sourcePageCount: number;
  units: CourseUnit[];
  unlockedLessons?: number[];
  /** The student's access dates (ISO); absent in previews and before migration 0013. */
  access?: { startsAt: string; practiceUntil: string | null; endsAt: string | null } | null;
  questionEdits?: QuestionEdit[];
};

export type GuidedReference = { unit: string; label: string; slide?: string };
export type GuidedField = {
  id: string;
  label: string;
  type?: "date" | "url" | "rating";
  reuse?: string;
};
export type GuidedRecording = {
  takes: string[];
  goal: [number, number];
  silentReview?: boolean;
  referenceTake?: number;
  referenceFrom?: { unit: string; activity: string; take: number; alternatives?: string[] };
};
export type GuidedSlide = {
  id: string;
  title: string;
  text: string;
  fields?: GuidedField[];
  references?: GuidedReference[];
  referenceExcerpts?: Record<string, string>;
  question?: string;
  preparation?: number;
  goal?: [number, number];
  recording?: GuidedRecording;
};
