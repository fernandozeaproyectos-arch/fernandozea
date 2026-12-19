import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, MessageSquare, BriefcaseBusiness, Mic2, UserRound, MapPin, Video, BookOpen, PencilLine, MessagesSquare } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/fz-hero-portrait-bw.jpg.asset.json";
import { COURSES, METHOD_MOTTO, METHOD_PROMISE, ORGANIZATION_LD, SITE_URL } from "@/lib/academy-catalog";

const DESCRIPTION = `Academia Fernando Zea: cursos de oratoria, hablar en público y comunicación efectiva. ${METHOD_PROMISE} ${METHOD_MOTTO}`;

export const Route = createFileRoute("/academia")({
  head: () => ({
    meta: [
      { title: "Academia Fernando Zea | Pensar. Cuestionar. Comunicar." },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Academia Fernando Zea | Pensar. Cuestionar. Comunicar." },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/academia` },
      { property: "og:image", content: `${SITE_URL}/og-home.png` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/academia` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          ...ORGANIZATION_LD,
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Cursos de oratoria y comunicación",
            itemListElement: COURSES.map((course) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Course", name: course.name, url: `${SITE_URL}${course.path}`, description: course.tagline },
            })),
          },
        }),
      },
    ],
  }),
  component: Academia,
});

const APPROACHES = [
  { icon: Mic2, title: "Certámenes de belleza", description: "Entrevistas con jurados, improvisación, preguntas finales y presencia escénica." },
  { icon: BriefcaseBusiness, title: "Negocios y liderazgo", description: "Para empresarios, ejecutivos y emprendedores: presentaciones, negociación, networking y comunicación profesional." },
  { icon: MessageSquare, title: "Comunicación pública", description: "Para políticos y servidores públicos: discursos, entrevistas, debates, argumentación basada en evidencia y rendición de cuentas." },
  { icon: UserRound, title: "Desarrollo personal", description: "Confianza, expresión de ideas, conversaciones, entrevistas laborales y comunicación cotidiana." },
];

const METHOD = [
  { title: "Pensar.", description: "Desarrollar ideas propias, escuchar y dar estructura a lo que quieres expresar." },
  { title: "Cuestionar.", description: "Explorar distintas perspectivas y construir argumentos con criterio y pensamiento independiente." },
  { title: "Comunicar.", description: "Expresar tus ideas con claridad, seguridad y autenticidad ante diferentes audiencias." },
];

const HYBRID = [
  { icon: MapPin, title: "Formación presencial", description: "Práctica y encuentro personal." },
  { icon: Video, title: "Sesiones en vivo", description: "Espacios de formación a distancia." },
  { icon: BookOpen, title: "Materiales digitales interactivos", description: "Recursos para acompañar el aprendizaje." },
  { icon: PencilLine, title: "Ejercicios prácticos", description: "Entrenamiento y reflexión continua." },
  { icon: MessagesSquare, title: "Seguimiento personalizado", description: "Retroalimentación para tu proceso de formación." },
];

function InformationButton() {
  return (
    <WhatsAppButton message="Hola, quiero solicitar información sobre Academia Fernando Zea y el Método Pensar. Cuestionar. Comunicar.">
      Solicitar información
    </WhatsAppButton>
  );
}

function Academia() {
  return (
    <PageShell>
      <section data-motion-hero className="relative isolate overflow-hidden border-b border-border">
        <img src={portrait.url} alt="Fernando Zea" width={1024} height={1536} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-top opacity-40 lg:object-contain lg:object-right lg:opacity-70" />
        <div className="absolute inset-0 -z-10 bg-background/55 lg:bg-background/35" />
        <div className="container-px mx-auto max-w-7xl py-16 lg:py-24">
          <div data-motion-sequence className="max-w-2xl">
            <SectionLabel>Formación en comunicación</SectionLabel>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight">Academia<br />Fernando Zea</h1>
            <p className="mt-6 font-display text-xl sm:text-2xl text-gold">Pensar. Cuestionar. Comunicar.</p>
            <p className="mt-6 max-w-xl text-base sm:text-lg text-foreground leading-relaxed">{METHOD_PROMISE}</p>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground leading-relaxed">Cursos de oratoria, hablar en público, pensamiento crítico y comunicación efectiva.</p>
            <div data-track-location="academia-portada" className="mt-8 flex flex-wrap items-center gap-4"><InformationButton /><Button asChild variant="outline"><Link to="/academia/campus">Ingresar al campus</Link></Button></div>
            <Button asChild variant="ghost" className="mt-8 h-auto px-0 text-muted-foreground hover:bg-transparent hover:text-foreground">
              <a href="#cursos">Ver cursos<ArrowDown className="h-4 w-4" /></a>
            </Button>
          </div>
        </div>
      </section>

      <section id="cursos" className="surface-navy py-16 lg:py-24 border-b border-border scroll-mt-28">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Cursos</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">Elige tu curso</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {COURSES.map((course) => (
              <article key={course.slug} className="flex flex-col rounded-md border border-border bg-background p-6 lg:p-8">
                <p className="text-xs uppercase tracking-[0.2em] text-gold">{course.duration}{course.modalities ? ` · ${course.modalities.map((m) => m.name).join(" o ")}` : ""}</p>
                <h3 className="mt-3 font-display text-2xl lg:text-3xl leading-tight">{course.shortName}</h3>
                <p className="mt-4 flex-1 text-muted-foreground leading-relaxed">{course.tagline}</p>
                <Button asChild className="mt-8 self-start"><Link to={course.path}>Conocer el curso</Link></Button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="metodo" className="py-16 lg:py-24 scroll-mt-28">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>El método</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl max-w-3xl leading-tight">La comunicación empieza con una idea propia.</h2>
          <p className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">La oratoria no consiste únicamente en hablar bien. Consiste en aprender a pensar, escuchar, argumentar y conectar con otras personas. El Método Fernando Zea se fundamenta en la práctica continua, el pensamiento independiente y el desarrollo de una comunicación auténtica.</p>
          <div className="mt-12 grid md:grid-cols-3 gap-8 lg:gap-12">
            {METHOD.map((item) => <div key={item.title} className="border-t border-border pt-6"><h3 className="font-display text-2xl">{item.title}</h3><p className="mt-4 text-muted-foreground leading-relaxed">{item.description}</p></div>)}
          </div>
        </div>
      </section>

      <section className="surface-navy py-16 lg:py-24 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Enfoques de formación</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">Un método. Diferentes audiencias.</h2>
          <p className="mt-5 max-w-2xl text-muted-foreground leading-relaxed">Una base compartida para desarrollar tu comunicación, con un enfoque acorde a tus objetivos y al contexto en el que te expresas.</p>
          <div className="mt-10 grid sm:grid-cols-2 gap-5">
            {APPROACHES.map((item) => <article key={item.title} className="bg-background border border-border rounded-md p-6 lg:p-8"><item.icon aria-hidden="true" className="h-6 w-6 text-muted-foreground mb-6" /><h3 className="font-display text-xl lg:text-2xl leading-tight">{item.title}</h3><p className="mt-4 text-muted-foreground leading-relaxed">{item.description}</p></article>)}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Modelo híbrido</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">La práctica no termina en una clase.</h2>
          <p className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">La academia combina formación presencial, sesiones en vivo, materiales digitales interactivos, ejercicios prácticos y seguimiento personalizado. Un modelo que conecta el aprendizaje con la práctica continua y con situaciones reales de comunicación.</p>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {HYBRID.map((item) => <div key={item.title} className="border-t border-border pt-5"><item.icon aria-hidden="true" className="h-5 w-5 text-muted-foreground mb-4" /><h3 className="font-display text-lg">{item.title}</h3><p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.description}</p></div>)}
          </div>
        </div>
      </section>

      <section className="surface-navy py-16 lg:py-20 border-t border-border" data-track-location="academia-contacto">
        <div className="container-px mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl"><h2 className="font-display text-3xl lg:text-4xl leading-tight">Dale voz a tus ideas.</h2><p className="mt-4 text-muted-foreground leading-relaxed">Conoce el Método Fernando Zea y los enfoques de formación de la academia.</p></div>
          <div className="shrink-0"><InformationButton /><p className="mt-3 text-xs text-muted-foreground">Contacto directo por WhatsApp</p></div>
        </div>
      </section>
    </PageShell>
  );
}