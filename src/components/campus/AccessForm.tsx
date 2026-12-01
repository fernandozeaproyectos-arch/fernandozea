import { useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff, LockKeyhole, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitAccess, type SignIn } from "./contracts";

// The caller supplies sign-in without exposing provider tokens to the form.
export function AccessForm({
  signIn,
  onAccepted,
  title = "Acceso al campus",
  footer,
}: {
  signIn?: SignIn;
  onAccepted?: () => void;
  title?: string;
  footer?: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage("");
    const result = await submitAccess(
      { email: String(data.get("email") ?? ""), password: String(data.get("password") ?? "") },
      signIn,
    );
    const password = form.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
    setBusy(false);
    if (result.status === "accepted") {
      // This callback is navigation only. It never authorizes or supplies content.
      onAccepted?.();
    } else
      setMessage(
        result.status === "unavailable"
          ? "No se pudo completar el ingreso. El servicio no responde o está temporalmente indisponible. Intenta de nuevo."
          : "No se pudo autorizar el acceso. Verifica tus datos o consulta a la Academia de Oratoria.",
      );
  }
  return (
    <main
      data-academy-mobile
      className="flex min-h-dvh items-center justify-center bg-background px-6 py-12 text-foreground"
    >
      <div className="w-full max-w-md">
        <LockKeyhole aria-hidden="true" className="mb-6 size-8 text-primary" />
        <p className="mb-3 text-sm text-muted-foreground">Academia de Oratoria Fernando Zea</p>
        <h1 data-campus-title className="font-display text-3xl leading-tight">{title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Ingresa con el correo de tu cuenta. El curso se habilita cuando la Academia de Oratoria aprueba tu
          inscripción.
        </p>
        <form
          method="post"
          action="/api/campus/login"
          onSubmit={submit}
          className="mt-8 space-y-6"
          aria-label="Acceso individual"
        >
          <div className="space-y-2">
            <Label htmlFor="campus-email">Correo electrónico</Label>
            <Input
              id="campus-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={254}
              disabled={busy}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="campus-password">Contraseña</Label>
            <div className="relative">
              <Input
                id="campus-password"
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={1024}
                disabled={busy}
                className="h-11 pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={busy}
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="absolute inset-y-0 right-0 h-full w-11"
              >
                {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </Button>
            </div>
          </div>
          <p
            role="status"
            aria-live="polite"
            className="min-h-10 text-sm leading-relaxed text-muted-foreground"
          >
            {message}
          </p>
          <Button type="submit" variant="outline" disabled={busy} className="h-11 w-full">
            <LogIn aria-hidden="true" />
            {busy ? "Verificando…" : "Ingresar"}
          </Button>
        </form>
        {footer && <div className="mt-4 flex flex-col items-center gap-2">{footer}</div>}
      </div>
    </main>
  );
}
