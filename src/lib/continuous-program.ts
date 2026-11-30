import type { GuidedSlide } from "@/components/campus/types";

export const continuousTitle = "Entrenamiento Continuo de Oratoria · Método de Fernando Zea";
export const practiceLevels = ["Inicial", "Intermedio", "Avanzado"] as const;

export type ContinuousSlide = GuidedSlide & { variants?: [GuidedSlide, GuidedSlide, GuidedSlide] };
export type ContinuousSession = {
  id: string;
  title: string;
  week: number;
  opensAt: string;
  slides?: ContinuousSlide[];
};
export type ContinuousCourse = {
  program: string;
  activeSession: string;
  cycles: { id: string; title: string; result: string; sessions: ContinuousSession[] }[];
};

export function continuousUnit(program: string, session: string) {
  return `cont-${program}-${session.replace(/^continuo-/, "")}`;
}
