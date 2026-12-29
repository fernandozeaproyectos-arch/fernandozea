import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Every endpoint the campus handler serves must be routed to it by the worker, or it answers 404.
test("the worker routes every campus endpoint to the campus handler", () => {
  const handler = readFileSync(new URL("../../src/lib/campus.server.ts", import.meta.url), "utf8");
  const worker = readFileSync(new URL("../../src/server.ts", import.meta.url), "utf8");
  const endpoints = [...handler.matchAll(/endpoint === "(\/api\/campus\/[a-z-]+)"/g)].map(
    ([, path]) => path,
  );
  expect(endpoints).toContain("/api/campus/exam");
  for (const path of new Set(endpoints)) expect(worker).toContain(`"${path}"`);
});
