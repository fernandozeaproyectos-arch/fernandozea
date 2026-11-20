import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, ArrowRight, Globe, Radio, ShieldAlert, Sparkles, Code2, Brain, Newspaper } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Testimonials } from "@/components/site/Testimonials";
import { LeadMagnet } from "@/components/site/LeadMagnet";
import fzPortraitHero from "@/assets/fz-hero-portrait-bw.jpg.asset.json";
import fzPortraitAbout from "@/assets/fz-portrait-about.png.asset.json";
import imgComunicacionPR from "@/assets/pr-microfonos-medios.jpeg.asset.json";
import imgManejoCrisis from "@/assets/manejo-crisis-v2.jpeg.asset.json";
import imgWebDigital from "@/assets/web-digital.jpg.asset.json";
import imgIAAplicada from "@/assets/ia-aplicada-v2.jpeg.asset.json";
import logoSinergia from "@/assets/logo-sinergia.png.asset.json";
import logoGlamour from "@/assets/logo-glamour.png.asset.json";
import logoDeporte from "@/assets/logo-deldeporte.png.asset.json";
import logoAutos from "@/assets/logo-zonaautos.png.asset.json";
import { TRAJECTORY } from "@/lib/site-metrics";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Agencia de Relaciones Públicas en Guadalajara y México | Fernando Zea" },
      {
        name: "description",
        content:
          "Relaciones públicas y comunicación estratégica en Guadalajara y México. 20 años de trayectoria, más de 500 emisiones de radio en vivo y 4 medios propios.",
      },
      { property: "og:title", content: "Agencia de Relaciones Públicas en Guadalajara y México | Fernando Zea" },
      { property: "og:description", content: "Posicionamos empresas, marcas y líderes con relaciones públicas, presencia en medios, 20 años de trayectoria y un ecosistema editorial propio." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://fernandozea.com/" },
      { property: "og:locale", content: "es_MX" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Agencia de Relaciones Públicas en Guadalajara y México | Fernando Zea" },
      { name: "twitter:description", content: "Comunicación estratégica y relaciones públicas respaldadas por 20 años de trayectoria y 4 medios propios." },
    ],
    links: [{ rel: "canonical", href: "https://fernandozea.com/" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": "ProfessionalService",
      "@id": "https://fernandozea.com/#agency", name: "Fernando Zea",
      url: "https://fernandozea.com/", description: "Relaciones públicas, comunicación estratégica y posicionamiento en medios para empresas, marcas y líderes.",
      areaServed: ["México", "Estados Unidos", "Latinoamérica"],
      hasOfferCatalog: { "@type": "OfferCatalog", name: "Comunicación estratégica", itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Relaciones públicas y comunicación corporativa", url: "https://fernandozea.com/servicios/comunicacion-pr" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Publicaciones en medios propios", url: "https://fernandozea.com/medios-propios" } }
      ] }
    }) }],
  }),
  component: Home,
});

const HIGHLIGHTS = [
  { icon: Radio, t: "Comunicación Corporativa y PR", d: "Nuestro servicio central: estrategia, mensajes y relaciones públicas para empresas y líderes.", to: "/servicios/comunicacion-pr" },
  { icon: Globe, t: "Posicionamiento en Medios", d: "Relación con prensa, radio, TV y medios digitales en México y el extranjero.", to: "/medios" },
  { icon: ShieldAlert, t: "Consultoría de Comunicación y Reputación", d: "Diagnóstico, vocería y manejo de crisis para proteger tu reputación.", to: "/servicios/comunicacion-pr" },
  { icon: Newspaper, t: "Publicaciones en Medios Propios", d: "Espacios comerciales en nuestros 4 medios digitales, identificados como contenido contratado.", to: "/medios-propios" },
  { icon: Sparkles, t: "Complementarios: Digital, Web e IA", d: "Marketing digital, desarrollo web e inteligencia artificial en apoyo a la estrategia de comunicación.", to: "/servicios/marketing-digital" },
] as const;

const CREDENCIALES = [
  "Colaborador editorial de MVS Negocios",
  "Corresponsal en Jalisco y aliado comercial de Grupo Mundo Ejecutivo",
  "Más de 500 emisiones de Capitaliza tu Talento en Grupo Fórmula",
  "Fundador y director de cuatro medios digitales propios",
] as const;

const MEDIOS_PROPIOS = [
  { name: "SinergiaEmpresarial.mx", url: "https://sinergiaempresarial.mx", tag: "Negocios", logo: logoSinergia.url, lightLogo: true, desc: "Negocios y emprendimiento para empresarios, directivos y cámaras. Ideal para posicionar liderazgo, expansión e inversión." },
  { name: "GlamouryEstilo.com", url: "https://glamouryestilo.com", tag: "Lifestyle", logo: logoGlamour.url, desc: "Moda, belleza y lifestyle en América Latina. Ideal para lanzamientos de producto, certámenes y campañas de consumo." },
  { name: "DelDeporte.com", url: "https://deldeporte.com", tag: "Deportes", logo: logoDeporte.url, lightLogo: true, desc: "Cobertura deportiva de alto nivel. Ideal para patrocinios, marcas deportivas, atletas y activaciones de marca." },
  { name: "ZonaDeAutos.com", url: "https://zonadeautos.com", tag: "Automovilismo", logo: logoAutos.url, desc: "Automovilismo y mundo motor. Ideal para lanzamientos de vehículos, agencias y marcas del sector automotriz." },
];

function Home() {
  return (
    <PageShell>
      {/* HERO */}
      <section data-motion-hero data-motion-pointer className="relative bg-gradient-hero grain overflow-hidden -mt-24 pt-24">
        <div className="absolute inset-0 pointer-events-none z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,oklch(0.08_0_0)_90%)]" />
        </div>

        <div className="lg:hidden absolute inset-0 z-0">
          <img data-motion-photo src={fzPortraitHero.url} alt="Fernando Zea" className="w-full h-full object-cover object-[60%_15%]" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,oklch(0.08_0_0)_90%)]" />
        </div>

        <div data-motion-atmosphere aria-hidden="true" />
        <div data-motion-grid aria-hidden="true" />
        <div className="container-px mx-auto max-w-7xl pt-16 lg:pt-20 pb-20 lg:pb-28 relative z-20">
          <div className="grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-16 items-center">
            <div data-motion-sequence className="max-w-2xl order-2 lg:order-1 min-w-0">
              <SectionLabel>Comunicación Integral</SectionLabel>
              <p className="text-muted-foreground text-sm mb-1 tracking-wide">Hola, soy</p>
              <p className="font-display text-2xl text-foreground mb-3">Fernando Zea</p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-5xl leading-[1.12] tracking-normal [overflow-wrap:anywhere]">
                Comunicación estratégica. <span data-motion-emphasis>Relaciones que generan <span className="text-gold">oportunidades.</span></span>
              </h1>
              <p className="mt-6 text-base lg:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Posicionamos empresas, marcas y líderes mediante relaciones públicas, presencia en medios y estrategias de comunicación respaldadas por 20 años de trayectoria y un ecosistema editorial propio.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link data-motion-border data-motion-sweep to="/contacto" className="inline-flex items-center gap-2 bg-gradient-gold text-primary-foreground px-7 py-4 rounded-sm font-medium shadow-gold hover:opacity-90 transition">
                  <Mail className="h-4 w-4" /> Habla con nosotros
                </Link>
                <WhatsAppButton asunto="mi proyecto" />
                <Link data-motion-link data-motion-border to="/agencia" className="inline-flex items-center gap-2 border border-border text-foreground px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition">
                  Conoce la Agencia <ArrowRight data-motion-arrow className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-10 grid grid-cols-3 gap-3 max-w-xl">
                {[[TRAJECTORY.years,"Años de trayectoria",""],[TRAJECTORY.liveBroadcasts,"Emisiones de radio en vivo","+"],[TRAJECTORY.ownedMedia,"Medios de comunicación propios",""]].map(([n,l,prefix]) => (
                  <div data-motion-pointer data-motion-card key={l} className="min-w-0 bg-card/60 border border-border rounded-md px-3 py-4 backdrop-blur" aria-label={`${prefix}${n} ${l}`}>
                    <div data-motion-count={n} data-motion-prefix={prefix} aria-hidden="true" className="font-display text-3xl text-foreground tabular-nums">{prefix}{n}</div>
                    <p aria-hidden="true" className="text-xs text-muted-foreground mt-2 leading-relaxed">{l}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden lg:flex relative items-center justify-center lg:justify-end order-1 lg:order-2 min-w-0">
              <div className="relative w-full max-w-[360px] sm:max-w-[440px] lg:max-w-[520px] aspect-[864/1184]">
                <img
                  data-motion-photo
                  data-motion-depth
                  src={fzPortraitHero.url}
                  alt="Fernando Zea"
                  width={864}
                  height={1184}
                  className="w-full h-full object-cover object-top"
                  style={{ maskImage: "radial-gradient(ellipse 62% 60% at 55% 42%, black 45%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 62% 60% at 55% 42%, black 45%, transparent 100%)" }}
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="surface-navy py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Qué hacemos</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-3xl leading-tight">
            Comunicación corporativa y relaciones públicas, con servicios que la complementan
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            El eje es la comunicación corporativa y las relaciones públicas. A partir de ahí trabajamos el posicionamiento en medios, la consultoría de reputación y las publicaciones en nuestros medios propios. Marketing digital, web e IA se suman como apoyo a esa estrategia.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {HIGHLIGHTS.map((p) => (
              <Link
                key={p.t}
                to={p.to}
                data-motion-pointer
                data-motion-card
                className="bg-card border border-border p-6 rounded-md hover:border-gold/40 hover:-translate-y-1 transition-all group"
              >
                <p.icon className="h-7 w-7 text-foreground mb-3" />
                <h3 className="font-display text-lg mb-2">{p.t}</h3>
                <p className="text-sm text-muted-foreground">{p.d}</p>
                <span className="inline-flex items-center gap-1 text-xs text-foreground mt-4 group-hover:gap-2 transition-all">
                  Ver más <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* OFERTA DESTACADA: RED EDITORIAL PROPIA */}
      <section className="py-16 lg:py-24 bg-secondary/40" aria-labelledby="oferta-destacada">
        <div className="container-px mx-auto max-w-7xl">
          <div className="relative">
            <div className="relative">
              <SectionLabel>Oferta destacada</SectionLabel>
              <h2 id="oferta-destacada" className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
                Publica tu marca en nuestra red de medios propios
              </h2>
              <p className="mt-5 text-muted-foreground max-w-4xl leading-relaxed text-base lg:text-lg">
                Fernando Zea es fundador y director general de cuatro medios digitales propios: SinergiaEmpresarial.mx, GlamouryEstilo.com, DelDeporte.com y ZonaDeAutos.com, con presencia y alcance en México, Estados Unidos y Latinoamérica.
              </p>
              <p className="mt-5 text-muted-foreground max-w-4xl leading-relaxed text-base lg:text-lg">
                Esta plataforma de medios ofrece a las marcas una ventaja estratégica: mayor agilidad de publicación, flexibilidad editorial, soluciones publicitarias personalizadas y condiciones comerciales competitivas, facilitando campañas de comunicación con mayor proyección y oportunidades de posicionamiento en distintos mercados.
              </p>
              <div className="grid sm:grid-cols-2 gap-6 lg:gap-8 mt-10">
                {MEDIOS_PROPIOS.map((m) => (
                  <a
                    key={m.name}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visitar ${m.name}`}
                    data-motion-link
                    data-motion-lift
                    data-motion-pointer
                    data-motion-card
                    className="min-w-0 overflow-hidden bg-background border border-border rounded-lg shadow-elevated hover:border-gold/50 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4 transition-colors group"
                  >
                    <div className="flex items-center gap-3 border-b border-border bg-secondary px-4 py-3">
                      <div className="flex gap-1.5 shrink-0" aria-hidden="true">
                        {[0, 1, 2].map((dot) => <span key={dot} className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />)}
                      </div>
                      <span className="min-w-0 flex-1 truncate text-center text-xs text-muted-foreground">{m.name}</span>
                      <Globe className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </div>
                    <div data-motion-media className="relative aspect-[3.6/1] overflow-hidden">
                      <img
                        src={m.logo}
                        alt={`Logotipo de ${m.name}`}
                        className={`absolute inset-0 h-full w-full object-contain px-8 py-3 ${m.lightLogo ? "brightness-0 invert" : ""}`}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 border-y border-border px-5 py-2.5 text-[10px] uppercase tracking-widest">
                      <span className="text-foreground">Inicio</span>
                      <span className="text-muted-foreground">{m.tag}</span>
                    </div>
                    <p className="px-5 py-4 text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
                    <div className="flex items-center justify-between gap-2 px-5 pb-4">
                      <h3 className="font-display text-sm sm:text-base break-all">{m.name}</h3>
                      <ArrowRight data-motion-arrow className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-gold transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap gap-4">
                <WhatsAppButton message="Hola, quiero información sobre publicar en la red de medios de Fernando Zea">
                  Cotiza tu presencia editorial
                </WhatsAppButton>
                <Link
                  to="/medios-propios"
                  className="inline-flex items-center gap-2 border border-border text-foreground px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition"
                >
                  Ver la oferta completa <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BREVE SOBRE FERNANDO */}
      <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[1fr_1.35fr] gap-10 lg:gap-16 items-center">
            <div data-motion-scene className="relative aspect-[3/4] max-w-sm mx-auto lg:max-w-none w-full overflow-hidden">
              <img src={fzPortraitAbout.url} alt="Fernando Zea" className="absolute inset-0 w-full h-full object-cover" style={{ maskImage: "radial-gradient(ellipse 60% 62% at 50% 42%, black 45%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 60% 62% at 50% 42%, black 45%, transparent 100%)" }} loading="lazy" />
            </div>
            <div>
              <SectionLabel>Sobre Fernando</SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl leading-tight">
                Estratega de comunicación con red en toda América
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Fernando Zea es estratega de comunicación con 20 años de trayectoria en medios, comunicación corporativa y marketing digital, con experiencia en el sector de venta directa y network marketing.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-foreground/90">
                {CREDENCIALES.map((c) => (
                  <li key={c} className="flex gap-2"><span className="text-foreground">—</span>{c}</li>
                ))}
              </ul>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Su trabajo combina relaciones públicas, acceso a medios, manejo de crisis y tecnología avanzada para construir autoridad y resultados medibles.
              </p>
              <Link to="/agencia" className="inline-flex items-center gap-2 mt-6 text-foreground font-medium hover:gap-3 transition-all">
                Conoce la trayectoria <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ESPECIALIDAD SECTORIAL */}
      <section className="py-20 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Especialidad sectorial</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight max-w-3xl">Experiencia en empresas de venta directa y network marketing</h2>
          <p className="mt-5 text-foreground/80 max-w-3xl leading-relaxed">
            Conocemos cómo se comunica una empresa cuya fuerza está en su red de distribuidores. Acompañamos la comunicación corporativa, el posicionamiento de marca y producto, la comunicación con distribuidores y líderes, y los lanzamientos y eventos. No ofrecemos asesoría legal ni regulatoria.
          </p>
        </div>
      </section>

      {/* SERVICIO: COMUNICACIÓN & PR */}
      <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[1fr_1.35fr] gap-10 lg:gap-16 items-center">
            <div className="relative aspect-[16/9] w-full overflow-hidden" style={{ WebkitMaskImage: "radial-gradient(ellipse 62% 62% at 50% 50%, #000 40%, transparent 100%)", maskImage: "radial-gradient(ellipse 62% 62% at 50% 50%, #000 40%, transparent 100%)" }}>
              <img src={imgComunicacionPR.url} alt="Micrófonos de Sinergia Empresarial, DelDeporte.com, GlamouryEstilo y ZonaDeAutos.com" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <SectionLabel>Comunicación &amp; PR</SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl leading-tight">
                Relaciones Públicas y Posicionamiento en Medios
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Si eres fundador o directivo y tus clientes potenciales no saben que existes, el problema no es el producto: es la ausencia de terceros que hablen de ti. Colocamos tu voz en prensa, radio y TV en México, EUA y Colombia, con ángulos que le importan al editor y a tu comprador.
              </p>
              <Link to="/servicios/comunicacion-pr" className="inline-flex items-center gap-2 mt-6 text-foreground font-medium hover:gap-3 transition-all">
                Ver más <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICIO: MANEJO DE CRISIS */}
      <section className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <SectionLabel>Manejo de Crisis</SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl leading-tight">
                Contención Mediática y Recuperación de Imagen
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Cuando una nota negativa o una conversación en redes se sale de control, el costo lo define la primera respuesta. Definimos vocero, mensajes verificados y monitoreo desde la primera hora, y acompañamos la recuperación de la narrativa con hechos.
              </p>
              <Link to="/servicios/comunicacion-pr" className="inline-flex items-center gap-2 mt-6 text-foreground font-medium hover:gap-3 transition-all">
                Ver más <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div data-motion-scene className="order-1 lg:order-2 relative aspect-[3/4] max-w-sm mx-auto lg:max-w-none w-full rounded-md overflow-hidden border border-border shadow-elevated bg-gradient-to-br from-card to-background">
              <img src={imgManejoCrisis.url} alt="Manejo de crisis y contención mediática" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* SERVICIO: WEB & DIGITAL */}
      <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[1fr_1.35fr] gap-10 lg:gap-16 items-center">
            <div data-motion-scene className="relative aspect-[3/4] max-w-sm mx-auto lg:max-w-none w-full rounded-md overflow-hidden border border-border shadow-elevated bg-gradient-to-br from-card to-background">
              <img src={imgWebDigital.url} alt="Marketing digital y desarrollo web" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            </div>
            <div>
              <SectionLabel>Web &amp; Digital</SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl leading-tight">
                Marketing Digital y Desarrollo Web
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Sitios que sí venden y campañas que generan conversaciones comerciales, no solo clics. Trabajamos con corporativos en expansión y firmas profesionales que necesitan medir cada peso invertido en México, Estados Unidos y Colombia.
              </p>
              <Link to="/servicios/marketing-digital" className="inline-flex items-center gap-2 mt-6 text-foreground font-medium hover:gap-3 transition-all">
                Ver más <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICIO: IA APLICADA */}
      <section className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <SectionLabel>IA Aplicada</SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl leading-tight">
                Inteligencia Artificial para Comunicación y Marketing
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Automatizamos lo repetitivo —respuesta a prospectos, seguimiento, generación de contenido y reportes— para que tu equipo dedique el tiempo a cerrar negocio. Implementaciones acotadas, medibles y sin sustituir el criterio humano.
              </p>
              <Link to="/servicios/marketing-digital" className="inline-flex items-center gap-2 mt-6 text-foreground font-medium hover:gap-3 transition-all">
                Ver más <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div data-motion-scene className="order-1 lg:order-2 relative aspect-[3/4] max-w-sm mx-auto lg:max-w-none w-full rounded-md overflow-hidden border border-border shadow-elevated bg-gradient-to-br from-card to-background">
              <img src={imgIAAplicada.url} alt="Inteligencia artificial aplicada al marketing" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            </div>
          </div>
        </div>
      </section>


      <Testimonials />

      <LeadMagnet />

      {/* CTA */}
      <section className="pb-24 lg:pb-32">
        <div className="container-px mx-auto max-w-7xl">
          <div data-motion-pointer data-motion-card className="bg-card border border-border p-8 lg:p-12 rounded-md flex flex-col lg:flex-row items-start lg:items-center gap-6">
            <div className="flex-1">
              <h3 className="font-display text-2xl lg:text-3xl">¿Tienes un reto de comunicación o marketing?</h3>
              <p className="text-muted-foreground mt-2">Respondemos en máximo 24 horas hábiles.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link data-motion-border data-motion-sweep to="/contacto" className="bg-gradient-gold text-primary-foreground px-7 py-4 rounded-sm font-medium shadow-gold inline-flex items-center gap-2">
                <Mail className="h-4 w-4" /> Contactar ahora
              </Link>
              <WhatsAppButton asunto="mi proyecto" />
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
