// Server-only: drafts a professional oratory analysis of a Laboratorio video with the AI gateway.
// The draft is returned to the administrator to review and edit; nothing is stored here, and a
// student never sees an analysis until an administrator publishes it.
import { z } from "zod";
import {
  analysisCriteria,
  labAnalysisSchema,
  youtubeWatch,
  type LabAnalysis,
  type LabVideo,
} from "./campus-lab";

const defaultEndpoint = "https://ai.gateway.lovable.dev/v1/chat/completions";
const defaultModel = "google/gemini-3.8-flash";

const instructions = `Eres coach profesional de oratoria de la Academia de Oratoria Fernando Zea.
Analizas un discurso para estudiantes de un curso de oratoria. Escribes en español de México, con
lenguaje neutro en género, y te diriges a quien estudia como "tú".

Reglas:
- Basa todo en lo que ves y escuchas en el material. Nunca inventes frases, datos ni momentos.
- Si solo tienes la transcripción, no evalúes el lenguaje corporal ni la mirada: omite ese criterio.
- Cita como máximo frases breves (menos de 15 palabras) y solo si son textuales.
- Sé equilibrado: reconoce fortalezas y señala mejoras concretas, con tono profesional y respetuoso.
- Los momentos usan segundos desde el inicio del video y deben corresponder a algo que ocurre ahí.
- El ejercicio debe poder hacerse en el Estudio de Práctica del campus en menos de 15 minutos.

Devuelve solo un objeto JSON con esta forma:
{
  "verdict": "veredicto en 1 o 2 frases: qué hace bien y qué enseña este video",
  "summary": "contexto, propósito y audiencia del discurso, y su estructura general (máx. 5 frases)",
  "scores": [{"criterion": uno de ${JSON.stringify(analysisCriteria)}, "score": 1 a 5, "comment": "por qué, con un ejemplo del video"}],
  "moments": [{"seconds": número, "kind": "fortaleza" o "mejora", "note": "qué pasa y qué aprender"}],
  "imitate": ["técnica concreta para imitar"],
  "avoid": ["error concreto para evitar"],
  "exercise": "ejercicio práctico basado en el video"
}
Entre 3 y 8 criterios, entre 3 y 8 momentos, entre 2 y 5 elementos en "imitate" y en "avoid".`;

type Draft = { ok: true; analysis: LabAnalysis } | { ok: false; status: number; error: string };

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const list = (value: unknown, max: number, size: number) =>
  Array.isArray(value)
    ? value
        .map((item) => text(item, size))
        .filter(Boolean)
        .slice(0, max)
    : [];

/** Trims a model answer to the stored format; anything that cannot be used is dropped. */
export function normalizeAnalysis(
  raw: unknown,
  basis: LabAnalysis["basis"],
  range: { start: number | null; end: number | null },
): LabAnalysis | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const criteria = new Set<string>(analysisCriteria);
  const seen = new Set<string>();
  const scores = (Array.isArray(value.scores) ? value.scores : []).flatMap((item) => {
    const entry = item as Record<string, unknown>;
    const criterion = text(entry?.criterion, 60);
    const score = Math.round(Number(entry?.score));
    if (!criteria.has(criterion) || seen.has(criterion) || !(score >= 1 && score <= 5)) return [];
    if (basis !== "video" && criterion === "Lenguaje corporal y mirada") return [];
    seen.add(criterion);
    return [{ criterion, score, comment: text(entry?.comment, 600) }];
  });
  const moments = (Array.isArray(value.moments) ? value.moments : [])
    .flatMap((item) => {
      const entry = item as Record<string, unknown>;
      const seconds = Math.round(Number(entry?.seconds));
      const note = text(entry?.note, 500);
      const kind = entry?.kind === "mejora" ? "mejora" : "fortaleza";
      if (!Number.isFinite(seconds) || seconds < 0 || seconds > 86400 || !note) return [];
      if (range.start !== null && seconds < range.start) return [];
      if (range.end !== null && seconds > range.end) return [];
      return [{ seconds, kind, note }];
    })
    .sort((a, b) => a.seconds - b.seconds)
    .slice(0, 10);
  const parsed = labAnalysisSchema.safeParse({
    verdict: text(value.verdict, 400),
    summary: text(value.summary, 1500),
    scores,
    moments,
    imitate: list(value.imitate, 6, 300),
    avoid: list(value.avoid, 6, 300),
    exercise: text(value.exercise, 800),
    basis,
  });
  return parsed.success && parsed.data.verdict ? parsed.data : null;
}

function parseJson(answer: string): unknown {
  const fenced = answer.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenced?.[1] ?? answer).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  try {
    return JSON.parse(start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate);
  } catch {
    return null;
  }
}

export async function draftLabAnalysis(
  video: Pick<LabVideo, "youtube_id" | "title" | "start_seconds" | "end_seconds" | "description">,
  input: { transcript: string; notes: string },
  bindings: Record<string, unknown>,
): Promise<Draft> {
  const key = z.string().min(1).safeParse(bindings.LOVABLE_API_KEY);
  if (!key.success) return { ok: false, status: 503, error: "lab-analysis-config" };
  const endpoint =
    typeof bindings.LAB_AI_URL === "string" && bindings.LAB_AI_URL
      ? bindings.LAB_AI_URL
      : typeof bindings.COACH_AI_URL === "string" && bindings.COACH_AI_URL
        ? bindings.COACH_AI_URL
        : defaultEndpoint;
  const model =
    typeof bindings.LAB_AI_MODEL === "string" && bindings.LAB_AI_MODEL
      ? bindings.LAB_AI_MODEL
      : typeof bindings.COACH_AI_MODEL === "string" && bindings.COACH_AI_MODEL
        ? bindings.COACH_AI_MODEL
        : defaultModel;
  const range = { start: video.start_seconds, end: video.end_seconds };
  const segment =
    range.start !== null || range.end !== null
      ? `Analiza solo el fragmento entre el segundo ${range.start ?? 0} y el ${range.end ?? "final"}.`
      : "Analiza el video completo.";
  const context = [
    `Video: "${video.title}" (${youtubeWatch(video.youtube_id)}). ${segment}`,
    video.description ? `Descripción de la academia: ${video.description}` : "",
    input.notes ? `Enfoque pedido por la academia: ${input.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  async function ask(withVideo: boolean) {
    const transcript = input.transcript
      ? `\n\nTranscripción (puede incluir marcas de tiempo):\n${input.transcript}`
      : "";
    const content: unknown[] = [
      {
        type: "text",
        text: `${context}${transcript}\n\n${
          withVideo
            ? "Mira y escucha el video."
            : "No puedes ver el video: analiza solo la transcripción y no evalúes el lenguaje corporal."
        }`,
      },
    ];
    if (withVideo)
      content.push({ type: "video_url", video_url: { url: youtubeWatch(video.youtube_id) } });
    try {
      return await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${key.data}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: instructions },
            { role: "user", content },
          ],
        }),
        signal: AbortSignal.timeout(110000),
      });
    } catch {
      return null;
    }
  }

  let basis: LabAnalysis["basis"] = "video";
  let response = await ask(true);
  // Some gateways or videos (private, too long) refuse video input; the transcript still works.
  if (
    response &&
    response.status >= 400 &&
    response.status < 500 &&
    ![401, 402, 429].includes(response.status)
  ) {
    console.error(
      "Lab analysis video input",
      response.status,
      (await response.text().catch(() => "")).slice(0, 300),
    );
    if (!input.transcript) return { ok: false, status: 422, error: "lab-analysis-video" };
    basis = "transcript";
    response = await ask(false);
  }
  if (!response) return { ok: false, status: 504, error: "lab-analysis-timeout" };
  if (response.status === 429) return { ok: false, status: 429, error: "lab-analysis-busy" };
  if (response.status === 402) return { ok: false, status: 503, error: "lab-analysis-credits" };
  if (!response.ok) {
    console.error(
      "Lab analysis model",
      response.status,
      (await response.text().catch(() => "")).slice(0, 300),
    );
    return { ok: false, status: 502, error: "lab-analysis-unavailable" };
  }
  const body = await response.json().catch(() => null);
  const answer: unknown = body?.choices?.[0]?.message?.content;
  const joined = Array.isArray(answer)
    ? answer.map((part: { text?: string }) => part?.text ?? "").join("")
    : String(answer ?? "");
  const analysis = normalizeAnalysis(parseJson(joined), basis, range);
  if (!analysis) return { ok: false, status: 502, error: "lab-analysis-unavailable" };
  return { ok: true, analysis };
}

// The academy's analyses live in one private file per program, next to the course manual:
// academy-private/lab-analysis/<program>.json. Only this server reads and writes it, with the
// service key, after checking the caller; browsers never reach the file.
const storedSchema = z.record(
  z.string().uuid(),
  z.object({ analysis: labAnalysisSchema, published: z.boolean(), updated_at: z.string() }),
);
export type StoredAnalyses = z.infer<typeof storedSchema>;

type Upstream = (path: string, key: string, init?: RequestInit) => Promise<Response>;
const analysesPath = (programId: string) =>
  `/storage/v1/object/academy-private/lab-analysis/${programId}.json`;
const auth = (key: string): Record<string, string> =>
  key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };

export async function readAnalyses(
  upstream: Upstream,
  key: string,
  programId: string,
): Promise<StoredAnalyses> {
  const response = await upstream(
    analysesPath(programId).replace("/object/", "/object/authenticated/"),
    key,
    { headers: auth(key), cache: "no-store" },
  );
  // No analysis has been saved yet.
  if (response.status === 400 || response.status === 404) return {};
  if (!response.ok) throw new Error("Analyses unavailable");
  const parsed = storedSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new Error("Analyses unreadable");
  return parsed.data;
}

export async function writeAnalysis(
  upstream: Upstream,
  key: string,
  programId: string,
  videoId: string,
  value: { analysis: LabAnalysis; published: boolean },
) {
  const current = await readAnalyses(upstream, key, programId);
  current[videoId] = { ...value, updated_at: new Date().toISOString() };
  const response = await upstream(analysesPath(programId), key, {
    method: "POST",
    headers: { ...auth(key), "Content-Type": "application/json", "x-upsert": "true" },
    body: JSON.stringify(current),
  });
  if (!response.ok) throw new Error("Analysis not saved");
}

/** Adds the stored analyses to a catalog; viewers who are not administrators get published ones only. */
export function withAnalyses<T extends { id: string }>(
  videos: T[],
  stored: StoredAnalyses,
  admin: boolean,
): (T & { analysis?: LabAnalysis; analysis_published?: boolean })[] {
  return videos.map((video) => {
    const entry = stored[video.id];
    if (!entry || (!admin && !entry.published)) return video;
    return { ...video, analysis: entry.analysis, analysis_published: entry.published };
  });
}
