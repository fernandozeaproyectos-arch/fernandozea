import { expect, test } from "bun:test";
import certamen from "../cursos/certamen-de-belleza/manual.json";
import conecta from "../cursos/comunicacion-que-conecta/manual.json";
import convencer from "../cursos/el-arte-de-convencer/manual.json";
import impacto from "../cursos/habla-con-impacto/manual.json";
import lider from "../cursos/comunica-como-lider/manual.json";
import vende from "../cursos/comunicacion-que-vende/manual.json";
import type { CourseUnit } from "../../src/components/campus/types";
import {
  dailyPlan,
  repertoireEntries,
  repertoireReady,
  searchEntries,
  spaceAnnexes,
  todayPlan,
  voiceReady,
} from "../../src/components/campus/training-spaces";
import { sharedSpaceUnits, spaceAnnexIds } from "../../src/lib/campus-preview-courses.server";

type Manual = { annexes: { id: string; title: string; blocks: CourseUnit["blocks"] }[] };
const asUnits = (manual: Manual) =>
  manual.annexes.map((annex) => ({ ...annex, kind: "annex", sourcePages: [] }) as CourseUnit);

for (const [name, manual] of Object.entries({
  certamen,
  conecta,
  convencer,
  impacto,
  lider,
  vende,
}))
  test(`${name}: the voice studio and the repertoire open with this course's annexes`, () => {
    const units = asUnits(manual as Manual);
    expect(voiceReady(units)).toBe(true);
    expect(repertoireReady(units)).toBe(true);
  });

test("without the annexes (no first payment) both spaces stay closed", () => {
  const units = asUnits(impacto as Manual).filter(({ id }) => !spaceAnnexIds.includes(id));
  expect(voiceReady(units)).toBe(false);
  expect(repertoireReady(units)).toBe(false);
  expect(voiceReady([])).toBe(false);
});

test("the Club receives every tool the two spaces need", () => {
  const units = sharedSpaceUnits() as CourseUnit[];
  expect(units.map(({ id }) => id).sort()).toEqual([...spaceAnnexIds].sort());
  expect(units.every(({ kind }) => kind === "annex")).toBe(true);
  expect(voiceReady(units)).toBe(true);
  expect(repertoireReady(units)).toBe(true);
});

test("each moved annex points to a space and a tab", () => {
  expect(Object.keys(spaceAnnexes).sort()).toEqual([...spaceAnnexIds].sort());
  expect(spaceAnnexes["anexo-k"]).toEqual({ space: "voz", tab: "voz" });
  expect(spaceAnnexes["anexo-f"]).toEqual({ space: "repertorio", tab: "historias" });
});

test("the repertoire gathers saved facts, phrases and stories and finds them by any word", () => {
  const answers = {
    "anexo-d:d-1": JSON.stringify({
      fact: "6 de cada 10",
      source: "INEGI",
      year: "2024",
      topic: "Educación",
    }),
    "anexo-e:f-2": JSON.stringify({
      text: "El cambio empieza contigo",
      author: "mía",
      moment: "Cierre",
    }),
    "anexo-f:h-3": JSON.stringify({
      title: "Mi primer discurso",
      lesson: "El miedo se entrena",
      topics: "liderazgo",
    }),
    "anexo-f:h-4": "",
    "anexo-e:f-5": "no es json",
    "anexo-c:r-6": JSON.stringify({ text: "bitácora, no es repertorio" }),
  };
  const entries = repertoireEntries(answers);
  expect(entries.map(({ tab }) => tab)).toEqual(["datos", "frases", "historias"]);
  expect(entries[0].detail).toBe("INEGI, 2024");
  expect(searchEntries(entries, "educacion").map(({ id }) => id)).toEqual(["d-1"]);
  expect(searchEntries(entries, "LIDERAZGO miedo").map(({ id }) => id)).toEqual(["h-3"]);
  expect(searchEntries(entries, "   ")).toEqual([]);
});

test("there is a suggestion for every day of the week", () => {
  expect(dailyPlan).toHaveLength(7);
  expect(todayPlan(new Date(2027, 0, 3)).space).toBe(dailyPlan[0].space);
});
