import { afterEach, expect, test } from "bun:test";
import { handleFinalExam } from "../../src/lib/final-exam.server";
import {
  approvedDictamen,
  baselineFrom,
  buildDictamen,
  examSampleRate,
  meetsDiploma,
  type ExamModelResult,
} from "../../src/lib/final-exam";

const program = "00000000-0000-4000-8000-000000000011";
const student = "00000000-0000-4000-8000-000000000001";
const attempt = "00000000-0000-4000-8000-0000000000aa";
const origin = "https://fernandozea.test";
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function wav(rate = examSampleRate) {
  const bytes = new Uint8Array(4000);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) =>
    [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  text(0, "RIFF");
  text(8, "WAVE");
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  return Buffer.from(bytes).toString("base64");
}

const model: ExamModelResult = {
  speech_detected: true,
  transcript: "Hola a todos, este, hoy les quiero hablar de la confianza. ".repeat(40),
  fillers: [
    { word: "Este", count: 6 },
    { word: "este", count: 4 },
  ],
  criteria: [4, 4, 3, 4, 5].map((score) => ({ score, evidence: "Cita", comment: "Comentario" })),
  moments: [
    { time: "4:05", kind: "acierto", note: "Pausa antes del dato." },
    { time: "0:12", kind: "acierto", note: "Abre con una pregunta." },
  ],
  central_message: { summary: "La confianza se entrena.", comment: "Claro." },
  structure: {
    opening: { score: 4, comment: "" },
    development: { score: 3, comment: "" },
    closing: { score: 4, comment: "" },
  },
  strengths: ["Uno", "Dos", "Tres"],
  improvements: ["Uno", "Dos"],
  summary: "Buen trabajo.",
};

const request = (body: unknown) =>
  new Request(`${origin}/api/campus/exam`, {
    method: "POST",
    headers: { "Content-Type": "application/json", origin },
    body: JSON.stringify(body),
  });
const reply = (status: number, body: unknown) => Response.json(body, { status });
const draftBody = {
  action: "draft",
  consent: true,
  attempt,
  durationSeconds: 300,
  speakingSeconds: 250,
  pauses: 40,
  longPauses: 3,
  longestPause: 2.5,
  wavBase64: wav(),
};

function deps(options: { owner?: string; existing?: boolean; saved?: unknown[] } = {}) {
  const calls: string[] = [];
  return {
    calls,
    deps: {
      programId: program,
      reply,
      publicKey: "public",
      sessionToken: "token",
      bindings: { LOVABLE_API_KEY: "ai", SUPABASE_SERVICE_ROLE_KEY: "service" },
      rpc: async (name: string) => {
        calls.push(name);
        if (name === "academy_practice_history")
          return Response.json([
            { id: attempt, student_id: options.owner ?? student, submitted_at: "2027-02-01" },
          ]);
        if (name === "academy_coach_history")
          return Response.json([
            {
              id: "x",
              lesson: 3,
              prompt: null,
              completed_at: "2027-01-20T00:00:00Z",
              report: { wordsPerMinute: 150, fillersPerMinute: 4, longPauses: 0 },
            },
            {
              id: "y",
              lesson: 1,
              prompt: null,
              completed_at: "2027-01-10T00:00:00Z",
              report: { wordsPerMinute: 170, fillersPerMinute: 6.5, longPauses: 1 },
            },
          ]);
        if (name === "academy_admin_final_approve") return new Response(null, { status: 204 });
        return Response.json([]);
      },
      upstream: async (path: string, _key: string, init: RequestInit = {}) => {
        calls.push(`${init.method ?? "GET"} ${path.split("?")[0]}`);
        if (path.startsWith("/auth/v1/user")) return Response.json({ id: student });
        if (path.startsWith("/rest/v1/academy_final_reviews") && init.method === "POST") {
          options.saved?.push(JSON.parse(String(init.body)));
          return new Response(null, { status: 201 });
        }
        if (path.startsWith("/rest/v1/academy_final_reviews"))
          return Response.json(options.existing ? [{ attempt_id: attempt }] : []);
        if (path.includes("/storage/v1/object/"))
          return Response.json({
            [student]: { course: "habla-con-impacto", updated_at: "2027-01-01T00:00:00Z" },
          });
        return new Response(null, { status: 404 });
      },
    },
  };
}

function mockModel(result: unknown = model) {
  const sent: unknown[] = [];
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    sent.push(JSON.parse(String(init.body)));
    return Response.json({ choices: [{ message: { content: JSON.stringify(result) } }] });
  }) as unknown as typeof fetch;
  return sent;
}

test("the diploma asks for an average of 3.5 with no criterion below 3", () => {
  expect(meetsDiploma([4, 4, 3, 4, 5])).toEqual({ average: 4, meets: true });
  expect(meetsDiploma([5, 5, 2, 5, 5]).meets).toBe(false);
  expect(meetsDiploma([3, 3, 4, 3, 4])).toEqual({ average: 3.4, meets: false });
});

test("the dictamen computes its numbers and compares with class 1", () => {
  const baseline = baselineFrom([
    {
      id: "a",
      lesson: 4,
      prompt: null,
      completed_at: "2027-01-01T00:00:00Z",
      report: { wordsPerMinute: 120, fillersPerMinute: 1, longPauses: 0 } as never,
    },
    {
      id: "b",
      lesson: 1,
      prompt: null,
      completed_at: "2027-01-05T00:00:00Z",
      report: { wordsPerMinute: 170, fillersPerMinute: 6.5, longPauses: 1 } as never,
    },
  ]);
  expect(baseline?.lesson).toBe(1);
  const dictamen = buildDictamen(draftBody, model, {
    course: "Habla con Impacto",
    prompt: "P",
    baseline,
  });
  expect(dictamen.criteria.map(({ criterion }) => criterion)[0]).toBe("Claridad de idea");
  expect(dictamen.fillers).toEqual([{ word: "este", count: 10 }]);
  expect(dictamen.fillersPerMinute).toBe(2);
  expect(dictamen.moments.map(({ time }) => time)).toEqual(["0:12", "4:05"]);
  expect(dictamen.meetsDiploma).toBe(true);
  expect(dictamen.source).toBe("coach");
});

test("the instructor's scores and words replace the Coach's when approving", () => {
  const draft = buildDictamen(draftBody, model, { course: "C", prompt: "P", baseline: null });
  const approved = approvedDictamen(
    {
      action: "approve",
      attempt,
      scores: [3, 3, 2, 4, 4],
      feedback: "Mi dictamen",
      dictamen: draft,
    },
    {},
  );
  expect(approved.criteria.map(({ score }) => score)).toEqual([3, 3, 2, 4, 4]);
  expect(approved.summary).toBe("Mi dictamen");
  expect(approved.meetsDiploma).toBe(false);
  expect(approved.moments).toHaveLength(2);
  const manual = approvedDictamen(
    {
      action: "approve",
      attempt,
      scores: [4, 4, 4, 4, 4],
      feedback: "Sin borrador",
      dictamen: null,
    },
    {},
  );
  expect(manual.source).toBe("instructor");
});

test("the student's own submitted exam gets a draft that the student never receives", async () => {
  const saved: unknown[] = [];
  const sent = mockModel();
  const { deps: d } = deps({ saved });
  const response = await handleFinalExam(
    request(draftBody),
    new URL(`${origin}/api/campus/exam`),
    d,
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(saved).toHaveLength(1);
  const row = saved[0] as {
    attempt_id: string;
    draft: { course: string; baseline: { lesson: number } };
  };
  expect(row.attempt_id).toBe(attempt);
  expect(row.draft.course).toBe("Habla con Impacto");
  expect(row.draft.baseline.lesson).toBe(1);
  const prompt = JSON.stringify(sent[0]);
  expect(prompt).toContain("Examen final");
  expect(prompt).toContain("input_audio");
});

test("no draft for someone else's exam, a second draft or other audio", async () => {
  mockModel();
  const url = new URL(`${origin}/api/campus/exam`);
  expect(
    (await handleFinalExam(request(draftBody), url, deps({ owner: attempt }).deps)).status,
  ).toBe(403);
  expect(
    (await handleFinalExam(request(draftBody), url, deps({ existing: true }).deps)).status,
  ).toBe(409);
  const wrongRate = { ...draftBody, wavBase64: wav(16000) };
  expect((await handleFinalExam(request(wrongRate), url, deps().deps)).status).toBe(400);
  expect(
    (await handleFinalExam(request({ ...draftBody, consent: false }), url, deps().deps)).status,
  ).toBe(400);
});

test("a silent take or a broken answer from the model saves nothing", async () => {
  const url = new URL(`${origin}/api/campus/exam`);
  for (const result of [
    { ...model, speech_detected: false },
    { ...model, criteria: [] },
  ]) {
    mockModel(result);
    const saved: unknown[] = [];
    const response = await handleFinalExam(request(draftBody), url, deps({ saved }).deps);
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(saved).toHaveLength(0);
  }
});

test("approving publishes the instructor's dictamen through the admin function", async () => {
  const { deps: d, calls } = deps();
  const response = await handleFinalExam(
    request({
      action: "approve",
      attempt,
      scores: [4, 4, 4, 4, 4],
      feedback: "Aprobado",
      dictamen: null,
    }),
    new URL(`${origin}/api/campus/exam`),
    d,
  );
  expect(response.status).toBe(200);
  expect(calls).toContain("academy_admin_final_approve");
  expect(((await response.json()) as { dictamen: { summary: string } }).dictamen.summary).toBe(
    "Aprobado",
  );
});
