import { z } from "zod";
import type { CoachHistoryItem } from "./campus-coach";
import { rubric } from "./campus-practice";
import { previewCourseOptions, type PreviewCourseSlug } from "./campus-preview-courses";
import { liveAssignment } from "./campus-preview-courses.server";
import { readCourseAssignments } from "./course-assignments.server";
import {
  approvedDictamen,
  baselineFrom,
  buildDictamen,
  examApproveSchema,
  examDraftRequestSchema,
  examModelSchema,
  examSampleRate,
  type Dictamen,
  type ExamDraftRequest,
} from "./final-exam";

type Rpc = (name: string, args: Record<string, unknown>) => Promise<Response>;
type Reply = (status: number, body: unknown) => Response;
type Upstream = (path: string, key: string, init?: RequestInit) => Promise<Response>;

const defaultEndpoint = "https://ai.gateway.lovable.dev/v1/chat/completions";
const defaultModel = "google/gemini-3.8-flash";

const instructions = `Eres el Coach Interactivo del Método Fernando Zea ("Pensar. Cuestionar. Comunicar.") y preparas
el BORRADOR del dictamen del examen final de un curso de oratoria. Tu instructor humano lo revisará, lo ajustará y
lo aprobará antes de que la persona lo lea. Recibes el audio de una exposición completa en español (de 4 a 8 minutos).
Responde SOLO con un objeto JSON válido, sin texto adicional, con esta forma:
{
  "speech_detected": boolean,
  "transcript": string,                    // transcripción literal: conserva muletillas, repeticiones y titubeos
  "fillers": [{"word": string, "count": number}],
  "criteria": [                            // EXACTAMENTE 5, en este orden:
    {"score": 1-5, "evidence": string, "comment": string}   // ${rubric.map((item, index) => `${index + 1}) ${item}`).join("; ")}
  ],
  "moments": [{"time": "m:ss", "kind": "acierto" | "mejora", "note": string}],   // de 4 a 8 momentos
  "central_message": {"summary": string, "comment": string},
  "structure": {
    "opening": {"score": 1-5, "comment": string},
    "development": {"score": 1-5, "comment": string},
    "closing": {"score": 1-5, "comment": string}
  },
  "strengths": [string, string, string],
  "improvements": [string, string, string],
  "summary": string                        // 2 o 3 párrafos breves dirigidos a la persona
}
Rúbrica (1 = no se observa, 3 = se observa con altibajos, 5 = sobresaliente y constante):
1) Claridad de idea: el mensaje central se entiende en una frase.
2) Estructura: apertura, desarrollo y cierre reconocibles, con transiciones.
3) Escucha y pertinencia: responde a la consigna y a su audiencia; se adapta.
4) Voz y pausas: volumen, ritmo y silencios al servicio del mensaje (en audio).
5) Presencia y autenticidad: tono coherente con lo que dice, seguridad y naturalidad, en lo que se percibe por la voz.
Criterios:
- "evidence": cita textual breve o el minuto en que se observa; "comment": por qué esa calificación y qué la subiría.
- "moments": minuto aproximado desde el inicio del audio ("m:ss"), mezcla aciertos y mejoras concretas.
- "fillers": solo relleno sin significado ("este", "eh", "em", "mmm", "o sea", "bueno", "pues", "¿no?", "tipo",
  "digamos", "como que", "entonces" como muletilla). Lista vacía si no hay.
- Sé exigente y justo: un 5 es excepcional. No regales calificaciones; tampoco castigues los nervios naturales.
- Si la persona se equivoca y se recupera con calma, reconócelo.
Estilo: trato de tú, cálido, directo y específico, con lenguaje neutro de género (escribe "hablaste con seguridad",
no "estuviste seguro" ni "segura"). No evalúes apariencia, acento ni temas personales; no des diagnósticos de salud
ni de voz. Es un borrador para el instructor: no prometas el diploma ni des el resultado como definitivo.`;

export type FinalExamDeps = {
  rpc: Rpc;
  reply: Reply;
  programId: string;
  bindings: Record<string, unknown>;
  upstream: Upstream;
  publicKey: string;
  sessionToken: string;
};

function serviceKey(bindings: Record<string, unknown>) {
  const key = z
    .string()
    .min(1)
    .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
  return key.success ? key.data : null;
}

function serviceHeaders(key: string) {
  return {
    ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
    "Content-Type": "application/json",
  };
}

export async function handleFinalExam(
  request: Request,
  url: URL,
  deps: FinalExamDeps,
): Promise<Response> {
  const { rpc, reply, programId } = deps;
  const params = { target_program: programId };
  if (request.method === "GET") {
    if (url.searchParams.get("view") === "admin") {
      const result = await rpc("academy_admin_final_reviews", params);
      return result.ok ? reply(200, await result.json()) : examRpcError(result, reply);
    }
    const result = await rpc("academy_final_review", params);
    return result.ok ? reply(200, await result.json()) : examRpcError(result, reply);
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply(415, { error: "content-type" });
  const body: unknown = await request.json().catch(() => null);
  const approve = examApproveSchema.safeParse(body);
  if (approve.success) {
    const published = approvedDictamen(approve.data, {});
    const result = await rpc("academy_admin_final_approve", {
      ...params,
      target_attempt: approve.data.attempt,
      payload: published,
      ratings: approve.data.scores,
      notes: approve.data.feedback,
    });
    return result.ok ? reply(200, { dictamen: published }) : examRpcError(result, reply);
  }
  const draft = examDraftRequestSchema.safeParse(body);
  if (!draft.success || !isWav(draft.data.wavBase64)) return reply(400, { error: "exam-input" });
  return createDraft(draft.data, deps);
}

async function createDraft(input: ExamDraftRequest, deps: FinalExamDeps): Promise<Response> {
  const { rpc, reply, programId, bindings, upstream, publicKey, sessionToken } = deps;
  const apiKey = z.string().min(1).safeParse(bindings.LOVABLE_API_KEY);
  const key = serviceKey(bindings);
  if (!apiKey.success || !key) return reply(503, { error: "exam-config" });

  // Only the student's own, already submitted class 12 delivery gets a dictamen.
  const identity = await upstream("/auth/v1/user", publicKey, {
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
  if (!identity.ok) return reply(401, { error: "session" });
  const student = z.object({ id: z.string().uuid() }).parse(await identity.json()).id;
  const history = await rpc("academy_practice_history", {
    target_program: programId,
    target_lesson: 12,
  });
  if (!history.ok) return examRpcError(history, reply);
  const attempts = z
    .array(
      z.object({
        id: z.string().uuid(),
        student_id: z.string().uuid(),
        submitted_at: z.string().nullable(),
      }),
    )
    .parse(await history.json());
  const own = attempts.find(
    (item) => item.id === input.attempt && item.student_id === student && item.submitted_at,
  );
  if (!own) return reply(403, { error: "access" });

  const existing = await upstream(
    `/rest/v1/academy_final_reviews?select=attempt_id&attempt_id=eq.${input.attempt}`,
    key,
    { headers: serviceHeaders(key) },
  );
  if (!existing.ok) return examRpcError(existing, reply);
  if (((await existing.json()) as unknown[]).length) return reply(409, { error: "exam-exists" });

  let course: PreviewCourseSlug | null = null;
  try {
    course = (await readCourseAssignments(upstream, key, programId))[student]?.course ?? null;
  } catch {
    course = null;
  }
  const title =
    previewCourseOptions.find(({ slug }) => slug === (course ?? "certamen-de-belleza"))?.label ??
    "";
  const prompt = liveAssignment(12, course)?.prompt ?? "Examen final";
  const coach = await rpc("academy_coach_history", { target_program: programId });
  const baseline = coach.ok
    ? baselineFrom(((await coach.json().catch(() => [])) as CoachHistoryItem[]) ?? [])
    : null;

  const analysis = await analyze(input, apiKey.data, bindings, { title, prompt, baseline });
  if (!analysis.ok) return reply(analysis.status, { error: analysis.error });
  const dictamen = buildDictamen(input, analysis.result, { course: title, prompt, baseline });
  const saved = await upstream("/rest/v1/academy_final_reviews", key, {
    method: "POST",
    headers: { ...serviceHeaders(key), Prefer: "return=minimal" },
    body: JSON.stringify({ attempt_id: input.attempt, draft: dictamen }),
  });
  if (saved.status === 409) return reply(409, { error: "exam-exists" });
  if (!saved.ok) {
    console.error("final exam draft", saved.status, (await saved.text()).slice(0, 300));
    return reply(503, { error: "exam-unavailable" });
  }
  // The student learns that the dictamen is ready for review, never its content.
  return reply(200, { ok: true });
}

async function analyze(
  input: ExamDraftRequest,
  apiKey: string,
  bindings: Record<string, unknown>,
  context: { title: string; prompt: string; baseline: Dictamen["baseline"] },
): Promise<
  | { ok: true; result: z.infer<typeof examModelSchema> }
  | { ok: false; status: number; error: string }
> {
  const pick = (name: string) =>
    typeof bindings[name] === "string" && bindings[name] ? (bindings[name] as string) : null;
  const endpoint = pick("COACH_AI_URL") ?? defaultEndpoint;
  const model = pick("EXAM_AI_MODEL") ?? pick("COACH_AI_MODEL") ?? defaultModel;
  const facts = [
    context.title ? `Curso: ${context.title}.` : "",
    `Consigna del examen final: "${context.prompt}".`,
    `Duración: ${Math.round(input.durationSeconds)} segundos.`,
    context.baseline
      ? `En su primer análisis del curso hablaba a ${context.baseline.wordsPerMinute} palabras por minuto con ${context.baseline.fillersPerMinute} muletillas por minuto; menciona su avance si se nota.`
      : "",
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
              { type: "text", text: `${facts} Prepara el borrador del dictamen.` },
              { type: "input_audio", input_audio: { data: input.wavBase64, format: "wav" } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(170000),
    });
  } catch {
    return { ok: false, status: 504, error: "exam-timeout" };
  }
  if (response.status === 429) return { ok: false, status: 429, error: "exam-busy" };
  if (response.status === 402) return { ok: false, status: 503, error: "exam-credits" };
  if (!response.ok) {
    console.error(
      "Final exam model error",
      response.status,
      (await response.text().catch(() => "")).slice(0, 500),
    );
    return { ok: false, status: 502, error: "exam-unavailable" };
  }
  const body = await response.json().catch(() => null);
  const content: unknown = body?.choices?.[0]?.message?.content;
  const text = Array.isArray(content)
    ? content.map((part: { text?: string }) => part?.text ?? "").join("")
    : String(content ?? "");
  const parsed = examModelSchema.safeParse(parseJson(text));
  if (!parsed.success) {
    console.error("Final exam model contract", parsed.error.issues.slice(0, 5));
    return { ok: false, status: 502, error: "exam-unavailable" };
  }
  if (!parsed.data.speech_detected || parsed.data.transcript.trim().length < 200)
    return { ok: false, status: 422, error: "exam-no-speech" };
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

/** Only 8 kHz mono PCM WAV produced by the campus is accepted. */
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
      view.getUint32(24, true) === examSampleRate
    );
  } catch {
    return false;
  }
}

async function examRpcError(response: Response, reply: Reply) {
  const details: { code?: string } | null = await response.json().catch(() => null);
  if (details?.code === "42501" || response.status === 403) return reply(403, { error: "access" });
  if (details?.code === "22023") return reply(400, { error: "exam-decision" });
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(details?.code ?? ""))
    return reply(503, { error: "campus-migrations" });
  if (response.status === 401) return reply(401, { error: "session" });
  return reply(503, { error: "unavailable" });
}
