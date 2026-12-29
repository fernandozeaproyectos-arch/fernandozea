import { supabase } from "@/integrations/supabase/client";
import type {
  FinishResult,
  SimulatorAdminItem,
  SimulatorHistoryItem,
  SimulatorRequest,
  SimulatorStatus,
  StartResult,
  TurnResult,
} from "./simulator";

const messages: Record<string, string> = {
  "practice-ended":
    "Tus 3 meses de práctica terminaron, así que el Simulador ya no está disponible. El campus sigue abierto para que repases. Para seguir practicando, pregunta por el Club de Oratoria.",
  "simulator-limit": "Ya usaste tus simulaciones de este mes. Se renuevan el día 1 de cada mes.",
  "simulator-busy":
    "El simulador está atendiendo muchas conversaciones. Espera un minuto e intenta de nuevo.",
  "simulator-no-speech":
    "No se escuchó tu respuesta con claridad. Grábala de nuevo cerca del micrófono; este intento no cuenta.",
  "simulator-timeout": "La respuesta tardó demasiado. Intenta de nuevo; este intento no cuenta.",
  "simulator-config":
    "El simulador todavía no está configurado en el servidor. Avisa a la Academia.",
  "simulator-credits": "El simulador no está disponible por ahora. Avisa a la Academia.",
  "simulator-closed":
    "Esta conversación ya se cerró (pasó mucho tiempo o ya tiene su reporte). Empieza una nueva.",
  "simulator-history": "La conversación no coincide con la registrada. Empieza una nueva.",
  "simulator-done": "La conversación terminó. Pide tu reporte.",
  "campus-migrations": "El simulador se está activando en el campus. Intenta más tarde.",
  "simulator-input": "La respuesta no tiene un formato válido. Graba de nuevo.",
};

async function simulatorFetch<T>(body?: SimulatorRequest, view?: "admin"): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const response = await fetch(`/api/campus/simulador${view ? `?view=${view}` : ""}`, {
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
    throw new Error("Tu inscripción actual no incluye el Simulador de Conversaciones.");
  throw new Error(
    messages[details?.error ?? ""] ??
      "El simulador no está disponible en este momento. Intenta de nuevo.",
  );
}

export const loadSimulator = () =>
  simulatorFetch<{ status: SimulatorStatus | null; history: SimulatorHistoryItem[] }>();
export const loadSimulatorAdmin = () => simulatorFetch<SimulatorAdminItem[]>(undefined, "admin");
export const startConversation = (body: Extract<SimulatorRequest, { action: "start" }>) =>
  simulatorFetch<StartResult>(body);
export const sendAnswer = (body: Extract<SimulatorRequest, { action: "turn" }>) =>
  simulatorFetch<TurnResult>(body);
export const finishConversation = (body: Extract<SimulatorRequest, { action: "finish" }>) =>
  simulatorFetch<FinishResult>(body);
