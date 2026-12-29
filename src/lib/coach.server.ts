import { z } from "zod";
import {
  buildCoachReport,
  coachModelSchema,
  coachRequestSchema,
  type CoachRequest,
} from "./campus-coach";

type Rpc = (name: string, args: Record<string, unknown>) => Promise<Response>;
type Reply = (status: number, body: unknown) => Response;

const defaultEndpoint = "https://ai.gateway.lovable.dev/v1/chat/completions";
const defaultModel = "google/gemini-3.8-flash";

const instructions = `Eres el Coach Interactivo del Método Fernando Zea, una herramienta de práctica de oratoria
("Pensar. Cuestionar. Comunicar."). Recibes el audio de una práctica oral en español de una persona
inscrita en la academia. Responde SOLO con un objeto JSON válido, sin texto adicional, con esta forma:
{
  "speech_detected": boolean,            // false si casi no se entiende voz humana
  "transcript": string,                  // transcripción literal: conserva muletillas, repeticiones y titubeos
  "fillers": [{"word": string, "count": number}],
  "central_message": {"summary": string, "clarity": 1-5, "comment": string},
  "structure": {
    "opening": {"score": 1-5, "comment": string},
    "development": {"score": 1-5, "comment": string},
    "closing": {"score": 1-5, "comment": string}
  },
  "strengths": [string, string, string],
  "improvements": [string, string]
}
Criterios:
- "fillers": solo palabras o sonidos usados como relleno sin aportar significado ("este", "eh", "em", "mmm",
  "o sea", "bueno", "pues", "¿no?", "tipo", "digamos", "como que", "entonces" usado como muletilla).
  No cuentes esas palabras cuando cumplen una función real en la frase. Lista vacía si no hay.
- "central_message.summary": la idea central en una frase; "clarity" mide qué tan claro y único es el mensaje.
- "structure": apertura (capta la atención y anuncia el tema), desarrollo (ideas ordenadas, ejemplos,
  evidencia o historia) y cierre (resume, deja una idea memorable o una llamada a la acción).
- "strengths": exactamente 3 fortalezas concretas que se notan en esta práctica.
- "improvements": exactamente 2 mejoras concretas y accionables para la siguiente toma.
Estilo: trato de tú, cálido, directo y específico; cita frases breves de la práctica cuando ayude.
Usa lenguaje neutro de género: no asumas si la persona es hombre o mujer y evita adjetivos con
género dirigidos a ella (escribe "hablaste con seguridad", no "estuviste seguro" ni "segura").
No inventes datos sobre la persona ni evalúes su apariencia, su acento o temas personales. No das
diagnósticos de salud ni de voz. Evalúas solo la comunicación; no sustituyes al instructor.`;

export async function handleCoach(
  request: Request,
  {
    rpc,
    reply,
    programId,
    bindings,
  }: { rpc: Rpc; reply: Reply; programId: string; bindings: Record<string, unknown> },
): Promise<Response> {
  const params = { target_program: programId };
  if (request.method === "GET") {
    const [status, history] = await Promise.all([
      rpc("academy_coach_status", params),
      rpc("academy_coach_history", params),
    ]);
    if (!status.ok) return coachRpcError(status, reply);
    if (!history.ok) return coachRpcError(history, reply);
    const [current] = await status.json();
    return reply(200, { status: current ?? null, history: await history.json() });
  }

  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply(415, { error: "content-type" });
  const input = coachRequestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success || !isWav(input.data.wavBase64)) return reply(400, { error: "coach-input" });

  const key = z.string().min(1).safeParse(bindings.LOVABLE_API_KEY);
  if (!key.success) return reply(503, { error: "coach-config" });

  const reserved = await rpc("academy_coach_reserve", {
    ...params,
    target_lesson: input.data.lesson,
    target_prompt: input.data.prompt,
  });
  if (!reserved.ok) return coachRpcError(reserved, reply);
  const reportId = z
    .string()
    .uuid()
    .parse(await reserved.json());
  const release = () =>
    rpc("academy_coach_release", { target_report: reportId }).catch(() => undefined);

  try {
    const analysis = await analyze(input.data, key.data, bindings);
    if (!analysis.ok) {
      await release();
      return reply(analysis.status, { error: analysis.error });
    }
    const report = buildCoachReport(input.data, analysis.result);
    const saved = await rpc("academy_coach_complete", { target_report: reportId, payload: report });
    if (!saved.ok) {
      await release();
      return coachRpcError(saved, reply);
    }
    // The transcript is returned once and never stored, like the audio.
    return reply(200, { id: reportId, report, transcript: analysis.result.transcript });
  } catch (error) {
    await release();
    throw error;
  }
}

async function analyze(
  input: CoachRequest,
  apiKey: string,
  bindings: Record<string, unknown>,
): Promise<
  | { ok: true; result: z.infer<typeof coachModelSchema> }
  | { ok: false; status: number; error: string }
> {
  const endpoint =
    typeof bindings.COACH_AI_URL === "string" && bindings.COACH_AI_URL
      ? bindings.COACH_AI_URL
      : defaultEndpoint;
  const model =
    typeof bindings.COACH_AI_MODEL === "string" && bindings.COACH_AI_MODEL
      ? bindings.COACH_AI_MODEL
      : defaultModel;
  const context = [
    input.prompt
      ? `Pregunta o tema de la práctica: "${input.prompt}".`
      : "Práctica libre, sin pregunta asignada.",
    input.lesson ? `Corresponde a la clase ${input.lesson} de 12.` : "",
    `Duración: ${Math.round(input.durationSeconds)} segundos.`,
  ]
    .filter(Boolean)
    .join(" ");
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: instructions },
          {
            role: "user",
            content: [
              { type: "text", text: `${context} Analiza esta práctica.` },
              { type: "input_audio", input_audio: { data: input.wavBase64, format: "wav" } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(90000),
    });
  } catch {
    return { ok: false, status: 504, error: "coach-timeout" };
  }
  if (response.status === 429) return { ok: false, status: 429, error: "coach-busy" };
  if (response.status === 402) return { ok: false, status: 503, error: "coach-credits" };
  if (!response.ok) {
    console.error(
      "Coach model error",
      response.status,
      (await response.text().catch(() => "")).slice(0, 500),
    );
    return { ok: false, status: 502, error: "coach-unavailable" };
  }
  const body = await response.json().catch(() => null);
  const content: unknown = body?.choices?.[0]?.message?.content;
  const text = Array.isArray(content)
    ? content.map((part: { text?: string }) => part?.text ?? "").join("")
    : String(content ?? "");
  const parsed = coachModelSchema.safeParse(parseJson(text));
  if (!parsed.success) {
    console.error("Coach model contract", parsed.error.issues.slice(0, 5));
    return { ok: false, status: 502, error: "coach-unavailable" };
  }
  if (!parsed.data.speech_detected || parsed.data.transcript.trim().length < 10)
    return { ok: false, status: 422, error: "coach-no-speech" };
  return { ok: true, result: parsed.data };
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

async function coachRpcError(response: Response, reply: Reply) {
  const details: { code?: string } | null = await response.json().catch(() => null);
  if (details?.code === "54000") return reply(429, { error: "coach-limit" });
  if (details?.code === "FZ001") return reply(410, { error: "practice-ended" });
  if (details?.code === "42501" || response.status === 403) return reply(403, { error: "access" });
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(details?.code ?? ""))
    return reply(503, { error: "campus-migrations" });
  if (response.status === 401) return reply(401, { error: "session" });
  return reply(503, { error: "unavailable" });
}
