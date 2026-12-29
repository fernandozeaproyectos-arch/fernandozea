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
  // The pageant manual plans a speech with the questions of one paragraph; other courses may
  // have different text at the same position.
  const preparation =
    (key === "intro-7:6" || (unit.id === "clase-07" && index === 6)) && block.text.includes("¿");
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
  if (unit.id === "clase-05" && classPractice && block.text.includes("¿Qué es el éxito?")) {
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

export type CourseQuiz = {
  question: string;
  options: { letter: string; text: string }[];
  answer: string;
  explanation: string;
};

export type ExamKind = "diagnostico" | "mitad" | "final";
export type CourseExam = { kind: ExamKind; title: string; intro: string; questions: CourseQuiz[] };

/** "## Evaluación …" opens one of the course's three graded exams. */
export function examKind(heading: string): ExamKind | null {
  const text = heading.trim().toLowerCase();
  if (!text.startsWith("evaluación")) return null;
  if (text.includes("diagnóstic")) return "diagnostico";
  if (text.includes("mitad")) return "mitad";
  if (text.includes("final")) return "final";
  return null;
}

export type CourseSlide = {
  /** Reading blocks; on a field or quiz slide, the short lead-in shown above it. */
  blocks: number[];
  field?: CourseField;
  quiz?: CourseQuiz;
  /** A graded exam: all its questions in one slide, scored at the end. */
  exam?: CourseExam;
  /** The short lead-in shown above a field or quiz (a section title, a one-line instruction). */
  lead?: number[];
  /** A recording slide right after a training step that asks to record. */
  record?: CourseRecording;
};

export type CourseRecording = {
  /** The training step (block index) that asks for the recording. */
  step: number;
  /** True when this recording is the class assignment the student hands in. */
  assignment: boolean;
  goal: [number, number];
};

const recordingVerb = /\b(graba|grábate|grábala|grábalo|grábalas|grábalos)\b|grabad[oa]\)/i;
const reviewStep = /^\d+\.\s+\*\*(coach|observa|mira|revis|analiza|escucha|califica|compara)/i;
const isRecordingStep = (text: string) =>
  /^\d+\.\s/.test(text) &&
  (assignmentMark.test(text) || (recordingVerb.test(text) && !reviewStep.test(text)));
const assignmentMark = /es tu entrega/i;

/**
 * The recording length named in a step: "(60 s con cronómetro)", "(90 segundos)", "(2 min)",
 * "(2 a 3 min)". Longer minute counts ("(10 min)") are the time for the whole exercise, so the
 * campus limit of three minutes applies instead.
 */
export function recordingGoal(text: string): [number, number] {
  const fallback: [number, number] = [20, 180];
  const seconds = /(\d+)\s*(?:a\s*(\d+)\s*)?(?:s|segundos)\b/i.exec(text);
  if (seconds) {
    const high = Math.min(180, Number(seconds[2] ?? seconds[1]));
    const low = seconds[2] ? Number(seconds[1]) : Math.round(high * 0.8);
    return [Math.min(low, high), high];
  }
  const minutes = /(\d+)\s*(?:a\s*(\d+)\s*)?min\b/i.exec(text);
  if (minutes && Number(minutes[2] ?? minutes[1]) <= 3) {
    const high = Math.min(180, Number(minutes[2] ?? minutes[1]) * 60);
    const low = minutes[2] ? Number(minutes[1]) * 60 : Math.round(high * 0.8);
    return [Math.min(low, high), high];
  }
  return fallback;
}

/** Splits a reading slide after each step that asks to record and inserts the recorder there. */
function withRecordings(unit: CourseUnit, slides: CourseSlide[]): CourseSlide[] {
  if (unit.kind !== "session") return slides;
  const training = unit.blocks.findIndex(
    (block) => block.kind === "heading" && block.text === "Entrenamiento",
  );
  if (training < 0) return slides;
  let trainingEnd = unit.blocks.findIndex(
    (block, index) => index > training && block.kind === "heading",
  );
  if (trainingEnd < 0) trainingEnd = unit.blocks.length;
  const result: CourseSlide[] = [];
  for (const slide of slides) {
    if (slide.field || slide.quiz || slide.exam) {
      result.push(slide);
      continue;
    }
    let current: number[] = [];
    for (const index of slide.blocks) {
      current.push(index);
      const text = unit.blocks[index]?.text ?? "";
      if (
        index > training &&
        index < trainingEnd &&
        unit.blocks[index]?.kind === "paragraph" &&
        isRecordingStep(text)
      ) {
        result.push({ blocks: current });
        const assignment = assignmentMark.test(text) && !!unit.assignment;
        result.push({
          blocks: [],
          record: {
            step: index,
            assignment,
            goal:
              assignment && unit.assignment
                ? [unit.assignment.minSeconds, unit.assignment.maxSeconds]
                : recordingGoal(text),
          },
        });
        current = [];
      }
    }
    if (current.length) result.push({ blocks: current });
  }
  return result;
}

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

/** Characters of reading that fit comfortably on one slide. */
const slideBudget = 850;
/** Short lead-ins (a section title, a one-line instruction) travel with the activity that follows. */
const leadBudget = 240;
/** A section this short shares its slide with the section that follows. */
const shortSection = 420;
const optionPattern = /^([a-d])\) (.+)$/;
const answerPattern = /^Respuesta: ([a-d])\)? ?(.*)$/;

/** A paragraph written entirely in bold works as a subheading inside a section. */
export function isSubheading(text: string) {
  return /^\*\*[^*]+\*\*$/.test(text.trim());
}

function quizAt(
  unit: CourseUnit,
  index: number,
  anyKind = false,
): { quiz: CourseQuiz; end: number } | null {
  if (unit.kind !== "session" && !anyKind) return null;
  const question = unit.blocks[index];
  if (question?.kind !== "paragraph" || optionPattern.test(question.text)) return null;
  const options: CourseQuiz["options"] = [];
  let cursor = index + 1;
  for (; cursor < unit.blocks.length; cursor++) {
    const match = optionPattern.exec(unit.blocks[cursor].text);
    if (!match || unit.blocks[cursor].kind !== "paragraph") break;
    options.push({ letter: match[1], text: match[2] });
  }
  const answer = answerPattern.exec(unit.blocks[cursor]?.text ?? "");
  if (options.length < 2 || !answer || !options.some(({ letter }) => letter === answer[1]))
    return null;
  return {
    quiz: { question: question.text, options, answer: answer[1], explanation: answer[2].trim() },
    end: cursor,
  };
}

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
  const isTitleBlock = (item: number) =>
    unit.blocks[item].kind === "heading" || isSubheading(unit.blocks[item].text);
  const examplePattern = /^\*\*Ejemplo[^*]*\*\*/;
  const groupHasExample = (start: number) => {
    for (let next = start + 1; next < unit.blocks.length; next++) {
      const item = unit.blocks[next];
      if (item.kind === "heading" || isSubheading(item.text)) return false;
      if (examplePattern.test(item.text)) return true;
    }
    return false;
  };
  // Examples open on demand inside their card, so they take no room on the slide.
  const length = (blocks: number[]) =>
    blocks.reduce((total, index) => {
      const text = unit.blocks[index]?.text ?? "";
      return total + (examplePattern.test(text) ? 0 : text.length);
    }, 0);
  const onlyTitles = (blocks: number[]) =>
    blocks.every(
      (index) => unit.blocks[index].kind === "heading" || isSubheading(unit.blocks[index].text),
    );
  function flushReading() {
    if (!reading.length) return;
    // A short remainder (the last step of an exercise) joins the reading slide before it.
    const previous = slides.at(-1);
    if (
      previous &&
      !previous.field &&
      !previous.quiz &&
      !previous.exam &&
      length(reading) < 260 &&
      length(previous.blocks) + length(reading) <= slideBudget * 1.3 &&
      !reading.some((index) => unit.blocks[index].kind === "heading")
    )
      previous.blocks.push(...reading);
    else slides.push({ blocks: reading });
    reading = [];
  }
  /**
   * Titles right before an activity travel with it; so does a lone short instruction. Other
   * reading (the last step of an exercise, a list) stays on its own slide.
   */
  function takeLead() {
    const isTitle = (index: number) =>
      unit.blocks[index].kind === "heading" || isSubheading(unit.blocks[index].text);
    if (reading.length === 1 && length(reading) <= leadBudget) {
      const lead = reading;
      reading = [];
      return lead;
    }
    let split = reading.length;
    while (split > 0 && isTitle(reading[split - 1])) split--;
    const lead = reading.slice(split);
    reading = reading.slice(0, split);
    flushReading();
    return lead;
  }

  for (let index = 0; index < unit.blocks.length; index++) {
    const block = unit.blocks[index];
    if (
      !showFinalComparison &&
      unit.id === startingAssessmentUnit &&
      index >= finalComparisonStart &&
      index <= 15
    )
      continue;
    const kind = block.kind === "heading" ? examKind(block.text) : null;
    if (kind) {
      flushReading();
      const questions: CourseQuiz[] = [];
      const blocks = [index];
      let intro = "";
      let cursor = index + 1;
      while (cursor < unit.blocks.length && unit.blocks[cursor].kind !== "heading") {
        const found = quizAt(unit, cursor, true);
        if (found) {
          questions.push(found.quiz);
          for (let position = cursor; position <= found.end; position++) blocks.push(position);
          cursor = found.end + 1;
          continue;
        }
        if (!questions.length)
          intro = intro ? `${intro} ${unit.blocks[cursor].text}` : unit.blocks[cursor].text;
        blocks.push(cursor);
        cursor++;
      }
      if (questions.length) {
        slides.push({ blocks, exam: { kind, title: block.text, intro, questions } });
        index = cursor - 1;
        continue;
      }
    }
    const quiz = quizAt(unit, index);
    if (quiz) {
      const lead = takeLead();
      const blocks = [...lead];
      for (let position = index; position <= quiz.end; position++)
        if (!hidden.has(position)) blocks.push(position);
      slides.push({ blocks, quiz: quiz.quiz, lead });
      index = quiz.end;
      continue;
    }
    const fields = courseFields(unit, index);
    if (fields) {
      if (!fields.length) continue;
      const visible: CourseField[] = [];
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
        visible.push(updated);
      }
      if (!visible.length) continue;
      const lead = takeLead();
      visible.forEach((field, position) =>
        slides.push({
          blocks: position === 0 ? lead : [],
          field,
          lead: position === 0 ? lead : [],
        }),
      );
      continue;
    }
    if (
      block.text.startsWith("1 =") &&
      courseFields(unit, index - 2)?.some((field) => field.context === block.text)
    ) {
      continue;
    }
    if (hidden.has(index)) continue;
    const title = block.kind === "heading";
    const subtitle = !title && isSubheading(block.text);
    if (reading.length && !onlyTitles(reading)) {
      const full = length(reading) + block.text.length > slideBudget;
      // Short sections (a reflection, three objectives) share a slide with the next one.
      const crowded = length(reading) > shortSection;
      // Sections that each carry an example are shown together as explorable cards.
      const cards =
        (title || subtitle) &&
        reading.some((item) => examplePattern.test(unit.blocks[item].text)) &&
        groupHasExample(index);
      // A list never starts on a new slide without the sentence that introduces it
      // ("…tiene tres etapas:") and is not cut in the middle.
      // List items: "• …", "1. …" or a paragraph that opens with its bold name ("**A.** …").
      const bullet = (item: number) =>
        /^(•|\d+\.)\s|^\*\*[^*]+\*\*\s*\S/.test(unit.blocks[item].text.trim());
      const continuesList =
        !title &&
        !subtitle &&
        (bullet(index) || /:\s*$/.test(block.text)) &&
        (bullet(reading[reading.length - 1]) ||
          /:\s*$/.test(unit.blocks[reading[reading.length - 1]].text));
      if (full && continuesList && !cards) {
        let split = reading.length;
        while (split > 0 && bullet(reading[split - 1])) split--;
        if (split > 0 && /:\s*$/.test(unit.blocks[reading[split - 1]].text)) split--;
        while (split > 0 && isTitleBlock(reading[split - 1])) split--;
        if (split > 0) {
          const tail = reading.slice(split);
          reading = reading.slice(0, split);
          flushReading();
          reading = tail;
        } else if (length(reading) + block.text.length > slideBudget * 1.8) flushReading();
      } else if (
        !cards &&
        ((title && crowded) || (subtitle && length(reading) > leadBudget) || full)
      ) {
        // A slide never ends on a section title: the title moves with its content.
        let keep = reading.length;
        while (keep > 1 && isTitleBlock(reading[keep - 1])) keep--;
        const tail = reading.slice(keep);
        reading = reading.slice(0, keep);
        flushReading();
        reading = tail;
      }
    }
    reading.push(index);
  }
  flushReading();
  // A short closing paragraph joins the reading slide before it.
  const last = slides.at(-1);
  const previous = slides.at(-2);
  if (
    last &&
    previous &&
    !last.field &&
    !last.quiz &&
    !last.exam &&
    !previous.field &&
    !previous.quiz &&
    !previous.exam &&
    length(last.blocks) < 160 &&
    length(previous.blocks) + length(last.blocks) <= slideBudget * 1.3 &&
    !last.blocks.some((index) => unit.blocks[index].kind === "heading")
  ) {
    previous.blocks.push(...slides.pop()!.blocks);
  }
  for (const edit of unitEdits.values()) {
    if (!edit.hidden && edit.field_key.startsWith("custom:")) {
      slides.push({
        blocks: [],
        field: applyEdit({ key: edit.field_key, label: edit.label, type: "textarea" }, edit),
      });
    }
  }
  return slides.length ? withRecordings(unit, slides) : [{ blocks: [] }];
}
