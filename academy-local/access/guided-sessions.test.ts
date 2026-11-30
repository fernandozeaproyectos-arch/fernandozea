import { expect, test } from "bun:test";
import { guidedSessions } from "../course/guided-sessions";
import manual from "../course/manual.json";
import type { Course } from "../../src/components/campus/types";
import { practiceAction } from "../../src/lib/campus-practice";

const units = (manual as Course).units;

test("only classes 02–12 receive guided activities with stable, compatible answer keys", () => {
  expect(guidedSessions(units, 1)).toBeUndefined();
  expect(guidedSessions(units)).toBeUndefined();
  const available = new Set([
    ...units.map(({ id }) => id),
    "intro-5-filosofia",
    "intro-5-principios",
    "intro-6-contexto",
    "intro-7-diagnostico",
  ]);
  for (let lesson = 2; lesson <= 12; lesson++) {
    const activities = guidedSessions(units, lesson)!;
    expect(activities.at(-1)?.id).toBe("bitacora");
    expect(new Set(activities.map(({ id }) => id)).size).toBe(activities.length);
    for (const activity of activities) {
      for (const { unit } of activity.references ?? []) expect(available.has(unit)).toBe(true);
      for (const { id } of activity.fields ?? []) {
        expect(`c683b51a4c9fd965:guided:${activity.id}:${id}`.length).toBeLessThanOrEqual(64);
      }
      for (const [take] of (activity.recording?.takes ?? []).entries()) {
        expect(
          practiceAction.safeParse({ action: "guided", lesson, activity: activity.id, take })
            .success,
        ).toBe(true);
      }
    }
  }
});

test("the final simulation reserves different questions and uses the established draft and rehearsal", () => {
  const rehearsal = Array.from({ length: 10 }, (_, i) => guidedSessions(units, i + 2)!)
    .flat()
    .flatMap(({ question }) => question?.split("\n") ?? []);
  const final = guidedSessions(units, 12)!;
  expect(final.find(({ id }) => id === "pregunta-final")?.question).toBe(
    "¿Qué legado quieres construir?",
  );
  for (const question of final.flatMap((slide) => slide.question?.split("\n") ?? []))
    expect(rehearsal).not.toContain(question);
  expect(
    final.find(({ id }) => id === "discurso-final")?.references?.map(({ slide }) => slide),
  ).toEqual(["borrador", "ensayo", "fuente", undefined]);
  expect(
    guidedSessions(units, 6)?.find(({ id }) => id === "dos-versiones")?.recording?.takes,
  ).toEqual(["Historia", "Dato"]);
});
