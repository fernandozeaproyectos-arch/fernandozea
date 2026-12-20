import { afterEach, expect, test } from "bun:test";
import { buildCoachReport, countWords, paceLabel } from "../../src/lib/campus-coach";
import { encodeWav, summarizePauses } from "../../src/lib/coach-audio";
import { handleCoach } from "../../src/lib/coach.server";

const rate = 16000;

/** Tone for each `true`, silence for each `false`, in 0.5 s blocks. */
function signal(blocks: boolean[]) {
  const samples = new Float32Array(blocks.length * rate * 0.5);
  blocks.forEach((voiced, block) => {
    if (!voiced) return;
    for (let index = 0; index < rate * 0.5; index++)
      samples[block * rate * 0.5 + index] = 0.3 * Math.sin((2 * Math.PI * 220 * index) / rate);
  });
  return samples;
}

test("measures pauses only between the first and last spoken moments", () => {
  // 1 s lead-in silence, speech, 1 s pause, speech, 2.5 s pause, speech, trailing silence.
  const summary = summarizePauses(
    signal([
      false,
      false,
      true,
      true,
      false,
      false,
      true,
      false,
      false,
      false,
      false,
      false,
      true,
      false,
    ]),
    rate,
  );
  expect(summary.pauses).toBe(2);
  expect(summary.longPauses).toBe(1);
  expect(summary.longestPause).toBeCloseTo(2.5, 1);
  expect(summary.speakingSeconds).toBeCloseTo(5.5, 1);
  expect(summarizePauses(signal([false, false]), rate).speakingSeconds).toBe(0);
});

test("writes a 16 kHz mono PCM WAV header", () => {
  const wav = encodeWav(new Float32Array(rate), rate);
  const view = new DataView(wav.buffer);
  expect(new TextDecoder().decode(wav.subarray(0, 4))).toBe("RIFF");
  expect(view.getUint16(22, true)).toBe(1);
  expect(view.getUint32(24, true)).toBe(rate);
  expect(wav.length).toBe(44 + rate * 2);
});

const model = {
  speech_detected: true,
  transcript: "Este, hoy quiero hablarte de algo, eh, muy importante para todos, ¿no?",
  fillers: [
    { word: "Este,", count: 1 },
    { word: "eh", count: 1 },
    { word: "¿no?", count: 1 },
    { word: "EH", count: 1 },
  ],
  central_message: { summary: "Algo importante", clarity: 3, comment: "Precisa el tema." },
  structure: {
    opening: { score: 3, comment: "a" },
    development: { score: 2, comment: "b" },
    closing: { score: 2, comment: "c" },
  },
  strengths: ["uno", "dos", "tres"],
  improvements: ["cuatro", "cinco"],
};

test("computes rate and merges fillers deterministically", () => {
  expect(countWords(model.transcript)).toBe(12);
  const report = buildCoachReport(
    { durationSeconds: 6, speakingSeconds: 5, pauses: 1, longPauses: 0, longestPause: 0.8 },
    model,
  );
  expect(report.wordsPerMinute).toBe(120);
  expect(report.pace).toBe("adecuado");
  expect(report.fillers).toEqual([
    { word: "eh", count: 2 },
    { word: "este", count: 1 },
    { word: "no", count: 1 },
  ]);
  expect(report.fillerTotal).toBe(4);
  expect(paceLabel(100)).toBe("lento");
  expect(paceLabel(180)).toBe("rápido");
});

const wavBase64 = Buffer.from(encodeWav(new Float32Array(rate * 6), rate)).toString("base64");
const body = {
  consent: true,
  lesson: 3,
  prompt: "Tema",
  durationSeconds: 6,
  speakingSeconds: 5,
  pauses: 1,
  longPauses: 0,
  longestPause: 0.8,
  wavBase64,
};
const reportId = "11111111-1111-4111-8111-111111111111";
const reply = (status: number, value: unknown) => Response.json(value, { status });
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function harness(reserve: Response = Response.json(reportId)) {
  const calls: string[] = [];
  const rpc = async (name: string) => {
    calls.push(name);
    if (name === "academy_coach_reserve") return reserve.clone();
    return Response.json(null);
  };
  const post = (payload: unknown, bindings: Record<string, unknown> = { LOVABLE_API_KEY: "key" }) =>
    handleCoach(
      new Request("https://fernandozea.com/api/campus/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }),
      { rpc, reply, programId: "22222222-2222-4222-8222-222222222222", bindings },
    );
  return { calls, post };
}

test("requires consent, a campus WAV and server configuration before reserving", async () => {
  const { calls, post } = harness();
  expect((await post({ ...body, consent: false })).status).toBe(400);
  expect((await post({ ...body, wavBase64: Buffer.alloc(2000).toString("base64") })).status).toBe(
    400,
  );
  expect((await post(body, {})).status).toBe(503);
  expect(calls).toEqual([]);
});

test("saves only the report and releases the slot when the model fails", async () => {
  let sent: { messages: { content: unknown }[] } | undefined;
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    sent = JSON.parse(String(init.body));
    return Response.json({
      choices: [{ message: { content: "```json\n" + JSON.stringify(model) + "\n```" } }],
    });
  }) as typeof fetch;
  const ok = harness();
  const response = await ok.post(body);
  expect(response.status).toBe(200);
  const result = await response.json();
  expect(result.report.fillerTotal).toBe(4);
  expect(result.transcript).toBe(model.transcript);
  expect(ok.calls).toEqual(["academy_coach_reserve", "academy_coach_complete"]);
  expect(JSON.stringify(sent?.messages[1].content)).toContain("input_audio");

  globalThis.fetch = (async () => new Response("busy", { status: 429 })) as unknown as typeof fetch;
  const busy = harness();
  expect((await busy.post(body)).status).toBe(429);
  expect(busy.calls).toEqual(["academy_coach_reserve", "academy_coach_release"]);

  globalThis.fetch = (async () =>
    Response.json({
      choices: [{ message: { content: JSON.stringify({ ...model, speech_detected: false }) } }],
    })) as unknown as typeof fetch;
  const silent = harness();
  expect((await silent.post(body)).status).toBe(422);
  expect(silent.calls).toEqual(["academy_coach_reserve", "academy_coach_release"]);
});

test("reports the monthly limit without calling the model", async () => {
  let called = false;
  globalThis.fetch = (async () => {
    called = true;
    return Response.json({});
  }) as unknown as typeof fetch;
  const limited = harness(Response.json({ code: "54000" }, { status: 400 }));
  const response = await limited.post(body);
  expect(response.status).toBe(429);
  expect(await response.json()).toEqual({ error: "coach-limit" });
  expect(called).toBe(false);
});
