import type { CourseUnit } from "./types";

export type FieldType = "text" | "scale" | "yesno";
export type SlideItem =
  | { kind: "heading" | "paragraph"; text: string }
  | { kind: "field"; key: string; label: string; type: FieldType };

const FIELD_LABELS = new Set(["Nombre y apellidos", "Edad (años)", "Certamen para el que te preparas"]);
const SCALE = /^\s*1\s+2\s+3\s+4\s+5\s+6\s+7\s+8\s+9\s+10\s*$/;
const YES_NO = /^\s*S[íi]\s+No\s*$/;

// Turns the manual's printed worksheet lines into answerable fields.
export function toItems(unit: CourseUnit): SlideItem[] {
  const items: SlideItem[] = [];
  unit.blocks.forEach((block, index) => {
    const text = block.text.trim();
    const previous = items[items.length - 1];
    if (SCALE.test(text) || YES_NO.test(text)) {
      const type: FieldType = SCALE.test(text) ? "scale" : "yesno";
      if (previous?.kind === "field" && previous.type === "text") previous.type = type;
      else items.push({ kind: "field", key: `b${index}`, label: "", type });
      return;
    }
    if (block.kind === "heading") return void items.push({ kind: "heading", text });
    const asks =
      block.kind === "prompt" ||
      FIELD_LABELS.has(text) ||
      (text.length <= 140 && /[?:…]$/.test(text));
    items.push(asks ? { kind: "field", key: `b${index}`, label: text, type: "text" } : { kind: "paragraph", text });
  });
  return items;
}

// Groups items into presentation screens: a heading opens a new screen, and screens stay short.
export function toSlides(items: SlideItem[], maxPerSlide = 5): SlideItem[][] {
  const slides: SlideItem[][] = [];
  let current: SlideItem[] = [];
  for (const item of items) {
    if ((item.kind === "heading" && current.length > 0) || current.length >= maxPerSlide) {
      slides.push(current);
      current = [];
    }
    current.push(item);
  }
  if (current.length) slides.push(current);
  return slides.length ? slides : [[]];
}

export function firstName(value: string | null | undefined) {
  return value?.trim().split(/\s+/)[0] ?? "";
}
