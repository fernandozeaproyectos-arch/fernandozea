import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { validNewPassword } from "@/lib/account-rules";

export const Route = createFileRoute("/academia_/registro")({
  head: () => ({
    meta: [
      { title: "Solicitar acceso | Academia Fernando Zea" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!name || !validNewPassword(password, String(data.get("confirmation") ?? ""))) {
      setMessage(
        "Escribe tu nombre y comprueba que las contraseñas coincidan y tengan al menos 8 caracteres.",
      );
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name, academy_application: true },
          emailRedirectTo: new URL("/academia/campus", window.location.origin).href,
        },
      });
      if (error) {
        setMessage(
          error.status === 429
            ? "Se alcanzó el límite de solicitudes. Intenta más tarde."
            : error.code === "weak_password"
              ? "Elige una contraseña más segura e intenta de nuevo."
              : "No se pudo completar la solicitud. Si ya tienes cuenta, puedes iniciar sesión o recuperar tu contraseña.",
        );
        return;
      }
      form.reset();
      if (data.session) await navigate({ to: "/academia/campus" });
      else setSubmitted(true);
    } catch {
      setMessage("El servicio no está disponible en este momento. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-6 px-6 py-12 sm:py-20">
      <h1 className="font-display text-3xl sm:text-4xl">Solicitar acceso al campus</h1>
      {submitted ? (
        <p role="status">
          Si el correo admite un nuevo registro, recibirás un enlace para confirmarlo. Podrás abrir
          el curso cuando la academia apruebe tu inscripción.
        </p>
      ) : (
        <>
          <p className="text-muted-foreground">
            Crea tu cuenta con tu correo y confirma la dirección. La academia revisará tu solicitud
            antes de habilitar el curso.
          </p>
          <form method="post" className="space-y-4" onSubmit={(event) => void submit(event)}>
            <div className="space-y-2">
              <Label htmlFor="register-name">Nombre y apellidos</Label>
              <Input
                id="register-name"
                name="name"
                autoComplete="name"
                required
                maxLength={150}
                disabled={busy}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-email">Correo electrónico</Label>
              <Input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                disabled={busy}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-password">Contraseña</Label>
              <Input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                disabled={busy}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-confirmation">Confirma tu contraseña</Label>
              <Input
                id="register-confirmation"
                name="confirmation"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                disabled={busy}
              />
            </div>
            {message && <p role="alert">{message}</p>}
            <Button type="submit" disabled={busy}>
              {busy ? "Enviando…" : "Enviar solicitud"}
            </Button>
          </form>
        </>
      )}
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/academia/campus" className="underline">
          Iniciar sesión
        </Link>
        <Link to="/auth" className="underline">
          Recuperar contraseña
        </Link>
      </div>
    </main>
  );
}
