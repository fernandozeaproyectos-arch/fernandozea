import { supabase } from "@/integrations/supabase/client";
import { labCatalogSchema, type LabAction } from "./campus-lab";

export async function labRequest<T>(query = "", action?: LabAction, timeout = 20000): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  const response = await fetch("/api/campus/lab" + query, {
    method: action ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(action ? { "Content-Type": "application/json" } : {}),
    },
    body: action ? JSON.stringify(action) : undefined,
    signal: AbortSignal.timeout(timeout),
  });
  if (response.status === 401) throw new Error("Tu sesión caducó. Vuelve a iniciar sesión.");
  if (response.status === 403) throw new Error("Tu cuenta no tiene acceso a esta acción.");
  if (!response.ok) {
    const details = await response.json().catch(() => null);
    const messages: Record<string, string> = {
      "lab-catalog-contract":
        "La función academy_lab_catalog devolvió un formato inesperado. Revisa la versión instalada en Lovable Cloud.",
      "lab-save-contract":
        "La base de datos no confirmó el guardado. Actualiza la biblioteca antes de volver a guardar.",
      "lab-data": "La solicitud contiene datos inválidos. Revisa los campos y vuelve a guardar.",
      "lab-url": "Pega un enlace válido de YouTube.",
      "lab-student": "Selecciona a una persona inscrita para consultar su actividad.",
      "lab-duplicate-video": "Este video ya está en la biblioteca. Busca su ficha para editarlo.",
      "lab-duplicate-category": "Ya existe una categoría con ese nombre. Elige otro nombre.",
      "lab-category-missing": "La categoría ya no existe. Actualiza la biblioteca y elige otra.",
      "lab-video-missing": "El video ya no existe. Actualiza la biblioteca.",
      "lab-video-unavailable": "El video ya no está publicado. Vuelve a la biblioteca.",
      "lab-program":
        "El programa configurado para el Laboratorio no existe. Revisa la configuración del campus.",
      "lab-upstream":
        "La base de datos rechazó la solicitud del Laboratorio. Actualiza la biblioteca y vuelve a intentar.",
      "campus-migrations": "Falta aplicar la migración del Laboratorio en Supabase.",
      "lab-analysis-empty": "Escribe al menos el veredicto antes de publicar el análisis.",
      "lab-analysis-storage":
        "No se pudo guardar el análisis en el almacenamiento privado del campus. Vuelve a intentar.",
      "lab-analysis-video":
        "La IA no pudo ver este video (puede ser privado o demasiado largo). Pega su transcripción y vuelve a generar el borrador.",
      "lab-analysis-timeout":
        "El análisis tardó demasiado. Intenta con un fragmento más corto (inicio y fin) o pega la transcripción.",
      "lab-analysis-busy": "La IA está ocupada. Espera un minuto y vuelve a intentar.",
      "lab-analysis-credits":
        "Se agotaron los créditos de IA del proyecto. Revisa tu plan en Lovable.",
      "lab-analysis-config": "Falta la clave de IA del proyecto (LOVABLE_API_KEY).",
      "lab-analysis-unavailable":
        "La IA no devolvió un análisis válido. Vuelve a intentar o escríbelo a mano.",
      "campus-program-config":
        "Falta configurar el programa del campus. Revisa ACADEMY_PROGRAM_ID.",
      "campus-auth-config": "Falta configurar la conexión del campus con Supabase.",
    };
    const message =
      details?.error && Object.hasOwn(messages, details.error) ? messages[details.error] : "";
    throw new Error(
      message || "El Laboratorio no está disponible en este momento. Intenta nuevamente.",
    );
  }
  return response.json().catch(() => {
    throw new Error(
      "El servidor no devolvió JSON del Laboratorio. Revisa que Preview ejecute la versión correcta.",
    );
  }) as Promise<T>;
}

export async function loadLabCatalog(view: "student" | "admin" | "student-preview" = "student") {
  const data = await labRequest<unknown>(view === "student" ? "" : "?view=" + view);
  const parsed = labCatalogSchema.safeParse(data);
  if (!parsed.success)
    throw new Error(
      "El catálogo recibido no tiene el formato del Laboratorio. Revisa la versión activa en Preview.",
    );
  return parsed.data;
}
