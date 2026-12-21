// Browser-safe types of the private instructor guide (the guide itself is served by the server).
export type GuideBlock = { type: "p"; text: string } | { type: "ul" | "ol"; items: string[] };
export type GuideSection = { title: string; blocks: GuideBlock[] };
export type GuideSession = {
  number: number;
  title: string;
  liveForAll: boolean;
  goals: string[];
  guide: GuideSection[];
  studentPlan: GuideBlock[];
  quiz: { question: string; answer: string; why: string }[];
  assignment: { prompt: string; duration: string; focus: string };
};
export type InstructorGuide = {
  slug: string;
  title: string;
  overview: GuideSection[];
  common: GuideSection[];
  annexes: GuideSection[];
  sessions: GuideSession[];
};
