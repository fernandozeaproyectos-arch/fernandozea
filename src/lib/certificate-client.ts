import { supabase } from "@/integrations/supabase/client";
import type { CoachModality } from "./campus-coach";

export type DocumentType = "diploma" | "constancia";

export type OwnCertificate = {
  folio: string;
  full_name: string;
  course_title: string;
  modality: CoachModality;
  document_type: DocumentType;
  hours: number;
  starts_on: string;
  ends_on: string;
  competencies: string[];
  issued_at: string;
};

export type StudentExtras = {
  modality: CoachModality | null;
  program_title: string | null;
  enrolled_on: string | null;
  /** Access dates (ISO); absent until the database has migration 0013. */
  starts_at?: string | null;
  practice_until?: string | null;
  ends_at?: string | null;
  coach_used: number;
  /** The class 12 final exam; absent until the database has migration 0010. */
  final_exam?: {
    submitted_at: string;
    scores: number[] | null;
    has_draft: boolean;
    approved_at: string | null;
  } | null;
  certificates: {
    folio: string;
    course_title: string;
    modality: CoachModality;
    document_type: DocumentType;
    issued_at: string;
    revoked_at: string | null;
  }[];
};

export type CertificateAction =
  | { action: "modality"; student: string; modality: CoachModality }
  | {
      action: "issue";
      student: string;
      course: string;
      kind: DocumentType;
      hours: number;
      startsOn: string;
      endsOn: string;
      competencies: string[];
    }
  | { action: "dates"; student: string; practiceUntil: string | null; endsAt: string | null }
  | { action: "revoke"; folio: string };

export type VerifiedCertificate = OwnCertificate & { revoked: boolean };

export const modalityLabel: Record<CoachModality, string> = {
  autodidacta: "Modalidad autodidacta",
  mentoria: "Modalidad mentoría en vivo",
};

export const documentTitle: Record<DocumentType, string> = {
  diploma: "Diploma",
  constancia: "Constancia de participación",
};

export const defaultCompetencies = [
  "Estructura del discurso",
  "Manejo de nervios y miedo escénico",
  "Voz, dicción y pausas",
  "Lenguaje corporal",
  "Mensaje claro y pensamiento crítico",
  "Persuasión e historias que conectan",
];

/** Dates are stored as calendar days; format them without shifting time zones. */
export function calendarDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const folioPattern = /^FZ-\d{4}-[2-9A-HJ-NP-Z]{6}$/;

export async function certificateRequest<T>(
  options: { student?: string; action?: CertificateAction } = {},
): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const query = options.student ? `?student=${encodeURIComponent(options.student)}` : "";
  const response = await fetch(`/api/campus/certificate${query}`, {
    method: options.action ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(options.action ? { "Content-Type": "application/json" } : {}),
    },
    body: options.action ? JSON.stringify(options.action) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (response.ok) return response.json() as Promise<T>;
  const details: { error?: string } | null = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("Tu sesión caducó. Vuelve a iniciar sesión.");
  if (response.status === 403) throw new Error("Tu cuenta no tiene permiso para esta acción.");
  if (details?.error === "certificate-exists")
    throw new Error("Esta persona ya tiene un certificado vigente de ese curso.");
  if (details?.error === "campus-migrations")
    throw new Error(
      "Falta aplicar la migración de certificados en la base de datos. Código ADM-MIGRACIÓN.",
    );
  if (response.status === 400)
    throw new Error("No se pudo guardar. Revisa que la inscripción esté aprobada.");
  throw new Error("El servicio no está disponible. Intenta de nuevo.");
}

/** Public lookup by exact folio; works without a session. */
export async function verifyCertificate(folio: string): Promise<VerifiedCertificate | null> {
  const normalized = folio.trim().toUpperCase();
  if (!folioPattern.test(normalized)) return null;
  // The generated types predate this function; keep the client as the call target.
  const client = supabase as unknown as {
    rpc: (
      name: string,
      args: Record<string, unknown>,
    ) => Promise<{ data: VerifiedCertificate[] | null; error: unknown }>;
  };
  const { data, error } = await client.rpc("academy_verify_certificate", {
    target_folio: normalized,
  });
  if (error) throw new Error("verification-unavailable");
  return data?.[0] ?? null;
}
