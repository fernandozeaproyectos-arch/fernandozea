import { supabase } from "@/integrations/supabase/client";
import type { LabContent, ProfileId, ProgressRow } from "./rhetoric";
import type { RhetoricAction } from "./rhetoric.server";

export type LabActivity = {
  id: string;
  kind: string;
  resource_ids: string[];
  payload: Record<string, unknown>;
  seconds: number;
  correct: number | null;
  total: number | null;
  self_scores: number[] | null;
  assignment_id: string | null;
  teacher_scores: number[] | null;
  teacher_feedback: string | null;
  reviewed_at: string | null;
  created_at: string;
};
export type LabAssignment = {
  id: string;
  kind: "ejercicio" | "reto-diario" | "reto-semanal";
  title: string;
  instructions: string;
  resource_ids: string[];
  starts_on: string;
  due_on: string | null;
  personal: boolean;
  done: boolean;
};
export type LabState = {
  profile: {
    profile: ProfileId;
    goal: string | null;
    diagnostic: Record<string, unknown> | null;
    final_report: Record<string, unknown> | null;
  } | null;
  progress: ProgressRow[];
  repertoire: {
    id: string;
    resource_id: string | null;
    text: string;
    note: string | null;
    created_at: string;
  }[];
  activity: LabActivity[];
  totals: { activities: number; seconds: number; days: number };
  assignments: LabAssignment[];
};

const messages: Record<string, string> = {
  session: "Tu sesión terminó. Vuelve a iniciar sesión.",
  access: "Tu cuenta no tiene acceso al laboratorio.",
  locked:
    "El Laboratorio de Retórica se abre con tu primer pago, cuando se habilita tu clase 1. Si ya pagaste, avísale a tu instructor.",
  limit: "Llegaste al límite de actividades por hoy. Descansa y sigue mañana.",
  input: "Revisa los datos e inténtalo de nuevo.",
  content: "El contenido no es válido.",
  "campus-migrations": "El laboratorio aún no está activado en la base de datos.",
  unavailable: "El laboratorio no está disponible en este momento. Intenta de nuevo.",
};

async function token() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error(messages.session);
  return data.session.access_token;
}

async function request<T>(query: string, body?: RhetoricAction): Promise<T> {
  const response = await fetch(`/api/campus/retorica${query}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${await token()}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const details = (await response.json().catch(() => null)) as {
      error?: string;
      detail?: string;
    } | null;
    throw new Error(details?.detail ?? messages[details?.error ?? ""] ?? messages.unavailable);
  }
  return (await response.json()) as T;
}

let cached: { tag: string; content: LabContent } | undefined;
/** The content travels once per visit and is revalidated with its version tag. */
export async function loadLabContent(): Promise<LabContent> {
  const response = await fetch("/api/campus/retorica?part=content", {
    headers: {
      Authorization: `Bearer ${await token()}`,
      ...(cached ? { "If-None-Match": cached.tag } : {}),
    },
  });
  if (response.status === 304 && cached) return cached.content;
  if (!response.ok) {
    const details = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(messages[details?.error ?? ""] ?? messages.unavailable);
  }
  const content = (await response.json()) as LabContent;
  cached = { tag: response.headers.get("ETag") ?? "", content };
  return content;
}

export const loadLabState = () => request<LabState>("?part=state");
export const labAction = <T = { ok: true }>(body: RhetoricAction) => request<T>("", body);
export const labAdmin = <T>(view: string, extra = "") => request<T>(`?view=${view}${extra}`);

export type RecordInput = {
  kind: Extract<RhetoricAction, { action: "record" }>["kind"];
  resources: string[];
  payload?: Record<string, unknown>;
  seconds: number;
  correct?: number | null;
  total?: number | null;
  scores?: number[] | null;
  assignment?: string | null;
};
export const recordActivity = (input: RecordInput) =>
  labAction<{ id: string }>({ action: "record", ...input });
