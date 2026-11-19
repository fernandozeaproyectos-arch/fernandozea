import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  participantFields,
  participantProfileUnit,
  readParticipantProfile,
} from "@/lib/academy-profile";
import { supabase } from "@/integrations/supabase/client";

export function ParticipantProfile({
  accountId,
  preview,
  onSaved,
}: {
  accountId: string;
  preview: boolean;
  onSaved: (name: string) => void;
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

  return (
    <section
      aria-labelledby="participant-profile-title"
      className="mx-auto max-w-6xl px-4 py-5 sm:px-8"
    >
      <div className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-8">
        <h2 id="participant-profile-title" className="font-display text-2xl">
          Mi ficha de participante
        </h2>
        <p className="text-sm text-muted-foreground">
          Puedes editar tu información cuando quieras. Tu instructor puede consultar tu ficha para
          dar seguimiento al curso.
        </p>
        {!values && !error && <p role="status">Cargando tu ficha…</p>}
        {values && (
          <form className="space-y-5" onSubmit={(event) => void save(event)}>
            <div className="grid gap-4 sm:grid-cols-2">
              {participantFields.map(({ key, label }) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={`participant-${key}`}>{label}</Label>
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
                  />
                </div>
              ))}
            </div>
            <Button type="submit" disabled={busy}>
              {busy ? "Guardando…" : "Guardar ficha"}
            </Button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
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
        {message && <p role="status">{message}</p>}
      </div>
    </section>
  );
}
