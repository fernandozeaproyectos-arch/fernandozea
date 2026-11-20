import type { QuestionEdit } from "@/lib/campus-admin-contracts";
import type { CourseUnit } from "./types";

export const preferredNameField = "intro-2:2";

type CourseField = {
  key: string;
  label: string;
  type: "date" | "number" | "text" | "textarea";
  options?: string[];
  disabledWhen?: string;
  context?: string;
};

export function courseFields(unit: CourseUnit, index: number): CourseField[] | null {
  const block = unit.blocks[index];
  if (!block) return null;
  const previous = unit.blocks[index - 1]?.text ?? "";
  const next = unit.blocks[index + 1]?.text ?? "";
  const scale = /^1\s+2\s+3\s+4\s+5\s+6\s+7\s+8\s+9\s+10$/;
  const yesNo = /^Sí\s+No$/;
  const key = unit.answerSource
    ? `${unit.answerSource.unitId}:${unit.answerSource.offset + index}`
    : `${unit.id}:${index}`;

  if (block.kind === "paragraph" && (scale.test(block.text) || yesNo.test(block.text))) {
    return [];
  }
  if (unit.id === "anexo-c" && block.text.includes("___")) {
    const context = block.text.split("|")[0].trim();
    return [
      { key: `${key}:date`, label: "Fecha", type: "date", context },
      { key: `${key}:skill`, label: "Habilidad", type: "text", context },
      { key: `${key}:learning`, label: "Aprendizaje", type: "textarea", context },
    ];
  }
  if (unit.id === "anexo-d" && block.text.includes("___")) {
    const context = block.text.split(":")[0];
    return [
      { key: `${key}:fact`, label: "Dato", type: "text", context },
      { key: `${key}:source`, label: "Fuente", type: "text", context },
      { key: `${key}:year`, label: "Año", type: "number", context },
    ];
  }

  if (block.text.startsWith("Autoevaluación del día (1–5):")) {
    return [
      "Claridad",
      "Estructura",
      "Pertinencia y escucha",
      "Voz y pausas",
      "Presencia y autenticidad",
    ].map((label, position) => ({
      key: `${key}:rating${position + 1}`,
      label,
      type: "textarea",
      options: ["1", "2", "3", "4", "5"],
      context: "Autoevaluación del día",
    }));
  }

  const profile = unit.id === "intro-2" && [1, 2, 3, 4, 11, 14].includes(index);
  const assessment = unit.id === "intro-3" && [1, 4, 7, 8, 12, 14].includes(index);
  const practice = unit.id === "anexo-b" && block.kind === "paragraph" && index < 12;
  const preparation = key === "intro-7:6" || (unit.id === "clase-07" && index === 6);
  const classPractice = unit.kind === "session" && unit.blocks[index - 1]?.text === "Mi práctica";
  const directQuestion = /^¿|^\d+\. ¿/.test(block.text);
  if (
    block.kind !== "prompt" &&
    !profile &&
    !assessment &&
    !practice &&
    !preparation &&
    !classPractice &&
    !directQuestion
  ) {
    return null;
  }

  const fieldKey = (position: number) => (position === 0 ? key : `${key}:q${position + 1}`);
  if (unit.id === "clase-05" && classPractice) {
    return ["una frase", "una historia", "un dato comprobado", "una analogía", "una pregunta"].map(
      (opening, position) => ({
        key: fieldKey(position),
        label: `¿Qué es el éxito? Abre con ${opening}.`,
        type: "textarea",
        context: block.text,
      }),
    );
  }

  const questions = block.text.match(/¿[^?]+\?/g) ?? [];
  if (questions.length > 1 || preparation) {
    return questions.map((label, position) => ({
      key: fieldKey(position),
      label,
      type: "textarea",
      context: preparation
        ? unit.answerSource && unit.id === "intro-7"
          ? "Prepara un discurso sobre un tema a tu elección. Usa estas preguntas para planearlo."
          : block.text
        : unit.id === "anexo-d"
          ? previous.split(":")[0]
          : undefined,
    }));
  }

  const options = scale.test(next)
    ? Array.from({ length: 10 }, (_, value) => String(value + 1))
    : yesNo.test(next)
      ? ["Sí", "No"]
      : undefined;
  return [
    {
      key,
      label: block.text,
      type:
        unit.id === "intro-2" && index === 3
          ? "number"
          : profile && index < 5
            ? "text"
            : "textarea",
      options,
      context:
        scale.test(next) && unit.blocks[index + 2]?.text.startsWith("1 =")
          ? unit.blocks[index + 2].text
          : undefined,
      disabledWhen:
        unit.id === "intro-2" && yesNo.test(previous) ? `${unit.id}:${index - 2}` : undefined,
    },
  ];
}

export type CourseSlide = {
  blocks: number[];
  field?: CourseField;
};

function applyEdit(field: CourseField, edit: QuestionEdit): CourseField {
  const options =
    edit.response_type === "yes-no"
      ? ["Sí", "No"]
      : edit.response_type === "scale"
        ? Array.from({ length: 10 }, (_, index) => String(index + 1))
        : undefined;
  return edit.response_type === "original"
    ? { ...field, label: edit.label }
    : { ...field, label: edit.label, type: "textarea", options, context: undefined };
}

export const startingAssessmentUnit = "intro-3";
export const finalComparisonStart = 11;

export function courseSlides(
  unit: CourseUnit,
  edits: QuestionEdit[] = [],
  showFinalComparison = true,
): CourseSlide[] {
  const slides: CourseSlide[] = [];
  const unitEdits = new Map(
    edits.filter((edit) => edit.unit_id === unit.id).map((edit) => [edit.field_key, edit]),
  );
  let reading: number[] = [];
  const hidden = new Set(unit.hiddenReadingBlocks);
  function flushReading() {
    if (!reading.length) return;
    slides.push({ blocks: reading });
    reading = [];
  }

  for (const [index, block] of unit.blocks.entries()) {
    if (
      !showFinalComparison &&
      unit.id === startingAssessmentUnit &&
      index >= finalComparisonStart &&
      index <= 15
    )
      continue;
    const fields = courseFields(unit, index);
    if (fields) {
      if (!fields.length) continue;
      flushReading();
      for (const field of fields) {
        const edit = unitEdits.get(field.key);
        if (edit?.hidden) continue;
        const updated = edit ? applyEdit(field, edit) : field;
        if (updated.disabledWhen) {
          const dependency = unitEdits.get(updated.disabledWhen);
          if (
            dependency?.hidden ||
            (dependency && !["original", "yes-no"].includes(dependency.response_type))
          ) {
            updated.disabledWhen = undefined;
          }
        }
        slides.push({ blocks: [], field: updated });
      }
      continue;
    }
    if (
      block.text.startsWith("1 =") &&
      courseFields(unit, index - 2)?.some((field) => field.context === block.text)
    ) {
      continue;
    }
    if (hidden.has(index)) continue;
    if (reading.length >= 3 || block.kind === "heading") flushReading();
    reading.push(index);
  }
  flushReading();
  for (const edit of unitEdits.values()) {
    if (!edit.hidden && edit.field_key.startsWith("custom:")) {
      slides.push({
        blocks: [],
        field: applyEdit({ key: edit.field_key, label: edit.label, type: "textarea" }, edit),
      });
    }
  }
  return slides.length ? slides : [{ blocks: [] }];
}
