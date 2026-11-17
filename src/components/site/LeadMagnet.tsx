import { useRef, useState } from "react";
import { Download, Check } from "lucide-react";
import { SectionLabel } from "./PageShell";
import { trackFormStart, trackFormSubmit } from "@/lib/analytics";

export function LeadMagnet() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const startedRef = useRef(false);

  return (
    <section className="py-20 lg:py-28">
      <div className="container-px mx-auto max-w-7xl">
        <div className="bg-card border border-border rounded-md p-8 lg:p-12 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div>
            <SectionLabel>Recurso gratuito</SectionLabel>
            <h2 className="font-display text-2xl lg:text-3xl leading-tight">
              Descarga la guía: 5 señales de que tu marca necesita relaciones públicas
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Un diagnóstico breve para saber si tu empresa está lista para invertir en presencia
              mediática — y qué esperar en los primeros 90 días. Sin compromiso.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              {/* TODO: reemplazar por el archivo real de la guía */}
              Te la enviamos por correo junto con un diagnóstico gratuito de presencia en medios en 24 horas.
            </p>
          </div>

          {sent ? (
            <div className="flex items-center gap-3 text-foreground">
              <Check className="h-6 w-6" />
              <p className="text-sm">
                ¡Listo! Enviaremos la guía a <span className="font-medium">{email}</span>.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                trackFormSubmit("lead_magnet_guia_pr", { email_domain: email.split("@")[1] || "" });
                setSent(true);
              }}
              className="space-y-3"
            >
              <label htmlFor="lm-email" className="text-xs uppercase tracking-widest text-muted-foreground">
                Tu correo
              </label>
              <input
                id="lm-email"
                type="email"
                required
                value={email}
                onFocus={() => {
                  if (startedRef.current) return;
                  startedRef.current = true;
                  trackFormStart("lead_magnet_guia_pr");
                }}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@empresa.com"
                className="w-full bg-background border border-border rounded-sm px-4 py-3 text-sm outline-none focus:border-gold transition"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-gold text-primary-foreground px-6 py-3.5 rounded-sm font-medium shadow-gold hover:opacity-90 transition"
              >
                <Download className="h-4 w-4" /> Quiero la guía
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
