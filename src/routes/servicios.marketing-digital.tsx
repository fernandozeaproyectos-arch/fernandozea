import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Code2, Search, Gauge, Palette, Brain, Workflow, Share2, Megaphone, BarChart3, ShoppingCart, BookOpen, Compass,
} from "lucide-react";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/servicios/marketing-digital")({
  head: () => ({
    meta: [
      { title: "Marketing Digital, Web e IA — Fernando Zea" },
      { name: "description", content: "Desarrollo web, SEO, marketing digital avanzado e inteligencia artificial aplicada al marketing y la comunicación." },
      { property: "og:title", content: "Marketing Digital · Web · IA — Fernando Zea" },
      { property: "og:description", content: "Servicios digitales avanzados con IA para empresas de las Américas." },
    ],
  }),
  component: MarketingDigital,
});

const GROUPS = [
  {
    id: "web-seo",
    label: "Desarrollo Web y SEO",
    items: [
      { icon: Code2, t: "Desarrollo Web Profesional y Avanzado", d: "Sitios corporativos, landing pages de alto impacto y portales institucionales. Arquitectura escalable, rendimiento optimizado y UX que convierte." },
      { icon: Search, t: "Posicionamiento Web (SEO)", d: "SEO técnico y de contenido para posicionar en Google: auditorías, keywords, on-page, link building y reportes." },
      { icon: Gauge, t: "Optimización (CRO y Rendimiento)", d: "Auditorías técnicas (Core Web Vitals), optimización de código, mejora de UX/UI y tests A/B." },
      { icon: Palette, t: "Diseño Digital y Branding Visual", d: "Identidad visual, logotipos, manuales de marca, presentaciones ejecutivas y activos gráficos de alto impacto." },
    ],
  },
  {
    id: "publicidad-redes",
    label: "Publicidad y Redes Sociales",
    items: [
      { icon: Share2, t: "Gestión de Redes Sociales", d: "Estrategia, producción y gestión en Instagram, LinkedIn, Facebook, TikTok, YouTube y X." },
      { icon: Megaphone, t: "Publicidad Digital (SEM, Meta, Programática)", d: "Google Ads, Meta Ads, LinkedIn Ads y redes programáticas con optimización continua." },
      { icon: BookOpen, t: "Contenido y Marketing de Atracción", d: "Inbound Marketing: blogs, videos, podcasts e infografías que construyen autoridad." },
    ],
  },
  {
    id: "ia-automatizacion",
    label: "IA y Automatización",
    items: [
      { icon: Brain, t: "Inteligencia Artificial Aplicada", d: "Generación de contenido asistida por IA, análisis predictivo, chatbots inteligentes y personalización masiva." },
      { icon: Workflow, t: "Automatización de Marketing", d: "Secuencias de email, nurturing de leads, automatización de redes sociales y CRM inteligente en piloto automático." },
      { icon: Compass, t: "Consultoría en Transformación Digital", d: "Diagnóstico, hoja de ruta, selección de herramientas y formación de equipos." },
    ],
  },
  {
    id: "analitica-ecommerce",
    label: "Analítica y E-commerce",
    items: [
      { icon: BarChart3, t: "Analítica Digital y Reportes", d: "GA4, Looker Studio y dashboards personalizados con insights accionables." },
      { icon: ShoppingCart, t: "E-commerce y Ventas Online", d: "Tiendas en línea, estrategias de conversión y optimización de embudos de venta digital." },
    ],
  },
];

function MarketingDigital() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-tech/5 via-background to-background pointer-events-none" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-tech/10 rounded-full blur-3xl pointer-events-none" />
        <div className="container-px mx-auto max-w-7xl relative z-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <span className="h-px w-10 bg-tech" />
            <span className="text-xs uppercase tracking-[0.25em] text-tech font-mono">Marketing · Tech · IA</span>
          </div>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Marketing Digital Avanzado, Desarrollo Web e Inteligencia Artificial para Empresas
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Si tu sitio recibe visitas pero no genera conversaciones comerciales, o tu equipo pierde horas
            en tareas repetitivas, el problema es de sistema, no de esfuerzo. Construimos sitios que
            convierten, campañas medibles y automatizaciones con IA para fundadores, firmas profesionales
            y corporativos en expansión hacia México, Estados Unidos y Colombia.
          </p>
          <div className="mt-12 space-y-14">
            {GROUPS.map((g) => (
              <div key={g.id} id={g.id} className="scroll-mt-28">
                <div className="flex items-center gap-3 mb-6">
                  <span className="h-px w-8 bg-tech" />
                  <h2 className="font-display text-2xl lg:text-3xl">{g.label}</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {g.items.map((s) => (
                    <article key={s.t} className="group bg-card border border-border p-6 rounded-md hover:border-tech/60 hover:-translate-y-1 transition-all">
                      <div className="inline-flex p-2 rounded bg-tech/10 mb-4">
                        <s.icon className="h-6 w-6 text-tech" />
                      </div>
                      <h3 className="font-display text-lg mb-3 leading-snug">{s.t}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 bg-card border border-tech/30 rounded-md">
            <p className="text-foreground flex-1">¿Listo para llevar tu empresa al siguiente nivel digital?</p>
            <Link to="/contacto" className="bg-gradient-tech text-tech-foreground px-5 py-2.5 rounded-sm text-sm font-medium">Solicitar diagnóstico</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
