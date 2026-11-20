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
