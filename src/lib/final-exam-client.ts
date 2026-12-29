import { supabase } from "@/integrations/supabase/client";
import type {
  AdminFinalReview,
  Dictamen,
  ExamApprove,
  ExamDraftRequest,
  FinalReviewStatus,
} from "./final-exam";

const messages: Record<string, string> = {
  "exam-busy":
    "El Coach está atendiendo muchas solicitudes. Espera un minuto y vuelve a intentarlo.",
  "exam-no-speech":
    "No se escuchó suficiente voz para preparar el dictamen. Tu instructor revisará tu video de todos modos.",
  "exam-timeout": "La preparación del dictamen tardó demasiado. Vuelve a intentarlo.",
  "exam-config": "El dictamen todavía no está configurado en el servidor. Avisa a la Academia.",
  "exam-credits": "El dictamen no está disponible por ahora. Tu instructor revisará tu video.",
  "exam-exists": "Tu dictamen ya está listo para la revisión de tu instructor.",
  "campus-migrations": "El examen final se está activando en el campus. Intenta más tarde.",
  "exam-input": "La grabación no tiene un formato válido para el dictamen.",
  "exam-decision": "Ese examen no se puede aprobar. Revisa que sea la entrega de la clase 12.",
};

async function examFetch<T>(body?: unknown, admin = false): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const response = await fetch(`/api/campus/exam${admin ? "?view=admin" : ""}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(body ? 200000 : 20000),
  });
  if (response.ok) return response.json() as Promise<T>;
  const details: { error?: string } | null = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("Tu sesión caducó. Vuelve a iniciar sesión.");
  if (response.status === 403) throw new Error("No tienes acceso a este examen.");
  throw new Error(
    messages[details?.error ?? ""] ?? "El dictamen no está disponible en este momento.",
  );
}

export const loadFinalReview = () => examFetch<FinalReviewStatus[]>();
export const requestDictamen = (request: Omit<ExamDraftRequest, "action">) =>
  examFetch<{ ok: true }>({ action: "draft", ...request });
export const loadFinalReviews = () => examFetch<AdminFinalReview[]>(undefined, true);
export const approveFinalExam = (request: Omit<ExamApprove, "action">) =>
  examFetch<{ dictamen: Dictamen }>({ action: "approve", ...request });
