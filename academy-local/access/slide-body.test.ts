import { expect, test } from "bun:test";
import { slideSegments, speechChunks, voiceScore } from "../../src/components/campus/SlideBody";
import manual from "../cursos/habla-con-impacto/manual.json";

type Block = { kind: string; text: string };
const intro = (manual as { introduction: { id: string; blocks: Block[] }[] }).introduction;

test("the five attention resources become explorable cards with their examples", () => {
  const page = intro.find(({ blocks }) => blocks.some(({ text }) => text === "Frase"));
  expect(page).toBeDefined();
  const start = page!.blocks.findIndex(({ text }) => text === "Frase");
  const blocks = page!.blocks.slice(start, start + 17).map((block, index) => ({
    index,
    kind: block.kind === "heading" ? ("heading" as const) : ("paragraph" as const),
    text: block.text,
  }));
  const segments = slideSegments(blocks);
  const cards = segments.find((segment) => segment.type === "reveal");
  expect(cards?.type).toBe("reveal");
  if (cards?.type !== "reveal") return;
  expect(cards.cards.map(({ title }) => title)).toEqual([
    "Frase",
    "Historia",
    "Dato o estadística",
    "Ejemplo o analogía",
    "Pregunta",
  ]);
  expect(cards.cards.every(({ reveal }) => /^\*\*Ejemplo/.test(reveal[0]))).toBe(true);
  // The caution about the statistic stays with its card; the closing note stays on the slide.
  expect(cards.cards[2].reveal.some((text) => text.startsWith("Ojo"))).toBe(true);
  expect(segments.at(-1)).toMatchObject({ type: "block" });
});

test("bullet runs become titled cards", () => {
  const segments = slideSegments([
    { index: 0, kind: "paragraph", text: "• **Pensar.** Decides qué quieres lograr." },
    { index: 1, kind: "paragraph", text: "• Cuestionar: revisas tus ideas." },
    { index: 2, kind: "paragraph", text: "• Grabar un diagnóstico de 60 segundos." },
  ]);
  expect(segments).toHaveLength(1);
  if (segments[0].type !== "bullets") throw new Error("expected cards");
  expect(segments[0].cards.map(({ title }) => title)).toEqual(["Pensar", "Cuestionar", undefined]);
});

test("natural Spanish voices win over robotic or foreign ones", () => {
  const voices = [
    { name: "Microsoft Sabina - Spanish (Mexico)", lang: "es-MX", localService: true },
    {
      name: "Microsoft Dalia Online (Natural) - Spanish (Mexico)",
      lang: "es-MX",
      localService: false,
    },
    { name: "Google español de Estados Unidos", lang: "es-US", localService: false },
    { name: "Samantha", lang: "en-US", localService: true },
  ];
  const ranked = [...voices].sort((a, b) => voiceScore(b) - voiceScore(a));
  expect(ranked[0].name).toContain("Dalia");
  expect(voiceScore(voices[3])).toBe(-1);
});

test("narration is split into short, clean sentences", () => {
  const chunks = speechChunks(
    "**Ejemplo:** “Comunicar es como pasar un balón”. Uno · dos. " + "Frase larga. ".repeat(30),
  );
  expect(chunks[0]).not.toMatch(/[“”*]/);
  expect(chunks.every((chunk) => chunk.length < 200)).toBe(true);
});
