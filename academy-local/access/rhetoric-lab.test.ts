import { expect, test } from "bun:test";
import lab from "../retorica/laboratorio.json";
import {
  avoidedWords,
  contentKinds,
  contentSchemas,
  dailySession,
  mergeContent,
  resourceState,
  type ContentKind,
  type LabContent,
  type ProgressRow,
} from "../../src/lib/rhetoric";
import { checkContentItems, rhetoricAction } from "../../src/lib/rhetoric.server";

const content = lab as unknown as LabContent;
const row = (over: Partial<ProgressRow>): ProgressRow => ({
  resource_id: "antitesis",
  explored_at: null,
  identify_ok: 0,
  identify_total: 0,
  written: 0,
  oral: 0,
  applied_days: 0,
  applied_last: null,
  mastery_days: 0,
  mastery_last: null,
  teacher_level: null,
  teacher_at: null,
  box: 0,
  due_on: null,
  last_practiced_at: null,
  ...over,
});

test("the compiled content meets the minimum inventory", () => {
  const r = content.resources;
  expect(r.length).toBe(56);
  expect(new Set(r.map((x) => x.id)).size).toBe(56);
  expect(r.reduce((s, x) => s + x.examples.length, 0)).toBeGreaterThanOrEqual(280);
  expect(r.reduce((s, x) => s + x.identify.length, 0)).toBeGreaterThanOrEqual(168);
  expect(r.reduce((s, x) => s + x.practice.length, 0)).toBeGreaterThanOrEqual(168);
  expect(r.reduce((s, x) => s + x.oral.length, 0)).toBeGreaterThanOrEqual(168);
  expect(content.topics.length).toBeGreaterThanOrEqual(150);
  expect(content.pressure.length).toBeGreaterThanOrEqual(150);
  expect(content.arguments.length).toBeGreaterThanOrEqual(60);
  expect(content.combinations.length).toBeGreaterThanOrEqual(50);
  expect(content.speeches.length).toBeGreaterThanOrEqual(30);
});

test("every content item passes the same schema the admin panel uses", () => {
  for (const [kind, key] of Object.entries(contentKinds) as [ContentKind, keyof LabContent][]) {
    for (const item of content[key] as unknown[]) {
      const parsed = contentSchemas[kind].safeParse(item);
      if (!parsed.success)
        throw new Error(`${kind} ${(item as { id: string }).id}: ${parsed.error.message}`);
    }
  }
});

test("the laboratory never uses the avoided word", () => {
  expect(avoidedWords.test(JSON.stringify(content))).toBe(false);
});

test("cross references point to existing resources", () => {
  const ids = new Set(content.resources.map((r) => r.id));
  for (const r of content.resources) {
    for (const id of [...r.combinesWith, ...r.differences.map((d) => d.vs)])
      expect(ids.has(id)).toBe(true);
    for (const item of r.identify)
      for (const answer of item.answers) expect(answer).toBeLessThan(item.options.length);
  }
  for (const c of content.combinations)
    for (const id of c.resources) expect(ids.has(id)).toBe(true);
  for (const f of content.fragments) for (const id of f.resources) expect(ids.has(id)).toBe(true);
});

test("states need real practice, not just completed activities", () => {
  expect(resourceState(undefined).state).toBe(1);
  expect(resourceState(row({ explored_at: "2026-12-01" })).state).toBe(2);
  // Many answers but low accuracy do not identify the resource.
  expect(resourceState(row({ explored_at: "x", identify_ok: 3, identify_total: 10 })).state).toBe(
    2,
  );
  expect(resourceState(row({ explored_at: "x", identify_ok: 3, identify_total: 4 })).state).toBe(3);
  const practiced = { explored_at: "x", identify_ok: 3, identify_total: 3, written: 2, oral: 1 };
  expect(resourceState(row(practiced)).state).toBe(4);
  // Lots of oral practice without demonstrated application stays at «Practicado».
  expect(resourceState(row({ ...practiced, oral: 40 })).state).toBe(4);
  expect(resourceState(row({ ...practiced, applied_days: 2 })).state).toBe(5);
  expect(resourceState(row({ ...practiced, teacher_level: 5 })).validatedBy).toBe("instructor");
  expect(resourceState(row({ ...practiced, applied_days: 2, mastery_days: 2 })).state).toBe(6);
  expect(resourceState(row({ ...practiced, teacher_level: 6 })).state).toBe(6);
});

test("admin overrides replace, hide and add content", () => {
  const first = content.topics[0];
  const merged = mergeContent(content, [
    { id: first.id, kind: "tema", active: false, data: {} },
    {
      id: "tema-nuevo",
      kind: "tema",
      active: true,
      data: { id: "tema-nuevo", topic: "Un tema nuevo", profiles: ["general"] },
    },
  ]);
  expect(merged.topics.some((t) => t.id === first.id)).toBe(false);
  expect(merged.topics.some((t) => t.id === "tema-nuevo")).toBe(true);
  expect(merged.resources.length).toBe(56);
});

test("panel content is validated before saving", () => {
  expect(
    checkContentItems([{ id: "tema-x", kind: "tema", active: true, data: { topic: "" } }], content)
      .ok,
  ).toBe(false);
  expect(
    checkContentItems(
      [{ id: content.topics[0].id, kind: "tema", active: false, data: {} }],
      content,
    ).ok,
  ).toBe(true);
  const edited = checkContentItems(
    [{ id: "antitesis", kind: "recurso", active: true, data: { name: "Antítesis (editada)" } }],
    content,
  );
  expect(edited.ok).toBe(true);
});

test("the daily challenge fits the chosen time and respects manual choices", () => {
  for (const minutes of [5, 10, 15, 20] as const) {
    const steps = dailySession(minutes, content, [], `seed-${minutes}`);
    expect(steps.length).toBeGreaterThanOrEqual({ 5: 4, 10: 7, 15: 9, 20: 12 }[minutes]);
    expect(steps.some((s) => s.kind === "oral")).toBe(true);
  }
  const chosen = dailySession(10, content, [], "seed", ["metafora", "anafora"]);
  for (const step of chosen)
    if ("resource" in step) expect(["metafora", "anafora"]).toContain(step.resource);
  expect(dailySession(10, content, [], "same")).toEqual(dailySession(10, content, [], "same"));
});

test("activity input is checked", () => {
  expect(
    rhetoricAction.safeParse({ action: "record", kind: "ruleta", resources: [], seconds: 30 })
      .success,
  ).toBe(true);
  expect(
    rhetoricAction.safeParse({ action: "record", kind: "otro", resources: [], seconds: 30 })
      .success,
  ).toBe(false);
  expect(
    rhetoricAction.safeParse({
      action: "record",
      kind: "ruleta",
      resources: [],
      seconds: 30,
      scores: [5, 1, 1, 1],
    }).success,
  ).toBe(false);
  expect(
    rhetoricAction.safeParse({
      action: "review",
      activity: crypto.randomUUID(),
      scores: [1, 2],
      feedback: "",
    }).success,
  ).toBe(false);
});

test("the laboratory opens with the first payment, the Club or staff roles", async () => {
  const { trainingAccess } = await import("../../src/lib/rhetoric.server");
  const reply = (status: number, body: unknown) => Response.json(body, { status });
  const rpcFor =
    (answers: Record<string, unknown>) =>
    async (name: string): Promise<Response> =>
      name in answers
        ? Response.json(answers[name])
        : Response.json({ code: "42501" }, { status: 403 });
  const base = {
    academy_my_lessons: [],
    academy_can_access_program: false,
    academy_is_admin: false,
  };
  const check = async (
    answers: Record<string, unknown>,
    club: string | null = "club",
    staff = false,
  ) =>
    (await trainingAccess(rpcFor({ ...base, ...answers }), reply, "program", club, { staff }))
      ?.status ?? 200;
  expect(await check({})).toBe(403);
  expect(await check({ academy_my_lessons: [1] })).toBe(200);
  expect(await check({ academy_can_access_program: true })).toBe(200);
  expect(await check({ academy_can_access_program: true }, null)).toBe(403);
  expect(await check({ academy_is_admin: true })).toBe(200);
  // Instructors may load the content for the panel, but not train.
  expect(await check({ academy_admin_rhetoric_assignments: [] }, "club", true)).toBe(200);
  expect(await check({ academy_admin_rhetoric_assignments: [] }, "club", false)).toBe(403);
  const locked = await trainingAccess(rpcFor(base), reply, "program", null);
  expect(await locked!.json()).toEqual({ error: "locked" });
});
