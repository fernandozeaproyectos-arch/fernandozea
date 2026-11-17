import { createFileRoute } from "@tanstack/react-router";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { ContactForm } from "@/components/site/ContactForm";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { WHATSAPP_DISPLAY } from "@/lib/contact";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contacto — Fernando Zea | Respuesta en 24 horas" },
      { name: "description", content: "Contáctanos para relaciones públicas, comunicación, manejo de crisis, marketing digital, desarrollo web e IA." },
      { property: "og:title", content: "Contacto — Fernando Zea" },
      { property: "og:description", content: "Respondemos en máximo 24 horas hábiles." },
    ],
  }),
  component: Contacto,
});

function Contacto() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Contacto</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Contacta Nuestra Agencia — Respuesta en 24 Horas
          </h1>
          <div className="mt-8 bg-card border border-border rounded-md p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center gap-5">
            <div className="flex-1">
              <h2 className="font-display text-xl lg:text-2xl">¿Prefieres algo más directo?</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Escríbenos por WhatsApp al {WHATSAPP_DISPLAY} y te respondemos sin llenar formularios.
              </p>
            </div>
            <WhatsAppButton asunto="mi proyecto" />
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mt-12">
            <div>
              <h2 className="font-display text-2xl mb-5">¿Listo para construir tu estrategia?</h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Ya sea que necesites posicionarte en medios, manejar una crisis, desarrollar tu sitio web,
                implementar IA en tu marketing o diseñar tu narrativa de marca, estamos aquí para escucharte.
              </p>
              <p className="text-sm text-muted-foreground mb-8">Atendemos en español e inglés. Respondemos en máximo 24 horas hábiles.</p>

              <div className="bg-card border border-border p-6 rounded-md mb-6">
                <p className="text-xs uppercase tracking-widest text-foreground mb-2">Email</p>
                <a href="mailto:contacto@fernandozea.com" className="font-display text-2xl text-foreground hover:text-gold transition break-all">
                  contacto@fernandozea.com
                </a>
                <p className="text-xs uppercase tracking-widest text-foreground mt-5 mb-1">WhatsApp</p>
                <p className="font-display text-xl text-foreground">{WHATSAPP_DISPLAY}</p>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Cobertura</p>
                  <p>México · Estados Unidos · Colombia · América Latina</p>
                </div>
                <div className="pt-4">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Consultas que atendemos</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>· Relaciones públicas y posicionamiento en medios</li>
                    <li>· Manejo y contención de crisis corporativa</li>
                    <li>· Relaciones corporativas y estratégicas</li>
                    <li>· Desarrollo web y optimización de sitios</li>
                    <li>· Posicionamiento web y SEO</li>
                    <li>· Marketing digital con inteligencia artificial</li>
                    <li>· Diseño digital y branding</li>
                    <li>· Conducción y producción de eventos</li>
                    <li>· Colaboración entre agencias (B2B)</li>
                  </ul>
                </div>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
