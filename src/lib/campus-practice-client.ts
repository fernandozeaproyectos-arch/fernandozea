import { supabase } from "@/integrations/supabase/client";
import type { PracticeAction } from "./campus-practice";

export async function practiceRequest<T>(
  action?: PracticeAction,
  lesson?: number,
  instructor = false,
): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const query = instructor ? "?instructor=1" : lesson ? `?lesson=${lesson}` : "";
  const response = await fetch(`/api/campus/practice${query}`, {
    method: action ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(action ? { "Content-Type": "application/json" } : {}),
    },
    body: action ? JSON.stringify(action) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 401) throw new Error("Vuelve a iniciar sesión.");
  if (response.status === 403) throw new Error("Tu cuenta no tiene permiso para esta acción.");
  if (action?.action === "guided" && response.status === 503) {
    throw new Error(
      "La entrega guiada no está disponible por ahora. Guarda tu toma o usa la práctica oral de la clase.",
    );
  }
  if (action?.action === "assignment" && response.status === 503) {
    throw new Error(
      "No se pudo registrar tu entrega en este momento. Guarda una copia de tu toma y vuelve a intentarlo en unos minutos.",
    );
  }
  if (response.status === 400)
    throw new Error("No se pudo completar la acción. Verifica los datos e intenta otra vez.");
  if (!response.ok) throw new Error("El servicio no está disponible. Intenta de nuevo.");
  return response.json() as Promise<T>;
}

export async function fetchInstructorManual() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const response = await fetch("/api/campus/manual", {
    headers: { Authorization: `Bearer ${data.session.access_token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error("El manual del instructor no está disponible para esta cuenta.");
  return URL.createObjectURL(await response.blob());
}

export async function downloadInstructorManual() {
  const url = await fetchInstructorManual();
  const link = document.createElement("a");
  link.href = url;
  link.download = "Metodo-Fernando-Zea-Instructor.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Administrator: the course a student sees in the campus. */
export async function courseAssignmentRequest(
  student: string,
  course?: string,
): Promise<{ course: string }> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const response = await fetch(
    `/api/campus/course?view=course-assignment&student=${encodeURIComponent(student)}`,
    {
      method: course ? "POST" : "GET",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        ...(course ? { "Content-Type": "application/json" } : {}),
      },
      body: course ? JSON.stringify({ student, course }) : undefined,
      signal: AbortSignal.timeout(20000),
    },
  );
  if (response.status === 401) throw new Error("Vuelve a iniciar sesión.");
  if (response.status === 403) throw new Error("Tu cuenta no tiene permiso para esta acción.");
  if (!response.ok) throw new Error("No se pudo consultar o guardar el curso. Intenta de nuevo.");
  return response.json() as Promise<{ course: string }>;
}
