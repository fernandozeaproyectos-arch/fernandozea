// Server-only: the Simulador de Conversaciones. A persona (jury, client, colleague…) talks with the
// student by voice for a few exchanges and then a report is written. Each started conversation uses
// one of the month's simulations (reserved in SQL before any model call). The audio and the
// transcript are never stored: the browser keeps the conversation, every exchange travels signed by
// this server so the report reflects what was actually said, and only the report is saved, where
// the student and the administrators can read it.
import { z } from "zod";
import { type PreviewCourseSlug } from "./campus-preview-courses";
import { narrate, voiceOption } from "./campus-voice.server";
import { readCourseAssignments, DEFAULT_COURSE } from "./course-assignments.server";
import {
  buildSimulatorReport,
  reportModelSchema,
  simulatorRequestSchema,
  turnModelSchema,
  type Exchange,
} from "./simulator";
import { scenarioById, type SimulatorScenario } from "./simulator-scenarios";

type Rpc = (name: string, args: Record<string, unknown>) => Promise<Response>;
type Reply = (status: number, body: unknown) => Response;
type Upstream = (path: string, key: string, init?: RequestInit) => Promise<Response>;

export type SimulatorDeps = {
  rpc: Rpc;
  reply: Reply;
  programId: string;
  bindings: Record<string, unknown>;
  upstream: Upstream;
  publicKey: string;
  sessionToken: string;
  fetcher?: typeof fetch;
};

const defaultEndpoint = "https://ai.gateway.lovable.dev/v1/chat/completions";
const defaultModel = "google/gemini-3.8-flash";

const personaVoice = (scenario: SimulatorScenario) =>
  `Eres un personaje en una práctica de conversación en español de México: ${scenario.role}.
Habla con naturalidad, como una persona real en esa situación, con acento mexicano neutro.
Ritmo conversacional, pausas naturales y la intención que pide la situación.`;

const turnInstructions = (scenario: SimulatorScenario, closing: boolean) => `${scenario.persona}

Estás en una práctica de oratoria del Método Fernando Zea ("Pensar. Cuestionar. Comunicar.").
La persona que practica te responde por voz. Recibes el audio de su respuesta y la conversación previa.
Responde SOLO con un objeto JSON válido, sin texto adicional:
{"speech_detected": boolean, "transcript": string, "reply": string}
- "transcript": transcripción literal de su respuesta; conserva muletillas, repeticiones y titubeos.
- "speech_detected": false si casi no se entiende voz humana.
- "reply": lo que tu personaje dice ahora, en 1 a 3 frases breves, para decirse en voz alta.
${
  closing
    ? `- Esta es tu ÚLTIMA intervención: cierra la conversación de forma natural y breve (agradece o despídete según tu
  papel). No hagas más preguntas.`
    : `- Reacciona a lo que dijo y haz UNA pregunta o planteamiento nuevo. Si evadió o fue vago, repregunta.`
}
Reglas: mantén tu papel siempre. No evalúes, no des consejos de oratoria y no digas que eres una inteligencia
artificial ni un simulador. No inventes datos de la persona. Usa lenguaje neutro de género al dirigirte a ella.
Sin emojis, viñetas ni acotaciones entre paréntesis: solo lo que se dice.`;

const reportInstructions = (
  scenario: SimulatorScenario,
) => `Eres el Coach Interactivo del Método Fernando Zea
("Pensar. Cuestionar. Comunicar."). Evalúas una práctica de conversación de un curso de oratoria.
Situación: ${scenario.title}. El simulador hizo el papel de: ${scenario.role}.
Consigna de la persona: ${scenario.brief}
Recibes la conversación transcrita. Responde SOLO con un objeto JSON válido, sin texto adicional:
{
  "summary": string,                      // 2 a 4 frases dirigidas a la persona: cómo le fue y lo más importante
  "criteria": [{"score": 1-5, "comment": string}],   // EXACTAMENTE ${scenario.criteria.length}, en este orden:
                                          // ${scenario.criteria.map((item, index) => `${index + 1}) ${item}`).join("; ")}
  "strong_phrases": [string],             // de 0 a 3 frases textuales de la persona que funcionaron
  "improve_phrases": [{"quote": string, "better": string}],  // de 0 a 3 frases textuales débiles y una versión mejor
  "next_challenge": string                // un reto concreto para la siguiente práctica
}
Escala: 1 = no se observa, 3 = se observa con altibajos, 5 = sobresaliente y constante. Sé exigente y justo.
"comment": por qué esa calificación, con una cita breve cuando ayude, y qué la subiría.
Evalúa SOLO el contenido y la estructura de lo que dijo. No califiques tono, emoción, voz ni lenguaje corporal:
no los puedes observar con fiabilidad en una transcripción. Las citas deben ser textuales de la persona.
Estilo: trato de tú, cálido, directo y específico, con lenguaje neutro de género (escribe "respondiste con claridad",
no "estuviste seguro" ni "segura"). No evalúes apariencia, acento ni temas personales.`;

export async function handleSimulator(
  request: Request,
  url: URL,
  deps: SimulatorDeps,
): Promise<Response> {
  const { rpc, reply, programId } = deps;
  const params = { target_program: programId };
  if (request.method === "GET") {
    if (url.searchParams.get("view") === "admin") {
      const result = await rpc("academy_admin_simulator_reports", params);
      return result.ok ? reply(200, await result.json()) : simulatorRpcError(result, reply);
    }
    const [status, history] = await Promise.all([
      rpc("academy_simulator_status", params),
      rpc("academy_simulator_history", params),
    ]);
    if (!status.ok) return simulatorRpcError(status, reply);
    if (!history.ok) return simulatorRpcError(history, reply);
    const [current] = await status.json();
    return reply(200, { status: current ?? null, history: await history.json() });
  }

  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply(415, { error: "content-type" });
  const input = simulatorRequestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return reply(400, { error: "simulator-input" });
  const scenario = scenarioById(input.data.scenario);
  if (!scenario || scenario.course !== input.data.course)
    return reply(400, { error: "simulator-input" });

  const apiKey = z.string().min(1).safeParse(deps.bindings.LOVABLE_API_KEY);
  const storageKey = serviceKey(deps.bindings);
  const secret = signingSecret(deps.bindings);
  if (!apiKey.success || !storageKey || !secret) return reply(503, { error: "simulator-config" });

  if (input.data.action === "start") {
    // Students practise the scenarios of their own course; administrators can open any course.
    if (!(await mayUseCourse(input.data.course, deps, storageKey)))
      return reply(403, { error: "access" });
    const started = await rpc("academy_simulator_start", {
      ...params,
      target_course: input.data.course,
      target_scenario: scenario.id,
    });
    if (!started.ok) return simulatorRpcError(started, reply);
    const session = z
      .string()
      .uuid()
      .parse(await started.json());
    const persona = scenario.openings[Math.floor(Math.random() * scenario.openings.length)];
    // Openings are fixed lines: their audio is generated once and kept, so they cost nothing later.
    const audio = await speak(persona, scenario, deps, storageKey);
    return reply(200, {
      session,
      persona,
      personaSig: await sign(secret, [session, "persona", "0", persona]),
      audio,
    });
  }

  const { session, history } = input.data;
  if (!(await validHistory(secret, session, history)))
    return reply(400, { error: "simulator-history" });

  if (input.data.action === "turn") {
    const index = history.length;
    if (index >= scenario.turns) return reply(409, { error: "simulator-done" });
    const { persona, personaSig, wavBase64, durationSeconds } = input.data;
    if (personaSig !== (await sign(secret, [session, "persona", String(index), persona])))
      return reply(400, { error: "simulator-history" });
    if (!isWav(wavBase64)) return reply(400, { error: "simulator-input" });
    const taken = await rpc("academy_simulator_turn", { target_session: session });
    if (!taken.ok) return simulatorRpcError(taken, reply);
    const closing = index + 1 >= scenario.turns;
    const result = await askTurn(scenario, closing, history, persona, wavBase64, durationSeconds, {
      apiKey: apiKey.data,
      deps,
    });
    if (!result.ok) {
      // A failed answer does not use up a turn of the conversation.
      await rpc("academy_simulator_untake", { target_session: session }).catch(() => undefined);
      return reply(result.status, { error: result.error });
    }
    const transcript = result.value.transcript.trim();
    const spoken = result.value.reply.trim() || (closing ? "Muchas gracias." : "¿Algo más?");
    // Replies are unique: their audio is generated for this conversation only and not kept.
    const audio = await speak(spoken, scenario, deps, null);
    return reply(200, {
      transcript,
      exchangeSig: await sign(secret, [session, "exchange", String(index), persona, transcript]),
      reply: spoken,
      replySig: await sign(secret, [session, "persona", String(index + 1), spoken]),
      done: closing,
      audio,
    });
  }

  // finish: only an open conversation of this student, with the answers it really registered.
  if (!history.length) return reply(400, { error: "simulator-empty" });
  const open = await rpc("academy_simulator_check", { target_session: session });
  if (!open.ok) return simulatorRpcError(open, reply);
  if (Number(await open.json()) < history.length) return reply(400, { error: "simulator-history" });
  const model = await askReport(scenario, history, { apiKey: apiKey.data, deps });
  if (!model.ok) return reply(model.status, { error: model.error });
  const report = buildSimulatorReport(scenario, history.length, model.value);
  const saved = await rpc("academy_simulator_complete", {
    target_session: session,
    payload: report,
  });
  if (!saved.ok) return simulatorRpcError(saved, reply);
  return reply(200, { id: session, report });
}

/* ------------------------------------------------------------------ helpers */

function serviceKey(bindings: Record<string, unknown>) {
  const key = z
    .string()
    .min(1)
    .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
  return key.success ? key.data : null;
}

/** Exchanges are signed with a server-only secret (the service key unless one is configured). */
function signingSecret(bindings: Record<string, unknown>) {
  const value = bindings.SIMULATOR_SECRET ?? serviceKey(bindings);
  return typeof value === "string" && value.length >= 16 ? value : null;
}

export async function sign(secret: string, parts: string[]) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`simulador:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(parts.join("\u241f")));
  return [...new Uint8Array(mac)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function validHistory(secret: string, session: string, history: Exchange[]) {
  for (const [index, item] of history.entries()) {
    const expected = await sign(secret, [
      session,
      "exchange",
      String(index),
      item.persona,
      item.answer,
    ]);
    if (expected !== item.sig) return false;
  }
  return true;
}

async function mayUseCourse(course: PreviewCourseSlug, deps: SimulatorDeps, storageKey: string) {
  const admin = await deps.rpc("academy_is_admin", {});
  if (admin.ok && (await admin.json()) === true) return true;
  const identity = await deps.upstream("/auth/v1/user", deps.publicKey, {
    headers: { Authorization: `Bearer ${deps.sessionToken}` },
  });
  if (!identity.ok) return false;
  const parsed = z.object({ id: z.string().uuid() }).safeParse(await identity.json());
  if (!parsed.success) return false;
  try {
    const assigned = (await readCourseAssignments(deps.upstream, storageKey, deps.programId))[
      parsed.data.id
    ]?.course;
    return (assigned ?? DEFAULT_COURSE) === course;
  } catch {
    return false;
  }
}

/** The persona's line as a data URL, or undefined when the voice is unavailable (the text still shows). */
async function speak(
  text: string,
  scenario: SimulatorScenario,
  deps: SimulatorDeps,
  storageKey: string | null,
) {
  const result = await narrate(
    text,
    { upstream: deps.upstream, storageKey, bindings: deps.bindings, fetcher: deps.fetcher },
    voiceOption(scenario.voice),
    personaVoice(scenario),
  ).catch(() => null);
  if (!result?.ok) return undefined;
  let binary = "";
  const bytes = new Uint8Array(result.audio);
  for (let start = 0; start < bytes.length; start += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  return `data:${result.type};base64,${btoa(binary)}`;
}

type ModelDeps = { apiKey: string; deps: SimulatorDeps };
type ModelResult<T> = { ok: true; value: T } | { ok: false; status: number; error: string };

async function callModel(
  messages: unknown[],
  { apiKey, deps }: ModelDeps,
  timeout: number,
): Promise<ModelResult<string>> {
  const bindings = deps.bindings;
  const endpoint =
    typeof bindings.COACH_AI_URL === "string" && bindings.COACH_AI_URL
      ? bindings.COACH_AI_URL
      : defaultEndpoint;
  const model =
    typeof bindings.COACH_AI_MODEL === "string" && bindings.COACH_AI_MODEL
      ? bindings.COACH_AI_MODEL
      : defaultModel;
  let response: Response;
  try {
    response = await (deps.fetcher ?? fetch)(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, response_format: { type: "json_object" }, messages }),
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    return { ok: false, status: 504, error: "simulator-timeout" };
  }
  if (response.status === 429) return { ok: false, status: 429, error: "simulator-busy" };
  if (response.status === 402) return { ok: false, status: 503, error: "simulator-credits" };
  if (!response.ok) {
    console.error(
      "Simulator model error",
      response.status,
      (await response.text().catch(() => "")).slice(0, 500),
    );
    return { ok: false, status: 502, error: "simulator-unavailable" };
  }
  const body = await response.json().catch(() => null);
  const content: unknown = body?.choices?.[0]?.message?.content;
  const text = Array.isArray(content)
    ? content.map((part: { text?: string }) => part?.text ?? "").join("")
    : String(content ?? "");
  return { ok: true, value: text };
}

const conversationText = (history: Exchange[], who: string) =>
  history
    .map((item) => `${who}: ${item.persona}\nPersona que practica: ${item.answer}`)
    .join("\n\n");

async function askTurn(
  scenario: SimulatorScenario,
  closing: boolean,
  history: Exchange[],
  persona: string,
  wavBase64: string,
  durationSeconds: number,
  model: ModelDeps,
): Promise<ModelResult<z.infer<typeof turnModelSchema>>> {
  const previous = history.length
    ? `Conversación hasta ahora:\n${conversationText(history, "Tú")}\n\n`
    : "";
  const text = await callModel(
    [
      { role: "system", content: turnInstructions(scenario, closing) },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `${previous}Tu última intervención fue: "${persona}". Esta es su respuesta (${Math.round(durationSeconds)} s).`,
          },
          { type: "input_audio", input_audio: { data: wavBase64, format: "wav" } },
        ],
      },
    ],
    model,
    60000,
  );
  if (!text.ok) return text;
  const parsed = turnModelSchema.safeParse(parseJson(text.value));
  if (!parsed.success) {
    console.error("Simulator turn contract", parsed.error.issues.slice(0, 5));
    return { ok: false, status: 502, error: "simulator-unavailable" };
  }
  if (!parsed.data.speech_detected || parsed.data.transcript.trim().length < 2)
    return { ok: false, status: 422, error: "simulator-no-speech" };
  return { ok: true, value: parsed.data };
}

async function askReport(
  scenario: SimulatorScenario,
  history: Exchange[],
  model: ModelDeps,
): Promise<ModelResult<z.infer<typeof reportModelSchema>>> {
  const text = await callModel(
    [
      { role: "system", content: reportInstructions(scenario) },
      {
        role: "user",
        content: `Conversación:\n\n${conversationText(history, scenario.role)}\n\nEscribe el reporte.`,
      },
    ],
    model,
    90000,
  );
  if (!text.ok) return text;
  const parsed = reportModelSchema.safeParse(parseJson(text.value));
  if (!parsed.success) {
    console.error("Simulator report contract", parsed.error.issues.slice(0, 5));
    return { ok: false, status: 502, error: "simulator-unavailable" };
  }
  return { ok: true, value: parsed.data };
}

function parseJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenced?.[1] ?? text).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  try {
    return JSON.parse(start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate);
  } catch {
    return null;
  }
}

/** Only 16 kHz mono PCM WAV produced by the campus is accepted. */
function isWav(base64: string) {
  try {
    const header = Uint8Array.from(atob(base64.slice(0, 64)), (char) => char.charCodeAt(0));
    const view = new DataView(header.buffer);
    const tag = (offset: number) => String.fromCharCode(...header.subarray(offset, offset + 4));
    return (
      tag(0) === "RIFF" &&
      tag(8) === "WAVE" &&
      view.getUint16(20, true) === 1 &&
      view.getUint16(22, true) === 1 &&
      view.getUint32(24, true) === 16000
    );
  } catch {
    return false;
  }
}

async function simulatorRpcError(response: Response, reply: Reply) {
  const details: { code?: string } | null = await response.json().catch(() => null);
  if (details?.code === "54000") return reply(429, { error: "simulator-limit" });
  if (details?.code === "FZ001") return reply(410, { error: "practice-ended" });
  if (details?.code === "22023") return reply(409, { error: "simulator-closed" });
  if (details?.code === "42501" || response.status === 403) return reply(403, { error: "access" });
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(details?.code ?? ""))
    return reply(503, { error: "campus-migrations" });
  if (response.status === 401) return reply(401, { error: "session" });
  return reply(503, { error: "unavailable" });
}
