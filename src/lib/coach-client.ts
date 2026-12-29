import { supabase } from "@/integrations/supabase/client";
import type { CoachHistoryItem, CoachReport, CoachRequest, CoachStatus } from "./campus-coach";

const messages: Record<string, string> = {
  "practice-ended":
    "Tus 3 meses de práctica terminaron, así que el Coach Interactivo ya no está disponible. El campus sigue abierto para que repases. Para seguir practicando con el Coach, pregunta por el Club de Oratoria.",
  "coach-limit": "Ya usaste todos los análisis del Coach de este mes. Se renuevan el día 1.",
  "coach-busy":
    "El Coach está atendiendo muchas solicitudes. Espera un minuto y vuelve a intentarlo.",
  "coach-no-speech":
    "No se escuchó suficiente voz para analizar la toma. Graba cerca del micrófono; este intento no cuenta.",
  "coach-timeout": "El análisis tardó demasiado. Intenta de nuevo; este intento no cuenta.",
  "coach-config": "El Coach todavía no está configurado en el servidor. Avisa a la Academia.",
  "coach-credits":
    "El Coach no está disponible por ahora. Avisa a la Academia; este intento no cuenta.",
  "campus-migrations": "El Coach se está activando en el campus. Intenta más tarde.",
  "coach-input": "La toma no tiene un formato válido para el análisis.",
};

async function coachFetch<T>(body?: CoachRequest): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const response = await fetch("/api/campus/coach", {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(body ? 120000 : 20000),
  });
  if (response.ok) return response.json() as Promise<T>;
  const details: { error?: string } | null = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("Tu sesión caducó. Vuelve a iniciar sesión.");
  if (response.status === 403)
    throw new Error("Tu inscripción actual no incluye el Coach Interactivo.");
  throw new Error(
    messages[details?.error ?? ""] ??
      "El Coach no está disponible en este momento. Intenta de nuevo.",
  );
}

export const loadCoach = () =>
  coachFetch<{ status: CoachStatus | null; history: CoachHistoryItem[] }>();

export const analyzeTake = (request: CoachRequest) =>
  coachFetch<{ id: string; report: CoachReport; transcript: string }>(request);
