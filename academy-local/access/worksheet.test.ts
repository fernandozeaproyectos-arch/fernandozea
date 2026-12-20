import { describe, expect, test as it } from "bun:test";
import { toItems, toSlides, firstName } from "../../src/components/campus/worksheet";
import type { CourseUnit } from "../../src/components/campus/types";

const unit = (blocks: CourseUnit["blocks"]): CourseUnit => ({
  id: "u",
  kind: "introduction",
  title: "t",
  sourcePages: [1],
  blocks,
});

describe("worksheet", () => {
  it("makes a 1-10 scale answerable for the question above it", () => {
    const items = toItems(
      unit([
        { kind: "paragraph", text: "1. ¿Cómo calificas hoy tus habilidades de comunicación?" },
        { kind: "paragraph", text: "1    2    3   4  5  6   7   8   9   10" },
      ]),
    );
    expect(items).toEqual([
      {
        kind: "field",
        key: "b0",
        label: "1. ¿Cómo calificas hoy tus habilidades de comunicación?",
        type: "scale",
      },
    ]);
  });
  it("makes a Sí/No line a yes-no answer", () => {
    const items = toItems(
      unit([
        { kind: "prompt", text: "¿Has participado antes en certámenes de belleza?" },
        { kind: "paragraph", text: "Sí                       No" },
      ]),
    );
    expect(items[0]).toMatchObject({ kind: "field", type: "yesno" });
  });
  it("turns profile labels into text fields and keeps explanations as text", () => {
    const items = toItems(
      unit([
        { kind: "paragraph", text: "Nombre y apellidos" },
        {
          kind: "paragraph",
          text: "Volveremos a responder las preguntas 1 y 2 al terminar las 12 clases.",
        },
      ]),
    );
    expect(items.map((i) => i.kind)).toEqual(["field", "paragraph"]);
  });
  it("starts a new screen at each heading", () => {
    const slides = toSlides([
      { kind: "paragraph", text: "a" },
      { kind: "heading", text: "H" },
      { kind: "paragraph", text: "b" },
    ]);
    expect(slides).toHaveLength(2);
  });
  it("greets by first name", () => expect(firstName(" Ana María López ")).toBe("Ana"));
});
