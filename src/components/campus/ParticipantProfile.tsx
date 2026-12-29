import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, X } from "lucide-react";
import {
  participantFields,
  participantProfileUnit,
  readParticipantProfile,
} from "@/lib/academy-profile";
import { supabase } from "@/integrations/supabase/client";

const groups = [
  { title: "Sobre ti", keys: ["nombre", "nombre-preferido", "edad", "certamen"] },
  { title: "Tu camino", keys: ["estudios", "ocupacion", "meta-profesional"] },
  { title: "Tu oratoria", keys: ["experiencia-certamen", "experiencia-oratoria"] },
] as const;

export function ParticipantProfile({
  accountId,
  preview,
  onSaved,
  pageant = false,
  courseName,
  onClose,
}: {
  accountId: string;
  preview: boolean;
  onSaved: (name: string) => void;
  /** The pageant questions belong to the beauty-pageant course only. */
  pageant?: boolean;
  courseName?: string;
  onClose?: () => void;
}) {
  const [values, setValues] = useState<Record<string, string> | null>(() =>
    preview ? readParticipantProfile({}) : null,
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (preview) return;
    const controller = new AbortController();
    async function load() {
      try {
        const [profile, answers] = await Promise.all([
          supabase
            .from("academy_profiles")
            .select("full_name")
            .eq("user_id", accountId)
            .abortSignal(controller.signal)
            .maybeSingle(),
          supabase
            .from("academy_answers")
            .select("unit_id, field_key, value")
            .eq("user_id", accountId)
            .in("unit_id", [participantProfileUnit, "intro-2"])
            .abortSignal(controller.signal),
        ]);
        if (controller.signal.aborted) return;
        if (profile.error || answers.error) throw new Error("profile");
        setValues(
          readParticipantProfile(
            Object.fromEntries(
              answers.data.map((item) => [`${item.unit_id}:${item.field_key}`, item.value]),
            ),
            profile.data?.full_name === "Participante" ? "" : profile.data?.full_name,
          ),
        );
      } catch {
        if (!controller.signal.aborted) setError("No se pudo cargar tu ficha. Intenta nuevamente.");
      }
    }
    void load();
    return () => controller.abort();
  }, [accountId, attempt, preview]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values || busy) return;
    const cleaned = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    );
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (!preview) {
        const identity = await supabase.auth.getUser();
        if (identity.error || identity.data.user?.id !== accountId) throw new Error("session");
        const { error } = await supabase.from("academy_answers").upsert(
          participantFields.map(({ key }) => ({
            user_id: accountId,
            unit_id: participantProfileUnit,
            field_key: key,
            value: cleaned[key],
            updated_at: new Date().toISOString(),
          })),
          { onConflict: "user_id,unit_id,field_key" },
        );
        if (error) throw error;
      }
      setValues(cleaned);
      onSaved(cleaned["nombre-preferido"] || cleaned.nombre);
      setMessage(
        preview
          ? "Ficha de prueba actualizada en esta vista."
          : "Tu ficha quedó guardada en tu cuenta.",
      );
    } catch {
      setError(
        "No se pudo guardar la ficha. Tus cambios siguen en el formulario para que puedas reintentar.",
      );
    } finally {
      setBusy(false);
    }
  }

  const fields = participantFields.filter((field) => pageant || !("pageant" in field));
  const name = values?.["nombre-preferido"]?.trim() || values?.nombre?.trim() || "";
  const initials =
    (values?.nombre?.trim() || name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "FZ";

  return (
    <section
      aria-labelledby="participant-profile-title"
      className="mx-auto max-w-5xl px-3 py-5 sm:px-8 sm:py-8"
    >
      <div className="campus-rise overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100 shadow-2xl">
        <header className="relative flex flex-wrap items-center gap-4 border-b border-slate-800 px-5 py-6 sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_0%,rgb(252_211_77/0.14),transparent_60%)]"
          />
          <span className="relative grid size-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-500 font-editorial text-2xl font-semibold text-amber-950 shadow-lg shadow-amber-500/20">
            {initials}
          </span>
          <div className="relative min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">
              Mi ficha de participante
            </p>
            <h2
              id="participant-profile-title"
              className="mt-1 truncate font-editorial text-2xl font-semibold sm:text-3xl"
            >
              {name || "Cuéntanos de ti"}
            </h2>
            {courseName && <p className="mt-0.5 text-sm text-slate-400">{courseName}</p>}
          </div>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="relative shrink-0 text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label="Cerrar mi ficha"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </header>
        <div className="space-y-6 px-5 py-6 sm:px-8 sm:py-8">
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
            Tu instructor usa esta ficha para conocerte y dar seguimiento a tu avance. Puedes
            editarla cuando quieras.
          </p>
          {!values && !error && (
            <p role="status" className="text-sm text-slate-300">
              Cargando tu ficha…
            </p>
          )}
          {values && (
            <form className="space-y-7" onSubmit={(event) => void save(event)}>
              {groups.map((group) => {
                const visible = fields.filter(({ key }) =>
                  (group.keys as readonly string[]).includes(key),
                );
                if (!visible.length) return null;
                return (
                  <fieldset key={group.title} className="space-y-4">
                    <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                      {group.title}
                    </legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {visible.map(({ key, label }) => (
                        <div
                          key={key}
                          className={`space-y-2 ${key === "experiencia-oratoria" ? "sm:col-span-2" : ""}`}
                        >
                          <Label htmlFor={`participant-${key}`} className="text-slate-200">
                            {label}
                          </Label>
                          <Input
                            id={`participant-${key}`}
                            value={values[key] ?? ""}
                            onChange={(event) => {
                              const value = event.currentTarget.value;
                              setValues((current) => ({ ...current, [key]: value }));
                            }}
                            disabled={busy}
                            type={key === "edad" ? "number" : "text"}
                            min={key === "edad" ? 1 : undefined}
                            max={key === "edad" ? 120 : undefined}
                            maxLength={300}
                            className="h-12 rounded-xl border-slate-700 bg-slate-950/70 px-4 text-base text-white placeholder:text-slate-500 focus-visible:border-amber-200/70 focus-visible:ring-amber-200/30"
                          />
                        </div>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
              <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 pt-6">
                <Button
                  type="submit"
                  disabled={busy}
                  className="h-11 rounded-full bg-amber-300 px-6 font-semibold text-slate-950 hover:bg-amber-200"
                >
                  {busy ? "Guardando…" : "Guardar ficha"}
                </Button>
                {message && (
                  <p
                    role="status"
                    className="inline-flex items-center gap-1.5 text-sm text-emerald-200"
                  >
                    <Check aria-hidden="true" className="size-4" /> {message}
                  </p>
                )}
              </div>
            </form>
          )}
          {error && (
            <p role="alert" className="text-sm text-amber-200">
              {error}
            </p>
          )}
          {!values && error && (
            <Button
              variant="outline"
              onClick={() => {
                setError("");
                setAttempt((current) => current + 1);
              }}
            >
              Reintentar
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
