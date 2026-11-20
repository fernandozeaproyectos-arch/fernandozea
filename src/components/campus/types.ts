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
  sessionNumber?: number;
};
export type Course = {
  title: string;
  sourceSha256: string;
  sourcePageCount: number;
  units: CourseUnit[];
  unlockedLessons?: number[];
  questionEdits?: QuestionEdit[];
};
