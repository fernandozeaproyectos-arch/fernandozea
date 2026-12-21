import { expect, test } from "bun:test";
import certamen from "../cursos/certamen-de-belleza/manual.json";
import conecta from "../cursos/comunicacion-que-conecta/manual.json";
import convencer from "../cursos/el-arte-de-convencer/manual.json";
import impacto from "../cursos/habla-con-impacto/manual.json";
import lider from "../cursos/comunica-como-lider/manual.json";
import vende from "../cursos/comunicacion-que-vende/manual.json";
import {
  annexSections,
  annexToolKind,
  drawChallenge,
  factsGuide,
  gym,
  phraseBank,
  questionBank,
  planTiming,
  savedEntries,
  speechPlanner,
  storyBank,
  trainingLog,
  annexSteps,
  diction,
  promptTokens,
  ROUNDS,
  scoreAverage,
  voiceGuide,
  syllables,
  twisterTiming,
  scriptSeconds,
  teleprompter,
} from "../../src/components/campus/annex-tools";
import type { CourseUnit } from "../../src/components/campus/types";

const courses = { certamen, conecta, convencer, impacto, lider, vende } as Record<
  string,
  { annexes: { id: string; title: string; blocks: CourseUnit["blocks"] }[] }
>;
const asUnit = (annex: { id: string; title: string; blocks: CourseUnit["blocks"] }) =>
  ({ ...annex, kind: "annex", sourcePages: [] }) as CourseUnit;

for (const [name, course] of Object.entries(courses))
  test(`${name}: every annex opens as a complete practice tool`, () => {
    const units = course.annexes.map(asUnit);
    expect(units.map(({ id }) => id)).toEqual([
      "anexo-a",
      "anexo-b",
      "anexo-c",
      "anexo-d",
      "anexo-e",
      "anexo-f",
      "anexo-g",
      "anexo-h",
      "anexo-i",
      "anexo-j",
      "anexo-k",
    ]);
    // Anexo H (fichas de consulta) is reading, so it keeps its slides.
    expect(units.map(annexToolKind)).toEqual([
      "ruleta",
      "gimnasio",
      "bitacora",
      "datos",
      "frases",
      "historias",
      "planificador",
      undefined,
      "teleprompter",
      "diccion",
      "voz",
    ]);
    const [a, b, c, d, e, f, g] = units.map(annexSections);
    expect(storyBank(f).structure).toHaveLength(3);
    expect(storyBank(f).prompts.length).toBeGreaterThanOrEqual(8);
    const planner = speechPlanner(g);
    expect(planner.audience).toHaveLength(6);
    expect(planner.checklist.map(({ items }) => items.length > 2)).toEqual([
      true,
      true,
      true,
      true,
    ]);

    const bank = questionBank(a);
    expect(bank.levels.flatMap(({ questions }) => questions)).toHaveLength(50);
    expect(bank.levels.every(({ seconds }) => seconds >= 30 && seconds <= 60)).toBe(true);
    expect(bank.criteria).toHaveLength(3);

    const { games, banks } = gym(b);
    expect(games.length).toBeGreaterThanOrEqual(7);
    // Story games give several words and a mission, as the student asked.
    expect(games.some(({ material }) => material === "palabras")).toBe(true);
    for (const game of games) {
      expect(game.seconds.length).toBeGreaterThan(0);
      if (game.parts) expect(game.parts).toHaveLength(game.seconds.length);
      for (let level = 0; level < 3; level++) {
        const challenge = drawChallenge(game, banks, level, Math.random, 5);
        expect(challenge.chips.every((chip) => chip.trim().length > 0)).toBe(true);
        expect(challenge.chips.length).toBeGreaterThan(0);
        if (game.material === "palabras") {
          expect(challenge.chips).toHaveLength(5);
          expect(new Set(challenge.chips).size).toBe(5);
          expect(challenge.mission).toBeTruthy();
        }
      }
    }

    const log = trainingLog(c);
    expect(log.routine.reduce((sum, step) => sum + step.minutes, 0)).toBe(15);
    for (const step of log.routine.filter(({ material }) => material && material !== "respiración"))
      expect(
        {
          trabalenguas: log.banks.tongueTwisters,
          lectura: log.banks.readings,
          recurso: log.banks.resources,
          pregunta: bank.levels.flatMap(({ questions }) => questions),
        }[step.material as "trabalenguas"].length,
      ).toBeGreaterThan(3);
    expect(log.commitment?.prompts).toHaveLength(1);

    expect(factsGuide(d).checklist).toHaveLength(5);
    const phrases = phraseBank(e);
    const types = phrases.types.map(({ name }) => name);
    expect(phrases.starters.every(({ type }) => types.includes(type))).toBe(true);
    expect(phrases.templates.length).toBeGreaterThan(5);
  });

test("saved entries ignore removed and damaged rows and list the newest first", () => {
  const answers = {
    "anexo-c:r-a1": JSON.stringify({ minutes: 15 }),
    "anexo-c:r-b2": JSON.stringify({ minutes: 10 }),
    "anexo-c:r-c3": "",
    "anexo-c:r-d4": "{oops",
    "anexo-c:compromiso": "Seguiré",
  };
  expect(savedEntries<{ minutes: number }>(answers, "anexo-c", "r")).toEqual([
    { minutes: 10, id: "b2" },
    { minutes: 15, id: "a1" },
  ]);
});

test("an annex in the earlier reading format keeps its slides", () => {
  const unit = {
    id: "anexo-c",
    kind: "annex",
    title: "Bitácora",
    sourcePages: [],
    blocks: [{ kind: "paragraph", text: "Práctica 1 | Fecha: ____" }],
  } as CourseUnit;
  expect(annexToolKind(unit)).toBeUndefined();
});

test("the planner keeps a 10 % margin for questions", () => {
  expect(planTiming([0.75, 1, 1, 1, 0.5], 5)).toEqual({
    used: 4.25,
    target: 4.5,
    over: false,
    left: 0.25,
  });
  expect(planTiming([0.75, 2, 2, 0.5], 5).over).toBe(true);
});

test("gym list items with an arrow hide the answer until the student reveals it", () => {
  for (const manual of Object.values(courses)) {
    const unit = (manual as { annexes: { id: string }[] }).annexes.find(
      (annex) => annex.id === "anexo-b",
    );
    const data = gym(annexSections(unit as never));
    const game = data.games.find((item) => item.title === "¿Cómo se dice?");
    expect(game?.list).toBe("español correcto");
    const challenge = drawChallenge(game!, data.banks, 0, () => 0);
    expect(challenge.chips[0]).not.toContain("→");
    expect(challenge.answer?.length).toBeGreaterThan(5);
    expect(data.games.some((item) => item.title === "Abre con un objeto")).toBe(true);
    const gesture = data.games.find((item) => item.title === "Gesto con intención");
    expect(gesture?.list).toBe("gestos");
    expect(drawChallenge(gesture!, data.banks, 0, () => 0).answer).toBeTruthy();
    const register = data.games.find((item) => item.title === "Del casual al profesional");
    expect(register?.list).toBe("registro profesional");
    const casual = drawChallenge(register!, data.banks, 0, () => 0);
    expect(casual.chips[0]).not.toContain("→");
    expect(casual.answer).toBeTruthy();
  }
});

test("teleprompter scripts come in four levels and none passes a minute at its suggested speed", () => {
  for (const manual of Object.values(courses)) {
    const unit = (manual as { annexes: { id: string }[] }).annexes.find(
      (annex) => annex.id === "anexo-i",
      "anexo-j",
    );
    const { levels } = teleprompter(annexSections(unit as never));
    expect(levels.map(({ number }) => number)).toEqual([1, 2, 3, 4]);
    expect(levels.map(({ wpm }) => wpm)).toEqual([100, 120, 140, 155]);
    for (const level of levels) {
      expect(level.scripts.length).toBeGreaterThanOrEqual(4);
      for (const script of level.scripts)
        expect(scriptSeconds(script, level.wpm)).toBeLessThanOrEqual(60);
    }
    // Level 1 has no marks; higher levels teach pauses and emphasis.
    expect(
      levels[0].scripts
        .flatMap(({ paragraphs }) => paragraphs.flat())
        .every(({ kind }) => kind === "word"),
    ).toBe(true);
    const tokens = levels[3].scripts.flatMap(({ paragraphs }) => paragraphs.flat());
    expect(tokens.some(({ kind }) => kind === "long")).toBe(true);
    expect(tokens.some(({ emphasis }) => emphasis)).toBe(true);
  }
});

test("prompt tokens read pauses and emphasis that spans several words", () => {
  const tokens = promptTokens("Crecimos **un 18 por ciento**, / y ahora // seguimos.");
  expect(tokens.map(({ kind }) => kind)).toEqual([
    "word",
    "word",
    "word",
    "word",
    "word",
    "pause",
    "word",
    "word",
    "long",
    "word",
  ]);
  expect(tokens.filter(({ emphasis }) => emphasis).map(({ text }) => text)).toEqual([
    "un",
    "18",
    "por",
    "ciento,",
  ]);
  expect(tokens[1].text).toBe("un");
});

test("every annex opens with its step-by-step guide, kept out of the tools", () => {
  for (const manual of Object.values(courses)) {
    for (const annex of (manual as { annexes: Parameters<typeof asUnit>[0][] }).annexes) {
      const unit = asUnit(annex);
      const steps = annexSteps(unit);
      expect(steps.length).toBeGreaterThanOrEqual(5);
      expect(steps.every((step) => !/^\d+\./.test(step))).toBe(true);
      expect(annexSections(unit).some(({ title }) => /paso a paso/i.test(title))).toBe(false);
    }
  }
});

test("diction: warm-up, seven sounds with three levels, pairs and timed rounds", () => {
  for (const manual of Object.values(courses)) {
    const unit = (manual as { annexes: { id: string }[] }).annexes.find(
      (annex) => annex.id === "anexo-j",
    );
    const data = diction(annexSections(unit as never));
    expect(data.warmup.map(({ seconds }) => seconds)).toEqual([30, 30, 30, 30, 30, 30]);
    expect(data.sounds).toHaveLength(7);
    for (const sound of data.sounds) {
      expect(sound.twisters.map(({ level }) => level)).toEqual([1, 2, 3]);
      expect(sound.pairs.length).toBeGreaterThanOrEqual(5);
      expect(sound.how && sound.mistake && sound.forWhom && sound.pairsTip).toBeTruthy();
    }
    expect(data.guide.map(({ title }) => title)).toContain("Las tres vueltas");
  }
});

test("syllables and round timing for tongue twisters", () => {
  expect(
    ["tres", "tristes", "tigres", "aúlla", "Eulalia", "ahijado", "hoy", "guitarra", "cipreses"].map(
      syllables,
    ),
  ).toEqual([1, 2, 2, 3, 3, 4, 1, 3, 3]);
  const slow = twisterTiming("Tres tristes tigres tragaban trigo en un trigal.", ROUNDS[0].rate);
  const fast = twisterTiming("Tres tristes tigres tragaban trigo en un trigal.", ROUNDS[2].rate);
  const total = (list: { seconds: number }[]) =>
    list.reduce((sum, { seconds }) => sum + seconds, 0);
  expect(total(slow)).toBeGreaterThan(total(fast) * 2);
  expect(slow).toHaveLength(8);
});

test("every course starts with a self-introduction as its first recording", () => {
  for (const manual of Object.values(courses)) {
    const first = (
      manual as { units: { sessionNumber: number; assignment: { prompt: string } }[] }
    ).units.find(({ sessionNumber }) => sessionNumber === 1);
    expect(first?.assignment.prompt).toMatch(/^Autopresentación/);
    expect(first?.assignment.prompt).toMatch(/presént/);
  }
});

test("voice annex: safety first, nine concepts, ten complete exercises, routine of ten minutes", () => {
  for (const manual of Object.values(courses)) {
    const unit = (manual as { annexes: { id: string }[] }).annexes.find(
      (annex) => annex.id === "anexo-k",
    );
    const data = voiceGuide(annexSections(unit as never));
    expect(data.safety.some((item) => /dolor, mareo/.test(item))).toBe(true);
    expect(data.safety.some((item) => /no sustituye una valoración profesional/.test(item))).toBe(
      true,
    );
    expect(data.concepts).toHaveLength(9);
    expect(data.exercises).toHaveLength(10);
    for (const exercise of data.exercises) {
      expect(exercise.goal && exercise.example && exercise.method && exercise.check).toBeTruthy();
      expect(exercise.steps.length).toBeGreaterThanOrEqual(4);
      expect(exercise.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(exercise.minutes).toBeGreaterThan(0);
      expect(exercise.demo).toBeUndefined();
    }
    expect(data.exercises.find(({ goTo }) => goTo)?.goTo).toBe("anexo-j");
    expect(data.situations).toHaveLength(8);
    expect(data.routine.map(({ minutes }) => minutes)).toEqual([2, 2, 2, 2, 2]);
    expect(data.challenge.days).toBe(21);
    expect(data.aspects).toHaveLength(8);
    expect(scoreAverage({ a: 4, b: 7 })).toBe(5.5);
  }
});
