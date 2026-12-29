import { expect, test } from "bun:test";
import { courseFields, courseSlides } from "../../src/components/campus/course-fields";
import type { Course } from "../../src/components/campus/types";
import manual from "../course/manual.json";

const course = manual as Course;

test("each question and exercise in the official manual has its own activity slide", () => {
  const keys = new Set<string>();

  for (const unit of course.units) {
    const slides = courseSlides(unit);
    for (const [index, block] of unit.blocks.entries()) {
      const questions = block.text.match(/¿[^?]+\\?/g) ?? [];
      // This question is an example of an opening, quoted in the teaching text.
      if (unit.id === "intro-6" && index === 9) {
        expect(courseFields(unit, index)).toBeNull();
        continue;
      }
      if (block.kind !== "prompt" && !questions.length) continue;
      const fields = courseFields(unit, index) ?? [];
      expect(fields.length).toBeGreaterThanOrEqual(Math.max(1, questions.length));
      for (const field of fields) {
        expect(slides.filter((slide) => slide.field?.key === field.key)).toHaveLength(1);
      }
    }
    for (const { field } of slides) {
      if (!field) continue;
      expect(keys.has(field.key)).toBe(false);
      keys.add(field.key);
    }
  }

  const assessment = course.units.find(({ id }) => id === "intro-3")!;
  const ratings = courseSlides(assessment).filter(({ field }) => field?.options?.length === 10);
  expect(ratings).toHaveLength(4);
  expect(ratings[0].field?.context).toContain("10 =");
  const openings = course.units.find(({ id }) => id === "clase-05")!;
  expect(courseFields(openings, 6)).toHaveLength(5);
});

test("the initial assessment hides the final comparison until course completion", () => {
  const assessment = course.units.find(({ id }) => id === "intro-3")!;
  const initial = courseSlides(assessment, [], false);
  const complete = courseSlides(assessment, [], true);
  const fieldKeys = (slides: typeof initial) =>
    slides.flatMap(({ field }) => (field ? [field.key] : []));

  expect(fieldKeys(initial)).toEqual(["intro-3:1", "intro-3:4", "intro-3:7", "intro-3:8"]);
  expect(initial.flatMap(({ blocks }) => blocks)).not.toContain(11);
  expect(fieldKeys(complete)).toEqual([...fieldKeys(initial), "intro-3:12", "intro-3:14"]);
  expect(complete.flatMap(({ blocks }) => blocks)).toContain(11);
});

test("prepared classes group by section, keep lead-ins with activities and grade the exams", () => {
  for (const slug of [
    "certamen-de-belleza",
    "habla-con-impacto",
    "comunicacion-que-conecta",
    "el-arte-de-convencer",
    "comunica-como-lider",
    "comunicacion-que-vende",
  ]) {
    const prepared = require(`../cursos/${slug}/manual.json`) as {
      units: (Course["units"][number] & { quiz: unknown[] })[];
    };
    for (const unit of prepared.units) {
      const slides = courseSlides({ ...unit, sourcePages: [] });
      // Every reading block stays reachable for the reading editor.
      const shown = new Set(slides.flatMap(({ blocks }) => blocks));
      unit.blocks.forEach((_, index) => {
        if (!courseFields(unit, index)?.length) expect(shown.has(index)).toBe(true);
      });
      // Only classes 6 and 12 carry a graded exam, with all their questions in one slide.
      const exams = slides.filter(({ exam }) => exam);
      expect(exams).toHaveLength(unit.quiz.length ? 1 : 0);
      if (exams[0]) expect(exams[0].exam!.questions).toHaveLength(unit.quiz.length);
      expect(slides.filter(({ quiz }) => quiz)).toHaveLength(0);
      // No slide is only a title.
      for (const { blocks, field, quiz, exam, record } of slides)
        if (!field && !quiz && !exam && !record)
          expect(blocks.some((index) => unit.blocks[index].kind !== "heading")).toBe(true);
      // Every slide that asks to record is followed by the recorder; one of them is the assignment.
      slides.forEach((slide, position) => {
        if (!slide.record) return;
        expect(slides[position - 1].blocks.at(-1)).toBe(slide.record.step);
      });
      if (unit.assignment)
        expect(slides.filter(({ record }) => record?.assignment)).toHaveLength(1);
      expect(slides.length).toBeLessThanOrEqual(34);
      // Pageant-only exercises keyed by position never reach other courses.
      for (const { field } of slides) expect(field?.label ?? "").not.toContain("¿Qué es el éxito?");
    }
  }
});
