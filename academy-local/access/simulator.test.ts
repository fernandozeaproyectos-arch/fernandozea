import { expect, test } from "bun:test";
import { encodeWav } from "../../src/lib/coach-audio";
import { previewCourseSlugs } from "../../src/lib/campus-preview-courses";
import { simulatorScenarios, scenariosFor } from "../../src/lib/simulator-scenarios";
import { handleSimulator, sign } from "../../src/lib/simulator.server";

const PROGRAM = "11111111-1111-4111-8111-111111111111";
const STUDENT = "22222222-2222-4222-8222-222222222222";
const SESSION = "33333333-3333-4333-8333-333333333333";
const SECRET = "service-role-key-for-tests";

test("each of the six courses has two complete scenarios", () => {
  for (const course of previewCourseSlugs) {
    const scenarios = scenariosFor(course);
    expect(scenarios).toHaveLength(2);
    for (const item of scenarios) {
      expect(item.criteria).toHaveLength(4);
      expect(item.openings.length).toBeGreaterThan(0);
      expect(item.turns).toBeGreaterThanOrEqual(2);
      expect(item.turns).toBeLessThanOrEqual(4);
      expect(item.brief.length).toBeGreaterThan(60);
    }
  }
  expect(new Set(simulatorScenarios.map(({ id }) => id)).size).toBe(simulatorScenarios.length);
});

const wav = () => {
  const samples = new Float32Array(16000 * 3);
  let binary = "";
  for (const byte of encodeWav(samples, 16000)) binary += String.fromCharCode(byte);
  return btoa(binary);
};

function setup(
  options: { admin?: boolean; assigned?: string; rpcFail?: Record<string, unknown> } = {},
) {
  const calls: { rpc: string[]; model: unknown[]; tts: number } = { rpc: [], model: [], tts: 0 };
  let modelReply: unknown = {};
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  const deps = {
    programId: PROGRAM,
    publicKey: "public",
    sessionToken: "token",
    bindings: { LOVABLE_API_KEY: "key", SUPABASE_SERVICE_ROLE_KEY: SECRET },
    reply: json,
    rpc: async (name: string, args: Record<string, unknown>) => {
      calls.rpc.push(name);
      if (options.rpcFail?.[name]) return json(400, options.rpcFail[name]);
      if (name === "academy_is_admin") return json(200, !!options.admin);
      if (name === "academy_simulator_start") return json(200, SESSION);
      if (name === "academy_simulator_turn") return json(200, 1);
      if (name === "academy_simulator_check") return json(200, 4);
      if (name === "academy_simulator_complete") {
        expect(args.target_session).toBe(SESSION);
        return json(200, null);
      }
      return json(200, null);
    },
    upstream: async (path: string) => {
      if (path === "/auth/v1/user") return json(200, { id: STUDENT });
      if (path.includes("course-assignments"))
        return options.assigned
          ? json(200, { [STUDENT]: { course: options.assigned, updated_at: "2026-12-01" } })
          : new Response("", { status: 404 });
      return new Response("", { status: 404 }); // no stored voice clip
    },
    fetcher: (async (url: string, init?: RequestInit) => {
      if (String(url).endsWith("/audio/speech")) {
        calls.tts++;
        return new Response(new Uint8Array(4000).fill(255), {
          status: 200,
          headers: { "Content-Type": "audio/mpeg" },
        });
      }
      calls.model.push(JSON.parse(String(init?.body)));
      return json(200, { choices: [{ message: { content: JSON.stringify(modelReply) } }] });
    }) as typeof fetch,
  };
  const post = (body: unknown) =>
    handleSimulator(
      new Request("https://fernandozea.com/api/campus/simulador", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
      new URL("https://fernandozea.com/api/campus/simulador"),
      deps,
    );
  return { calls, post, setModel: (value: unknown) => (modelReply = value) };
}

test("a student starts only the scenarios of their own course", async () => {
  const other = setup({ assigned: "habla-con-impacto" });
  const denied = await other.post({
    action: "start",
    scenario: "entrevista-jurado",
    course: "certamen-de-belleza",
  });
  expect(denied.status).toBe(403);
  expect(other.calls.rpc).not.toContain("academy_simulator_start");
  // Without an assignment the student keeps the default course (certámenes).
  const own = setup();
  const started = await own.post({
    action: "start",
    scenario: "entrevista-jurado",
    course: "certamen-de-belleza",
  });
  expect(started.status).toBe(200);
  const body = await started.json();
  expect(body.session).toBe(SESSION);
  expect(body.audio).toStartWith("data:audio/mpeg;base64,");
  expect(body.personaSig).toBe(await sign(SECRET, [SESSION, "persona", "0", body.persona]));
  // Scenario and course must match.
  const mismatch = await own.post({
    action: "start",
    scenario: "entrevista-jurado",
    course: "habla-con-impacto",
  });
  expect(mismatch.status).toBe(400);
  // Administrators can open any course.
  const admin = setup({ admin: true, assigned: "habla-con-impacto" });
  expect(
    (
      await admin.post({
        action: "start",
        scenario: "objeciones-cliente",
        course: "comunicacion-que-vende",
      })
    ).status,
  ).toBe(200);
});

test("the monthly limit answers with its own message", async () => {
  const limited = setup({ rpcFail: { academy_simulator_start: { code: "54000" } } });
  const response = await limited.post({
    action: "start",
    scenario: "entrevista-jurado",
    course: "certamen-de-belleza",
  });
  expect(response.status).toBe(429);
  expect((await response.json()).error).toBe("simulator-limit");
});

test("turns are signed, tampering is rejected and the last turn closes", async () => {
  const { post, setModel, calls } = setup();
  const persona = "¿Por qué decidiste participar?";
  const turn = {
    action: "turn",
    session: SESSION,
    scenario: "pregunta-final",
    course: "certamen-de-belleza",
    history: [],
    persona,
    personaSig: await sign(SECRET, [SESSION, "persona", "0", persona]),
    wavBase64: wav(),
    durationSeconds: 3,
  };
  setModel({
    speech_detected: true,
    transcript: "Porque quiero inspirar.",
    reply: "¿Y cómo lo harías?",
  });
  const first = await post(turn);
  expect(first.status).toBe(200);
  const result = await first.json();
  expect(result.done).toBe(false);
  expect(result.exchangeSig).toBe(
    await sign(SECRET, [SESSION, "exchange", "0", persona, "Porque quiero inspirar."]),
  );
  const prompt = JSON.stringify(calls.model[0]);
  expect(prompt).toContain("input_audio");
  expect(prompt).toContain("UNA pregunta");

  // A changed persona line or a forged history is refused before any model call.
  const before = calls.model.length;
  expect((await post({ ...turn, persona: "Otra cosa" })).status).toBe(400);
  const forged = { persona, answer: "Algo que nunca dije", sig: result.exchangeSig };
  expect(
    (await post({ ...turn, history: [forged], personaSig: result.replySig, persona: result.reply }))
      .status,
  ).toBe(400);
  expect(calls.model.length).toBe(before);

  // Second answer of a two-answer scenario: the persona closes.
  setModel({ speech_detected: true, transcript: "Con talleres.", reply: "Muchas gracias." });
  const history = [{ persona, answer: "Porque quiero inspirar.", sig: result.exchangeSig }];
  const second = await post({
    ...turn,
    history,
    persona: result.reply,
    personaSig: result.replySig,
  });
  const closing = await second.json();
  expect(closing.done).toBe(true);
  expect(JSON.stringify(calls.model.at(-1))).toContain("ÚLTIMA");
  // A third answer is not accepted.
  const full = [
    ...history,
    { persona: result.reply, answer: "Con talleres.", sig: closing.exchangeSig },
  ];
  expect(
    (await post({ ...turn, history: full, persona: closing.reply, personaSig: closing.replySig }))
      .status,
  ).toBe(409);
});

test("a failed answer gives the turn back and does not count as speech", async () => {
  const { post, setModel, calls } = setup();
  const persona = "Hola";
  setModel({ speech_detected: false, transcript: "", reply: "" });
  const response = await post({
    action: "turn",
    session: SESSION,
    scenario: "presentate",
    course: "habla-con-impacto",
    history: [],
    persona,
    personaSig: await sign(SECRET, [SESSION, "persona", "0", persona]),
    wavBase64: wav(),
    durationSeconds: 3,
  });
  expect(response.status).toBe(422);
  expect(calls.rpc).toContain("academy_simulator_untake");
});

test("the report keeps the scenario criteria and only the evaluation", async () => {
  const { post, setModel, calls } = setup();
  const persona = "Tengo cinco minutos, ¿qué me ofreces?";
  const answer = "Un curso de oratoria, este, para equipos de ventas.";
  setModel({
    summary: "Presentaste tu oferta con claridad.",
    criteria: [
      { score: 4, comment: "Respondiste directo." },
      { score: 2, comment: "No preguntaste por su necesidad." },
      { score: 3, comment: "Respondiste la objeción a medias." },
      { score: "5", comment: "Cerraste con una cita." },
    ],
    strong_phrases: ["para equipos de ventas"],
    improve_phrases: [{ quote: "este", better: "Elimina la muletilla y haz una pausa." }],
    next_challenge: "Haz dos preguntas antes de presentar.",
  });
  const response = await post({
    action: "finish",
    session: SESSION,
    scenario: "objeciones-cliente",
    course: "comunicacion-que-vende",
    history: [
      { persona, answer, sig: await sign(SECRET, [SESSION, "exchange", "0", persona, answer]) },
    ],
  });
  expect(response.status).toBe(200);
  const { report } = await response.json();
  expect(report.criteria.map((item: { name: string }) => item.name)).toEqual(
    scenariosFor("comunicacion-que-vende")[0].criteria,
  );
  expect(report.average).toBe(3.5);
  expect(report.answers).toBe(1);
  expect(JSON.stringify(report)).not.toContain(answer); // the transcript is not stored
  expect(calls.rpc).toEqual(["academy_simulator_check", "academy_simulator_complete"]);
  expect(JSON.stringify(calls.model[0])).toContain("No califiques tono");
});
