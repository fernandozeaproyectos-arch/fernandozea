import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";
import { academyCoursePath, academyCourses } from "../../src/lib/academy-courses";

// Every public course page must be in the static sitemap so search engines can find it.
describe("sitemap.xml", () => {
  const sitemap = readFileSync(new URL("../../public/sitemap.xml", import.meta.url), "utf8");
  test.each(academyCourses.map((course) => academyCoursePath(course.slug)))(
    "incluye %s",
    (path) => {
      expect(sitemap).toContain(`<loc>https://fernandozea.com${path}</loc>`);
    },
  );
});
