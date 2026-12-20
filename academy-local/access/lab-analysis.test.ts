import { afterEach, expect, test } from "bun:test";
import { readAnalysis, labAction } from "../../src/lib/campus-lab";
import {
  draftLabAnalysis,
  normalizeAnalysis,
  readAnalyses,
  withAnalyses,
  writeAnalysis,
} from "../../src/lib/lab-analysis.server";

const model = {
  verdict: "Apertura magistral con una pregunta.",
  summary: "Discurso de graduación con tres historias.",
  scores: [
    { criterion: "Estructura", score: 5, comment: "Anuncia tres historias y cumple." },
    { criterion: "Lenguaje corporal y mirada", score: 4, comment: "Mira al público." },
    { criterion: "Inventado", score: 3, comment: "x" },
    { criterion: "Voz y pausas", score: 9, comment: "fuera de rango" },
  ],
  moments: [
    { seconds: 900, kind: "mejora", note: "Fuera del fragmento" },
    { seconds: 75, kind: "fortaleza", note: "Anuncia la estructura" },
    { seconds: 30, kind: "otra", note: "Pregunta inicial" },
  ],
  imitate: ["Anunciar la estructura", "", 3],
  avoid: ["Leer sin levantar la vista"],
  exercise: "Graba una apertura con una pregunta.",
};
const video = {
  youtube_id: "UF8uR6Z6KLc",
  title: "Discurso",
  start_seconds: 10,
  end_seconds: 600,
  description: "",
};
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("normalizes a model answer to the stored format and the video's fragment", () => {
  const video = normalizeAnalysis(model, "video", { start: 10, end: 600 })!;
  expect(video.scores.map(({ criterion }) => criterion)).toEqual([
    "Estructura",
    "Lenguaje corporal y mirada",
  ]);
  expect(video.moments.map(({ seconds, kind }) => [seconds, kind])).toEqual([
    [30, "fortaleza"],
    [75, "fortaleza"],
  ]);
  expect(video.imitate).toEqual(["Anunciar la estructura"]);
  // Without the image, body language is never scored.
  const transcript = normalizeAnalysis(model, "transcript", { start: null, end: null })!;
  expect(transcript.scores.map(({ criterion }) => criterion)).toEqual(["Estructura"]);
  expect(transcript.basis).toBe("transcript");
  expect(
    normalizeAnalysis({ ...model, verdict: "" }, "video", { start: null, end: null }),
  ).toBeNull();
  expect(readAnalysis(video)).toEqual(video);
  expect(readAnalysis({})).toBeNull();
});

test("tries the video first and falls back to the pasted transcript", async () => {
  const bodies: { messages: { content: unknown }[] }[] = [];
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    bodies.push(body);
    const withVideo = JSON.stringify(body.messages[1].content).includes("video_url");
    return withVideo
      ? new Response("video input not supported", { status: 400 })
      : Response.json({ choices: [{ message: { content: JSON.stringify(model) } }] });
  }) as typeof fetch;
  const result = await draftLabAnalysis(
    video,
    { transcript: "0:10 Hola a todos", notes: "" },
    { LOVABLE_API_KEY: "key" },
  );
  expect(bodies).toHaveLength(2);
  expect(result.ok && result.analysis.basis).toBe("transcript");

  const withoutTranscript = await draftLabAnalysis(
    video,
    { transcript: "", notes: "" },
    { LOVABLE_API_KEY: "key" },
  );
  expect(withoutTranscript).toEqual({ ok: false, status: 422, error: "lab-analysis-video" });
});

test("uses the video when the model can watch it and reports quota errors", async () => {
  globalThis.fetch = (async () =>
    Response.json({ choices: [{ message: { content: JSON.stringify(model) } }] })) as typeof fetch;
  const result = await draftLabAnalysis(
    video,
    { transcript: "", notes: "" },
    { LOVABLE_API_KEY: "k" },
  );
  expect(result.ok && result.analysis.basis).toBe("video");
  globalThis.fetch = (async () => new Response("", { status: 429 })) as typeof fetch;
  expect(
    await draftLabAnalysis(video, { transcript: "", notes: "" }, { LOVABLE_API_KEY: "k" }),
  ).toEqual({ ok: false, status: 429, error: "lab-analysis-busy" });
  expect(await draftLabAnalysis(video, { transcript: "", notes: "" }, {})).toEqual({
    ok: false,
    status: 503,
    error: "lab-analysis-config",
  });
});

test("analysis actions are validated before reaching the database", () => {
  const id = "00000000-0000-0000-0000-000000000001";
  const analysis = normalizeAnalysis(model, "video", { start: null, end: null });
  expect(
    labAction.safeParse({ action: "analysis", video_id: id, analysis, publish: true }).success,
  ).toBe(true);
  expect(
    labAction.safeParse({
      action: "analysis",
      video_id: id,
      analysis: { ...analysis, scores: [{ criterion: "Otro", score: 3, comment: "" }] },
      publish: true,
    }).success,
  ).toBe(false);
  expect(
    labAction.safeParse({ action: "analysis-draft", video_id: id, transcript: "", notes: "" })
      .success,
  ).toBe(true);
});

test("analyses are stored in one private file and students only get published ones", async () => {
  const files = new Map<string, string>();
  const calls: { path: string; method: string; headers: Record<string, string> }[] = [];
  const upstream = async (path: string, _key: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    calls.push({ path, method, headers: (init.headers ?? {}) as Record<string, string> });
    const name = path.replace("/authenticated/", "/");
    if (method === "POST") {
      files.set(name, String(init.body));
      return Response.json({ Key: name });
    }
    const body = files.get(name);
    return body ? new Response(body) : Response.json({ error: "not_found" }, { status: 400 });
  };
  const program = "00000000-0000-0000-0000-000000000011";
  const draftId = "00000000-0000-0000-0000-000000000041";
  const publishedId = "00000000-0000-0000-0000-000000000042";
  expect(await readAnalyses(upstream, "service", program)).toEqual({});
  const analysis = normalizeAnalysis(model, "video", { start: null, end: null })!;
  await writeAnalysis(upstream, "service", program, draftId, { analysis, published: false });
  await writeAnalysis(upstream, "service", program, publishedId, { analysis, published: true });
  expect(calls.at(-1)?.path).toBe(
    `/storage/v1/object/academy-private/lab-analysis/${program}.json`,
  );
  expect(calls.at(-1)?.headers["x-upsert"]).toBe("true");
  expect(calls.at(-1)?.headers.Authorization).toBe("Bearer service");
  const stored = await readAnalyses(upstream, "service", program);
  expect(Object.keys(stored).sort()).toEqual([draftId, publishedId]);

  const videos = [
    { id: draftId },
    { id: publishedId },
    { id: "00000000-0000-0000-0000-000000000043" },
  ];
  const student = withAnalyses(videos, stored, false);
  expect(student.map((video) => "analysis" in video)).toEqual([false, true, false]);
  const admin = withAnalyses(videos, stored, true);
  expect(admin.map((video) => video.analysis_published)).toEqual([false, true, undefined]);
});
