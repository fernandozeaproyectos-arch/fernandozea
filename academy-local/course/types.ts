export type ReadingBlock = { kind: "heading" | "paragraph" | "prompt"; text: string };
export type CourseUnit = {
  id: string;
  kind: "introduction" | "session" | "annex";
  title: string;
  sourcePages: number[];
  blocks: ReadingBlock[];
  sessionNumber?: number;
};
export type Course = {
  title: string;
  sourceSha256: string;
  sourcePageCount: number;
  units: CourseUnit[];
};