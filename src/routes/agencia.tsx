import { createFileRoute, Link } from "@tanstack/react-router";
import { Globe, Radio, ShieldAlert, Sparkles, Code2, Brain, Mail } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { Testimonials } from "@/components/site/Testimonials";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import fzPortraitAbout from "@/assets/fz-portrait-about.png.asset.json";
import { TRAJECTORY } from "@/lib/site-metrics";

export const Route = createFileRoute("/agencia")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Nuestra Agencia y Trayectoria en Comunicación | Fernando Zea" },
      { name: "description", content: "Conoce la agencia de Fernando Zea: 20 años de trayectoria, 4 plataformas de medios fundadas y más de 500 emisiones de radio en vivo. Guadalajara, México y América." },
      { property: "og:title", content: "Nuestra Agencia y Trayectoria en Comunicación | Fernando Zea" },
      { property: "og:description", content: "Comunicación estratégica y relaciones públicas con 20 años de trayectoria, 4 plataformas de medios fundadas y más de 500 emisiones de radio en vivo." },
      { property: "og:url", content: "https://fernandozea.com/agencia" },
      { property: "og:locale", content: "es_MX" },
      { name: "twitter:title", content: "Nuestra Agencia y Trayectoria en Comunicación | Fernando Zea" },
      { name: "twitter:description", content: "20 años de trayectoria, 4 plataformas de medios fundadas y más de 500 emisiones de radio en vivo." },
    ],
    links: [{ rel: "canonical", href: "https://fernandozea.com/agencia" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": "AboutPage", name: "La agencia de Fernando Zea",
      url: "https://fernandozea.com/agencia", about: { "@id": "https://fernandozea.com/#agency" },
      breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: "https://fernandozea.com/" },
        { "@type": "ListItem", position: 2, name: "La Agencia", item: "https://fernandozea.com/agencia" }
      ] }
    }) }],
  }),
  component: Agencia,
});

const PILLARS = [
  { icon: Globe, t: "Cobertura Continental", d: "Red activa en México, EUA, Colombia y +10 países de América." },
  { icon: Radio, t: "Acceso Directo a Medios", d: "Relaciones directas con TV, radio, prensa y medios digitales." },
  { icon: ShieldAlert, t: "Manejo de Crisis", d: "Protocolos de respuesta y contención mediática en tiempo real." },
  { icon: Sparkles, t: "Marketing Digital Avanzado", d: "Estrategias data-driven con tecnología de punta." },
  { icon: Code2, t: "Desarrollo Web & Diseño", d: "Sitios web de alto rendimiento y diseño premium." },
  { icon: Brain, t: "Inteligencia Artificial Aplicada", d: "IA al servicio de la comunicación y el marketing." },
];

function Agencia() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>La Agencia</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Agencia de Comunicación Integral, Relaciones Públicas y Marketing Digital con Cobertura en las Américas
          </h1>
          <div className="grid lg:grid-cols-2 gap-12 mt-12">
            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p>Somos una agencia de comunicación integral con dos grandes fortalezas: la profundidad de nuestras relaciones en medios, sector privado y sector público, y la capacidad tecnológica para ejecutar estrategias de marketing digital de alto impacto con inteligencia artificial.</p>
              <p>Operamos en México, Estados Unidos, Colombia y los principales mercados de América Latina. Trabajamos con empresas, marcas y líderes que necesitan construir autoridad, gestionar su narrativa, posicionarse en medios y acelerar su crecimiento digital.</p>
              <p>Contamos con alianzas estratégicas con agencias, medios de comunicación, desarrolladores, diseñadores, líderes de opinión e influencers en todo el continente americano, lo que nos permite ofrecer cobertura e impacto real desde Washington hasta Buenos Aires.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {PILLARS.map((p) => (
                <div data-motion-pointer data-motion-card key={p.t} className="bg-card border border-border p-5 rounded-md hover:border-gold/40 transition">
                  <p.icon className="h-7 w-7 text-foreground mb-3" />
                  <h3 className="font-display text-base mb-2">{p.t}</h3>
                  <p className="text-sm text-muted-foreground">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ESTRATEGA */}
      <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>El estratega detrás de la agencia</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Fernando Zea — Estratega con clientes en Estados Unidos y Latinoamérica
          </h2>
          <div className="grid lg:grid-cols-5 gap-12 mt-14">
            <div className="lg:col-span-2">
              <div className="aspect-[3/4] bg-gradient-to-br from-card to-background border border-border rounded-md relative overflow-hidden shadow-elevated">
                <img src={fzPortraitAbout.url} alt="Fernando Zea" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="font-display text-xl text-foreground">Fernando Zea</p>
                  <p className="text-xs uppercase tracking-widest text-foreground mt-1">Estratega · Conductor · Fundador</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4 text-muted-foreground leading-relaxed text-[15px]">
              <p>Fernando Zea es Ingeniero Industrial, agente de negocios y estratega de comunicación integral con una trayectoria que atraviesa la industria manufacturera, los medios de comunicación, el sector público y la alta dirección corporativa con clientes en Estados Unidos, Latinoamérica y Europa.</p>
              <p>Ha construido una de las redes de contacto más sólidas y diversas en el continente americano: vínculos con líderes del sector privado, tomadores de decisión en organismos públicos, directores de medios de comunicación, presidentes de cámaras empresariales, y figuras de primer nivel en entretenimiento, deporte y política.</p>
              <p>Durante más de seis años ha operado a nivel corporativo en la industria global del Network Marketing, liderando de forma integral la comunicación estratégica, el marketing digital y el posicionamiento de marca en mercados como México, Estados Unidos y Colombia.</p>
              <p>Su presencia en medios como Grupo Radio Fórmula (más de 500 emisiones de radio en vivo), MVS Radio, Tv Azteca, Telediario de Multimedios, Canal 13, Periódico Mural de Grupo Reforma, Revista Mundo Ejecutivo y plataformas internacionales como Univisión, Newsweek y Yahoo lo consolidan como una voz de autoridad reconocida.</p>
              <p>Ha sido Maestro de Ceremonias en Talent Land y Blockchain Land, Premio Adolf Horn, AEM, conductor del programa Capitaliza tu Talento en Grupo Radio Fórmula, y juez y coach en certámenes internacionales como Miss Universe, Mexicana Universal, Miss Earth y Teen Universe.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mt-14 pt-10 border-t border-border">
            {[[10, "países de presencia", "+"],[TRAJECTORY.liveBroadcasts, "emisiones de radio en vivo", "+"],[TRAJECTORY.years, "años de trayectoria", ""],[TRAJECTORY.ownedMedia, "plataformas de medios fundadas", ""],[null, "personas alcanzadas", "M+"]].map(([n, l, prefix]) => (
              <div key={l} className="min-w-0" aria-label={`${prefix}${n ?? ""} ${l}`}>
                <div data-motion-count={n ?? undefined} data-motion-prefix={prefix} aria-hidden="true" className="font-display text-4xl lg:text-5xl text-foreground tabular-nums">{prefix}{n}</div>
                <p aria-hidden="true" className="text-xs uppercase tracking-normal text-muted-foreground mt-2 leading-relaxed">{l}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link to="/contacto" className="inline-flex items-center gap-2 bg-gradient-gold text-primary-foreground px-6 py-3 rounded-sm font-medium shadow-gold">
              <Mail className="h-4 w-4" /> Hablemos de tu proyecto
            </Link>
            <WhatsAppButton asunto="mi proyecto" className="!px-6 !py-3" />
          </div>
        </div>
      </section>

      <Testimonials
        label="Casos y resultados"
        title="Ejemplos Representativos de lo que Hacemos por Nuestros Clientes"
      />
    </PageShell>
  );
}
