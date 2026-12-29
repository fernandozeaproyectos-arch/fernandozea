import { expect, test } from "bun:test";
import certamen from "../cursos/certamen-de-belleza/instructor.json";
import impacto from "../cursos/habla-con-impacto/instructor.json";
import conecta from "../cursos/comunicacion-que-conecta/instructor.json";
import convencer from "../cursos/el-arte-de-convencer/instructor.json";
import lider from "../cursos/comunica-como-lider/instructor.json";
import vende from "../cursos/comunicacion-que-vende/instructor.json";
import type { InstructorGuide } from "../../src/lib/instructor-guide";

const guides = { certamen, impacto, conecta, convencer, lider, vende } as Record<
  string,
  InstructorGuide
>;

test("every course guide carries what the instructor needs from each class", () => {
  for (const guide of Object.values(guides)) {
    expect(guide.sessions).toHaveLength(12);
    const common = guide.common.map(({ title }) => title);
    for (const title of [
      "Cómo dar retroalimentación",
      "Según el tamaño del grupo",
      "Logística en Zoom",
      "Logística en presencial",
      "Si alguien llega sin preparar la tarea",
      "Cómo calificar igual que los demás instructores",
      "Plantilla del informe de evaluación",
    ])
      expect(common).toContain(title);
    for (const session of guide.sessions) {
      expect(session.goals.length).toBeGreaterThanOrEqual(3);
      // The graded exams: midterm in class 6, final in class 12.
      expect(session.quiz.length).toBe(session.number === 6 ? 8 : session.number === 12 ? 6 : 0);
      for (const item of session.quiz) expect(item.answer.length).toBeGreaterThan(3);
      expect(session.assignment.prompt.length).toBeGreaterThan(10);
      expect(session.studentPlan.length).toBeGreaterThan(0);
      expect(session.liveForAll).toBe([1, 6, 12].includes(session.number));
    }
  }
});

test("written session guides have the instructor's sections", () => {
  for (const guide of Object.values(guides)) {
    for (const session of guide.sessions.filter(({ guide }) => guide.length)) {
      const titles = session.guide.map(({ title }) => title);
      for (const required of [
        "Antes de la sesión",
        "Contenido clave que debes dominar",
        "Para abrir",
        "Minuto a minuto",
        "Si el grupo es grande",
        "Qué proyectar",
        "Materiales listos",
        "Preguntas para el grupo",
        "Errores típicos y cómo corregirlos",
        "Para cerrar",
      ])
        expect(titles).toContain(required);
    }
  }
  for (const guide of Object.values(guides)) {
    expect(guide.overview.length).toBeGreaterThan(0);
    expect(guide.sessions.every((session) => session.guide.length > 0)).toBe(true);
  }
});

test("the guide explains how to present, assign and review every annex", () => {
  const letters = "ABCDEFGHIJK".split("");
  for (const guide of Object.values(guides)) {
    const titles = guide.annexes.map(({ title }) => title);
    for (const letter of letters)
      expect(titles.some((title) => title.startsWith(`Anexo ${letter} ·`))).toBe(true);
    for (const section of guide.annexes.filter(({ title }) => title.startsWith("Anexo "))) {
      const text = JSON.stringify(section.blocks);
      for (const label of [
        "Para qué sirve",
        "Cuándo presentarlo",
        "Paso a paso en la sesión",
        "Tarea para casa",
        "Qué revisar en la siguiente sesión",
        "Errores frecuentes",
      ])
        expect(text).toContain(label);
      expect(section.blocks.some(({ type }) => type === "ol")).toBe(true);
    }
  }
});
