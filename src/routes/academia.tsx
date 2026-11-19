import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, MessageSquare, BriefcaseBusiness, Mic2, UserRound, MapPin, Video, BookOpen, PencilLine, MessagesSquare } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/fz-hero-portrait-bw.jpg.asset.json";

const COURSE_NAME = "Curso de comunicación, oratoria y hablar en público";
const TITLE = `${COURSE_NAME} | Academia Fernando Zea`;
const DESCRIPTION = "Curso de comunicación y oratoria de Fernando Zea. Aprende a hablar en público, estructurar discursos, improvisar y comunicar con claridad y seguridad.";

const ACADEMY_URL = "https://fernandozea.com/academia";
const SHARE_IMAGE = "https://fernandozea.com/og-academia.jpg";

export const Route = createFileRoute("/academia")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: ACADEMY_URL },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1600" },
      { property: "og:image:height", content: "854" },
      { property: "og:image:alt", content: "Academia Fernando Zea" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: SHARE_IMAGE },
    ],
    links: [{ rel: "canonical", href: ACADEMY_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Course",
          "@id": `${ACADEMY_URL}#curso`,
          name: COURSE_NAME,
          description: DESCRIPTION,
          url: ACADEMY_URL,
          image: SHARE_IMAGE,
          inLanguage: "es",
          provider: {
            "@type": "Organization",
            name: "Academia Fernando Zea",
            url: ACADEMY_URL,
          },
          teaches: SKILLS.map(({ title }) => title),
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

const SKILLS = [
  { title: "Estructura del discurso", description: "Organiza tus ideas en una apertura, un argumento y un cierre que tu audiencia pueda recordar." },
  { title: "Voz, pausas y lenguaje corporal", description: "Trabaja la respiración, la dicción, el ritmo y la presencia para hablar en público con más seguridad." },
  { title: "Improvisación y escucha activa", description: "Responde preguntas inesperadas con claridad y adapta tu mensaje a lo que necesita tu audiencia." },
  { title: "Comunicación efectiva en situaciones reales", description: "Aplica lo aprendido en presentaciones, entrevistas, conversaciones profesionales y participaciones públicas." },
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
    <WhatsAppButton message="Hola, quiero información sobre el curso de comunicación, oratoria y hablar en público de Academia Fernando Zea.">
      Solicitar información
    </WhatsAppButton>
  );
}

function Academia() {
  return (
    <PageShell>
      <section data-academy-mobile data-motion-hero data-motion-pointer className="relative isolate overflow-hidden border-b border-border">
        <img src={portrait.url} alt="Fernando Zea" width={1024} height={1536} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-top opacity-40 lg:object-contain lg:object-right lg:opacity-70" />
        <div className="absolute inset-0 -z-10 bg-background/55 lg:bg-background/35" />
        <div data-motion-atmosphere aria-hidden="true" />
        <div className="container-px relative z-10 mx-auto max-w-7xl py-16 lg:py-24">
          <div data-motion-sequence className="max-w-2xl">
            <SectionLabel>Academia Fernando Zea</SectionLabel>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight">{COURSE_NAME}</h1>
            <p className="mt-6 font-display text-xl sm:text-2xl text-gold"><span data-motion-emphasis data-motion-gold-type>Pensar. Cuestionar. Comunicar.</span></p>
            <p className="mt-6 max-w-xl text-base sm:text-lg text-foreground leading-relaxed">Aprende a hablar en público con el Método Fernando Zea. Practica cómo organizar tus ideas, usar la voz y el lenguaje corporal, responder preguntas improvisadas y comunicarte con seguridad ante distintas audiencias.</p>
            <div data-track-location="academia-portada" className="mt-8 flex flex-wrap items-center gap-4"><InformationButton /><Button asChild variant="outline"><Link data-motion-border to="/academia/campus">Ingresar al campus</Link></Button><Button asChild variant="ghost"><Link to="/academia/registro">Solicitar acceso</Link></Button></div>
            <Button asChild variant="ghost" className="mt-8 h-auto px-0 text-muted-foreground hover:bg-transparent hover:text-foreground">
              <a href="#programa">Qué aprenderás en el curso<ArrowDown className="h-4 w-4" /></a>
            </Button>
          </div>
        </div>
      </section>

      <section id="programa" aria-labelledby="programa-titulo" className="py-16 lg:py-24 scroll-mt-28">
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="programa-titulo" className="font-display text-3xl lg:text-4xl leading-tight">Qué aprenderás en el curso de oratoria</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {SKILLS.map((skill) => (
              <div key={skill.title} className="border-t border-border pt-5">
                <h3 className="font-display text-xl">{skill.title}</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{skill.description}</p>
              </div>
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
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">¿Para quién es el curso de comunicación y oratoria?</h2>
          <p className="mt-5 max-w-2xl text-muted-foreground leading-relaxed">Una base compartida para desarrollar tu comunicación, con un enfoque acorde a tus objetivos y al contexto en el que te expresas.</p>
          <div className="mt-10 grid sm:grid-cols-2 gap-5">
            {APPROACHES.map((item) => <article key={item.title} className="bg-background border border-border rounded-md p-6 lg:p-8"><item.icon aria-hidden="true" className="h-6 w-6 text-muted-foreground mb-6" /><h3 className="font-display text-xl lg:text-2xl leading-tight">{item.title}</h3><p className="mt-4 text-muted-foreground leading-relaxed">{item.description}</p></article>)}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Modelo híbrido</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">Cómo se practica el curso para hablar en público</h2>
          <p className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">La academia combina formación presencial, sesiones en vivo, materiales digitales interactivos, ejercicios prácticos y seguimiento personalizado. Un modelo que conecta el aprendizaje con la práctica continua y con situaciones reales de comunicación.</p>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {HYBRID.map((item) => <div key={item.title} className="border-t border-border pt-5"><item.icon aria-hidden="true" className="h-5 w-5 text-muted-foreground mb-4" /><h3 className="font-display text-lg">{item.title}</h3><p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.description}</p></div>)}
          </div>
        </div>
      </section>

      <section data-academy-mobile className="surface-navy py-16 lg:py-20 border-t border-border" data-track-location="academia-contacto">
        <div className="container-px mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl"><h2 className="font-display text-3xl lg:text-4xl leading-tight">Dale voz a tus ideas.</h2><p className="mt-4 text-muted-foreground leading-relaxed">Conoce el Método Fernando Zea y los enfoques de formación de la academia.</p></div>
          <div className="shrink-0"><InformationButton /><p className="mt-3 text-xs text-muted-foreground">Contacto directo por WhatsApp</p></div>
        </div>
      </section>
    </PageShell>
  );
}