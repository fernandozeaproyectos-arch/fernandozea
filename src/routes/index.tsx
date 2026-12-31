import { OWNED_MEDIA } from "@/lib/owned-media";
import { agencyId, personId, publicSeo, siteUrl, structuredData } from "@/lib/public-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, ArrowRight, Globe, Radio, ShieldAlert, Code2, Brain, Newspaper } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { whatsappUrl } from "@/lib/contact";
import fzPortraitHero from "@/assets/fz-hero-portrait-bw.jpg.asset.json";
import fzPortraitAbout from "@/assets/fz-portrait-about.png.asset.json";
import imgComunicacionPR from "@/assets/pr-microfonos-medios.jpeg.asset.json";
import imgManejoCrisis from "@/assets/manejo-crisis-v2.jpeg.asset.json";
import imgWebDigital from "@/assets/web-digital.jpg.asset.json";
import imgIAAplicada from "@/assets/ia-aplicada-v2.jpeg.asset.json";
import { TRAJECTORY } from "@/lib/site-metrics";

const HERO_DESTINATIONS = [
  {
    to: "/agencia",
    index: "01",
    kicker: "Agencia",
    title: "Comunicación corporativa",
    text: "Estrategia, relaciones públicas y medios",
    cta: "Conocer la agencia",
    image: imgComunicacionPR.url,
    imageClass: "object-[50%_70%]",
    track: "inicio-portada-agencia",
  },
  {
    to: "/academia",
    index: "02",
    kicker: "Academia de Oratoria",
    title: "Aprende a hablar en público",
    text: "Cursos en línea por Zoom, desde cualquier país",
    cta: "Ver cursos",
    image: "/inicio-academia-campus.webp",
    imageClass: "object-[20%_35%] brightness-125",
    track: "inicio-portada-academia",
  },
] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    ...publicSeo(
      "/",
      "Fernando Zea | Comunicación y Relaciones Estratégicas",
      "Comunicación corporativa, relaciones públicas y vinculación empresarial. Fundador de cuatro medios digitales en México, Estados Unidos y Latinoamérica.",
    ),
    scripts: [
      structuredData({
        "@graph": [
          {
            "@type": "WebSite",
            "@id": siteUrl + "/#website",
            url: siteUrl + "/",
            name: "Fernando Zea",
            inLanguage: "es",
            publisher: { "@id": personId },
          },
          {
            "@type": "Person",
            "@id": personId,
            name: "Fernando Zea",
            url: siteUrl + "/",
            jobTitle: "Estratega en comunicación corporativa y relaciones empresariales",
          },
          {
            "@type": "Organization",
            "@id": agencyId,
            name: "Agencia Fernando Zea",
            url: siteUrl + "/agencia",
          },
        ],
      }),
    ],
  }),
  component: Home,
});

const HIGHLIGHTS = [
  {
    icon: Radio,
    t: "Comunicación corporativa",
    d: "Define los mensajes y la estrategia de comunicación de tu organización.",
    to: "/servicios/comunicacion-pr",
  },
  {
    icon: Newspaper,
    t: "Relaciones públicas, estratégicas y vinculación empresarial",
    d: "Prepara voceros, fortalece tu relación con los medios y construye alianzas con empresas e instituciones.",
    to: "/servicios/comunicacion-pr",
  },
  {
    icon: Radio,
    t: "Prensa y posicionamiento institucional",
    d: "Construye una presencia coherente en prensa, radio, televisión y medios digitales.",
    to: "/medios",
  },
] as const;

const SOLUTIONS = [
  {
    icon: ShieldAlert,
    title: "Comunicación de crisis",
    image: imgManejoCrisis.url,
    description: "Vocería, mensajes verificados, monitoreo y recuperación de reputación.",
    to: "/servicios/comunicacion-pr",
  },
  {
    icon: Radio,
    title: "Posicionamiento de marcas",
    image: imgComunicacionPR.url,
    description:
      "Narrativa de marca y preparación para relacionarse con prensa, radio y televisión.",
    to: "/medios",
  },
  {
    icon: Code2,
    title: "Marketing digital y desarrollo web",
    image: imgWebDigital.url,
    description:
      "Sitios web, posicionamiento y campañas digitales para objetivos comerciales concretos.",
    to: "/servicios/marketing-digital",
  },
  {
    icon: Brain,
    title: "IA aplicada a la comunicación",
    image: imgIAAplicada.url,
    description: "Automatización de seguimiento, contenidos y reportes con supervisión humana.",
    to: "/servicios/marketing-digital",
  },
] as const;

const EVIDENCE = [
  {
    label: "Entrevistas y colaboraciones",
    title: "Prensa, radio y televisión",
    text: "Entrevistas, participaciones en MVS Negocios y referencias en prensa con enlaces a las fuentes.",
    to: "/prensa",
  },
  {
    label: "Proyectos profesionales",
    title: "Comunicación y desarrollo de negocios",
    text: "Experiencia en dirección de comunicación corporativa y vinculación empresarial.",
    to: "/medios",
  },
  {
    label: "Análisis profesional",
    title: "Insights de comunicación",
    text: "Artículos sobre vocería, reputación y relaciones con medios.",
    to: "/insights",
  },
] as const;

function Home() {
  return (
    <PageShell>
      <section
        aria-label="Inicio"
        data-motion-hero
        data-motion-pointer
        className="relative bg-gradient-hero grain overflow-hidden -mt-24 pt-24"
      >
        <div className="absolute inset-0 pointer-events-none z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,oklch(0.08_0_0)_90%)]" />
        </div>

        <div className="lg:hidden absolute inset-0 z-0">
          <img
            data-motion-photo
            src={fzPortraitHero.url}
            alt="Fernando Zea"
            className="w-full h-full object-cover object-[60%_15%]"
            loading="eager"
          />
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
                Comunicación Corporativa y{" "}
                <span data-motion-emphasis className="text-gold">
                  Relaciones Estratégicas
                </span>
              </h1>
              <p className="mt-6 text-base lg:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Comunicación estratégica, relaciones de valor y medios propios.
              </p>
              {/* Dos destinos principales: la Agencia y la Academia. */}
              <div className="mt-9 grid max-w-xl gap-3 sm:grid-cols-2 sm:gap-4">
                {HERO_DESTINATIONS.map((d) => (
                  <Link
                    key={d.to}
                    to={d.to}
                    data-track-location={d.track}
                    className="group flex overflow-hidden rounded-[3px] bg-black/50 ring-1 ring-white/10 backdrop-blur-sm transition-[box-shadow] duration-500 hover:ring-gold/70 sm:block"
                  >
                    <span className="relative block w-28 shrink-0 overflow-hidden sm:aspect-[16/9] sm:w-full">
                      <img
                        src={d.image}
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        className={`absolute inset-0 h-full w-full object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.06] ${d.imageClass}`}
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent sm:from-black/40" />
                    </span>
                    <span className="block min-w-0 flex-1 border-l border-white/10 p-4 sm:border-l-0 sm:border-t sm:p-5">
                      <span className="flex items-baseline gap-3 text-xs text-white/55">
                        <span className="font-display text-gold">{d.index}</span>
                        <span className="h-px flex-1 bg-white/15" />
                        <span>{d.kicker}</span>
                      </span>
                      <span className="mt-2.5 block font-display text-lg leading-tight text-white sm:text-xl">
                        {d.title}
                      </span>
                      <span className="mt-1 block text-sm leading-snug text-white/60">
                        {d.text}
                      </span>
                      <span className="mt-3 flex items-center gap-2 text-sm text-gold sm:mt-4">
                        <span className="relative">
                          {d.cta}
                          <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" />
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 transition-transform duration-500 group-hover:translate-x-1"
                        />
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
              {/* Contacto directo, en segundo plano. */}
              <div className="mt-5 flex max-w-xl flex-wrap items-center gap-x-7 gap-y-1 text-sm">
                <Link
                  to="/contacto"
                  className="inline-flex min-h-11 items-center gap-2 text-white/80 underline decoration-white/25 underline-offset-[6px] transition hover:text-gold hover:decoration-gold"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" /> Habla con nosotros
                </Link>
                <a
                  href={whatsappUrl("mi proyecto")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-white/80 underline decoration-white/25 underline-offset-[6px] transition hover:text-gold hover:decoration-gold"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Escríbenos por WhatsApp</span>
                </a>
              </div>
              <div className="mt-10 grid grid-cols-3 gap-3 max-w-xl">
                {[
                  [TRAJECTORY.years, "Años de trayectoria", ""],
                  [TRAJECTORY.liveBroadcasts, "Emisiones de radio en vivo", "+"],
                  [TRAJECTORY.ownedMedia, "Medios de comunicación propios", ""],
                ].map(([n, l, prefix]) => (
                  <div
                    data-motion-pointer
                    data-motion-card
                    key={l}
                    className="min-w-0 bg-card/60 border border-border rounded-md px-3 py-4 backdrop-blur"
                    aria-label={`${prefix}${n} ${l}`}
                  >
                    <div
                      data-motion-count={n}
                      data-motion-prefix={prefix}
                      aria-hidden="true"
                      className="font-display text-3xl text-foreground tabular-nums"
                    >
                      {prefix}
                      {n}
                    </div>
                    <p
                      aria-hidden="true"
                      className="text-xs text-muted-foreground mt-2 leading-relaxed"
                    >
                      {l}
                    </p>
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
                  style={{
                    maskImage:
                      "radial-gradient(ellipse 62% 60% at 55% 42%, black 45%, transparent 100%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 62% 60% at 55% 42%, black 45%, transparent 100%)",
                  }}
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Servicios principales" className="surface-navy py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Qué hacemos</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-3xl leading-tight">
            Comunicación corporativa y relaciones públicas, con servicios que la complementan
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Acompañamos a empresas y líderes en México, Estados Unidos y Latinoamérica, desde el
            mensaje corporativo hasta la relación con medios y aliados.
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

      <section className="py-16 lg:py-24 bg-secondary/40" aria-labelledby="oferta-destacada">
        <div className="container-px mx-auto max-w-7xl">
          <div className="relative">
            <div className="relative">
              <SectionLabel>Oferta destacada</SectionLabel>
              <h2
                id="oferta-destacada"
                className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight"
              >
                Ecosistema de Medios Propios
              </h2>
              <p className="mt-5 text-muted-foreground max-w-4xl leading-relaxed text-base lg:text-lg">
                Cuatro medios digitales. Cuatro especialidades editoriales. Un ecosistema de
                comunicación.
              </p>
              <p className="mt-5 text-muted-foreground max-w-4xl leading-relaxed text-base lg:text-lg">
                Fernando Zea fundó y dirige las cuatro plataformas. Cada medio desarrolla su propia
                cobertura informativa. Las marcas pueden consultar opciones de publicidad y
                colaboración comercial que se identifican como contenido contratado.
              </p>
              <div className="grid sm:grid-cols-2 gap-6 lg:gap-8 mt-10">
                {OWNED_MEDIA.map((m) => (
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
                        {[0, 1, 2].map((dot) => (
                          <span
                            key={dot}
                            className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50"
                          />
                        ))}
                      </div>
                      <span className="min-w-0 flex-1 truncate text-center text-xs text-muted-foreground">
                        {m.domain}
                      </span>
                      <Globe className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </div>
                    <div
                      data-motion-media
                      className="relative aspect-[3.6/1] overflow-hidden bg-background"
                    >
                      <img
                        src={m.logo}
                        alt={`Logotipo de ${m.name}`}
                        className="absolute inset-0 h-full w-full object-contain px-8 py-3"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 border-y border-border px-5 py-2.5 text-[10px] uppercase tracking-widest">
                      <span className="text-foreground">Inicio</span>
                      <span className="text-muted-foreground">{m.tag}</span>
                    </div>
                    <p className="px-5 py-4 text-sm text-muted-foreground leading-relaxed">
                      {m.desc}
                    </p>
                    <div className="flex items-center justify-between gap-2 px-5 pb-4">
                      <h3 className="font-display text-sm sm:text-base break-all">{m.name}</h3>
                      <ArrowRight
                        data-motion-arrow
                        className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-gold transition-colors"
                      />
                    </div>
                  </a>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap gap-4">
                <WhatsAppButton message="Hola, quiero información sobre publicidad en los medios de Fernando Zea">
                  Consultar opciones comerciales
                </WhatsAppButton>
                <Link
                  to="/medios-propios"
                  className="inline-flex items-center gap-2 border border-border text-foreground px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition"
                >
                  Conocer los cuatro medios <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Trayectoria profesional"
        className="py-24 lg:py-32 bg-card/30 border-y border-border"
      >
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[1fr_1.35fr] gap-10 lg:gap-16 items-center">
            <div
              data-motion-scene
              className="relative aspect-[3/4] max-w-sm mx-auto lg:max-w-none w-full overflow-hidden"
            >
              <img
                src={fzPortraitAbout.url}
                alt="Fernando Zea"
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  maskImage:
                    "radial-gradient(ellipse 60% 62% at 50% 42%, black 45%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 60% 62% at 50% 42%, black 45%, transparent 100%)",
                }}
                loading="lazy"
              />
            </div>
            <div>
              <SectionLabel>Sobre Fernando</SectionLabel>
              <h2 className="font-display text-3xl lg:text-4xl leading-tight">
                Estrategia, comunicación y conexiones que generan valor
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Fernando Zea es empresario, estratega de comunicación y especialista en relaciones
                públicas, posicionamiento de marcas y desarrollo de negocios. Su trayectoria combina
                experiencia directiva, visión comercial y una sólida red de relaciones empresariales
                en México, Estados Unidos y Latinoamérica.
              </p>
              <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground/90">
                <li>
                  <strong>
                    Fundador y director de cuatro medios digitales y aliado estratégico de diversos
                    medios de comunicación.
                  </strong>
                </li>
                <li>
                  <strong>Especialista en comunicación estratégica y relaciones públicas</strong>,
                  con experiencia en posicionamiento corporativo, vinculación empresarial y
                  desarrollo de alianzas.
                </li>
                <li>
                  <strong>
                    Corresponsal en Jalisco de MVS Negocios y aliado comercial de Grupo Mundo
                    Ejecutivo
                  </strong>
                  .
                </li>
                <li>
                  <strong>Más de 500 emisiones de radio en vivo</strong>, principalmente en Grupo
                  Fórmula, con experiencia en conducción, entrevistas y comunicación empresarial.
                </li>
                <li>
                  <strong>Fundador de Academia de Oratoria Fernando Zea</strong>, donde desarrolla
                  su propio método de formación en oratoria, comunicación y expresión en público.
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Ingeniero industrial de formación, integra su experiencia empresarial, trayectoria
                en medios y red de relaciones estratégicas para impulsar la visibilidad, reputación
                y crecimiento de empresas, marcas y profesionales.
              </p>
              <Link
                to="/prensa"
                className="inline-flex min-h-11 items-center gap-2 text-gold font-medium"
              >
                Ver entrevistas y trayectoria en medios{" "}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                to="/agencia"
                className="inline-flex items-center gap-2 mt-6 text-foreground font-medium hover:gap-3 transition-all"
              >
                Conoce la trayectoria <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24" aria-labelledby="inicio-soluciones">
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="inicio-soluciones" className="font-display text-3xl lg:text-4xl leading-tight">
            Especialidades y soluciones
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {SOLUTIONS.map(({ icon: Icon, title, image, description, to }) => (
              <Link
                key={title}
                to={to}
                data-motion-link
                data-motion-pointer
                data-motion-card
                className="group min-w-0 overflow-hidden rounded-md border border-border bg-card hover:border-gold/50"
              >
                <div data-motion-media className="aspect-[3/1] overflow-hidden">
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 font-display text-xl">
                    <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" />
                    {title}
                  </h3>
                  <p className="mt-3 text-muted-foreground">{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-16 lg:py-24 bg-card/30 border-y border-border"
        aria-labelledby="inicio-evidencia"
      >
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="inicio-evidencia" className="font-display text-3xl lg:text-4xl leading-tight">
            Entrevistas, proyectos y colaboraciones
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {EVIDENCE.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                data-motion-link
                data-motion-pointer
                data-motion-card
                className="min-w-0 rounded-md border border-border bg-card p-6 hover:border-gold/50"
              >
                <p className="text-xs uppercase tracking-widest text-gold">{item.label}</p>
                <h3 className="mt-3 font-display text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                <ArrowRight data-motion-arrow aria-hidden="true" className="mt-5 size-4" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        className="surface-navy py-16 lg:py-24 border-y border-border"
        aria-labelledby="inicio-academia"
      >
        <div className="container-px mx-auto max-w-7xl">
          <div
            data-motion-pointer
            data-motion-card
            className="grid items-center gap-8 rounded-md border border-border bg-card p-6 sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-12"
          >
            <div className="min-w-0">
              <h2 id="inicio-academia" className="font-display text-3xl lg:text-4xl leading-tight">
                Academia de Oratoria Fernando Zea
              </h2>
              <h3 className="mt-3 font-display text-xl leading-tight sm:text-2xl">
                Curso de comunicación, oratoria y hablar en público
              </h3>
              <p className="mt-2 font-display text-lg text-gold">Pensar. Cuestionar. Comunicar.</p>
              <p className="mt-5 max-w-3xl text-muted-foreground leading-relaxed">
                Desarrolla tus habilidades de oratoria y comunicación con el Método Fernando Zea.
                Entrena el pensamiento crítico y la argumentación con materiales didácticos y
                herramientas para seguir practicando en casa.
              </p>
              <dl className="mt-6 grid max-w-2xl gap-4 sm:grid-cols-2">
                <div className="border-t border-border pt-3">
                  <dt className="font-medium">Personalizada</dt>
                  <dd className="text-sm text-muted-foreground">
                    Sesiones individuales, en el horario que acuerdes.
                  </dd>
                </div>
                <div className="border-t border-border pt-3">
                  <dt className="font-medium">En pareja o en grupo</dt>
                  <dd className="text-sm text-muted-foreground">
                    Si vienen juntas de 2 a 6 personas, hasta 50 % menos por persona.
                  </dd>
                </div>
              </dl>
              <Link
                to="/academia"
                data-motion-link
                data-motion-sweep
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-sm bg-gradient-gold px-5 py-3 font-medium text-primary-foreground"
              >
                Conocer la Academia de Oratoria{" "}
                <ArrowRight data-motion-arrow aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <figure className="min-w-0 w-full max-w-xl justify-self-center">
              <div className="mx-[4%] rounded-t-[0.9rem] border border-slate-500/60 bg-slate-950 p-[2.5%] pb-[3%] shadow-elevated">
                <img
                  src="/academia-vista-curso.webp"
                  alt="Diapositiva de ejemplo del curso con una pregunta de comunicación y un campo para responder."
                  width={1270}
                  height={838}
                  loading="lazy"
                  decoding="async"
                  className="block w-full rounded-sm"
                />
              </div>
              <div
                aria-hidden="true"
                className="relative h-3 rounded-b-[50%] rounded-t-sm border-t border-slate-400/70 bg-gradient-to-b from-slate-400 via-slate-600 to-slate-900 shadow-lg sm:h-4"
              >
                <span className="absolute left-1/2 top-0 h-1.5 w-1/5 -translate-x-1/2 rounded-b-lg bg-slate-800" />
              </div>
              <figcaption className="mt-3 text-center text-xs text-muted-foreground">
                Vista de ejemplo del campus
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section aria-label="Contacto corporativo" className="pt-16 pb-8 lg:pt-24 lg:pb-12">
        <div className="container-px mx-auto max-w-7xl">
          <div
            data-motion-pointer
            data-motion-card
            className="bg-card border border-border p-8 lg:p-12 rounded-md flex flex-col lg:flex-row items-start lg:items-center gap-6"
          >
            <div className="flex-1">
              <h2 className="font-display text-2xl lg:text-3xl">
                ¿Tienes un reto de comunicación o marketing?
              </h2>
              <p className="text-muted-foreground mt-2">Respondemos en máximo 24 horas hábiles.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                data-motion-border
                data-motion-sweep
                to="/contacto"
                className="bg-gradient-gold text-primary-foreground px-7 py-4 rounded-sm font-medium shadow-gold inline-flex items-center gap-2"
              >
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
