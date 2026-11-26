import { supabase } from "@/integrations/supabase/client";
import type { LabAction } from "./campus-lab";

export async function labRequest<T>(query = "", action?: LabAction): Promise<T> {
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
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 401) throw new Error("Tu sesión caducó. Vuelve a iniciar sesión.");
  if (response.status === 403) throw new Error("Tu cuenta no tiene acceso a esta acción.");
  if (response.status === 400 || response.status === 409)
    throw new Error(
      "Revisa los datos. Puede haber un nombre duplicado o una categoría que dejó de existir.",
    );
  if (!response.ok) {
    const details = await response.json().catch(() => null);
    if (details?.error === "campus-migrations")
      throw new Error("Falta aplicar la migración del Laboratorio en Supabase.");
    throw new Error("El Laboratorio no está disponible en este momento.");
  }
  return response.json() as Promise<T>;
}
