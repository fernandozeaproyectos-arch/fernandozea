import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  MessageSquare,
  BriefcaseBusiness,
  Mic2,
  UserRound,
  MapPin,
  Video,
  ChevronDown,
} from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/fz-hero-portrait-bw.jpg.asset.json";

const COURSE_NAME = "Curso de comunicación, oratoria y hablar en público";
const TITLE = `${COURSE_NAME} | Academia Fernando Zea`;
const DESCRIPTION =
  "Curso de comunicación y oratoria de Fernando Zea. Aprende a hablar en público, estructurar discursos, improvisar y comunicar con claridad y seguridad.";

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
  {
    icon: Mic2,
    title: "Certámenes de belleza",
    description: "Entrevistas con jurados, improvisación, preguntas finales y presencia escénica.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Negocios y liderazgo",
    description:
      "Para empresarios, ejecutivos y emprendedores: presentaciones, negociación, networking y comunicación profesional.",
  },
  {
    icon: MessageSquare,
    title: "Comunicación pública",
    description:
      "Para políticos y servidores públicos: discursos, entrevistas, debates, argumentación basada en evidencia y rendición de cuentas.",
  },
  {
    icon: UserRound,
    title: "Desarrollo personal",
    description:
      "Confianza, expresión de ideas, conversaciones, entrevistas laborales y comunicación cotidiana.",
  },
];

const SKILLS = [
  {
    title: "Estructura del discurso",
    description:
      "Organiza tus ideas en una apertura, un argumento y un cierre que tu audiencia pueda recordar.",
  },
  {
    title: "Voz, pausas y lenguaje corporal",
    description:
      "Trabaja la respiración, la dicción, el ritmo y la presencia para hablar en público con más seguridad.",
  },
  {
    title: "Improvisación y escucha activa",
    description:
      "Responde preguntas inesperadas con claridad y adapta tu mensaje a lo que necesita tu audiencia.",
  },
  {
    title: "Comunicación efectiva en situaciones reales",
    description:
      "Aplica lo aprendido en presentaciones, entrevistas, conversaciones profesionales y participaciones públicas.",
  },
];

const METHOD = [
  {
    title: "Pensar.",
    description: "Desarrollar ideas propias, escuchar y dar estructura a lo que quieres expresar.",
  },
  {
    title: "Cuestionar.",
    description:
      "Explorar distintas perspectivas y construir argumentos con criterio y pensamiento independiente.",
  },
  {
    title: "Comunicar.",
    description:
      "Expresar tus ideas con claridad, seguridad y autenticidad ante diferentes audiencias.",
  },
];

const MODALITIES = [
  {
    title: "Online en vivo — Zoom",
    icon: Video,
    minutes: 60,
    hours: 12,
    mxn: "$7,500",
    usd: "US$450",
  },
  { title: "Presencial", icon: MapPin, minutes: 75, hours: 15, mxn: "$9,900", usd: "US$600" },
];

function ProgramInvestment() {
  return (
    <section
      id="inversion"
      aria-labelledby="inversion-titulo"
      className="scroll-mt-28 py-16 lg:py-24"
    >
      <div className="container-px mx-auto max-w-7xl">
        <SectionLabel>Método Fernando Zea</SectionLabel>
        <h2 id="inversion-titulo" className="font-display text-3xl leading-tight lg:text-4xl">
          Modalidades e inversión
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Entrenamiento individual 1 a 1, adaptado a tus objetivos. La inscripción cubre el programa
          completo.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {MODALITIES.map((mode) => (
            <article
              key={mode.title}
              className="flex flex-col items-start rounded-md border border-border bg-card p-6 lg:p-8"
            >
              <mode.icon aria-hidden="true" className="mb-4 size-6 text-gold" />
              <h3 className="font-display text-2xl">{mode.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                12 sesiones de {mode.minutes} minutos · {mode.hours} horas de formación
              </p>
              <p className="mt-6 font-display text-3xl text-gold">
                {mode.mxn} <span className="text-lg">MXN</span>
              </p>
              <p className="mb-6 mt-1 text-sm text-muted-foreground">
                {mode.usd} para pago internacional
              </p>
              <div className="mt-auto" data-track-location="academia-modalidades">
                <WhatsAppButton
                  message={`Hola, me interesa inscribirme al programa completo de oratoria Método Fernando Zea en modalidad ${mode.title}. ¿Me comparten los detalles por favor?`}
                >
                  Consultar por WhatsApp
                </WhatsAppButton>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-md border border-border p-6 lg:p-8">
          <h3 className="font-display text-xl">Invierte en tu desarrollo, a tu ritmo.</h3>
          <p className="mt-3 text-muted-foreground">
            Puedes realizar tu pago completo o dividirlo en tres parcialidades iguales sin recargo,
            calculadas según la moneda y modalidad elegidas.
          </p>
          <ol className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <li>
              <strong>Primera parcialidad</strong>
              <br />
              Antes de la clase 1
            </li>
            <li>
              <strong>Segunda parcialidad</strong>
              <br />
              Antes de la clase 4
            </li>
            <li>
              <strong>Tercera parcialidad</strong>
              <br />
              Antes de la clase 8
            </li>
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            Cada pago deberá quedar cubierto antes de iniciar la sesión correspondiente.
          </p>
        </div>
        <details className="group mt-4 rounded-md border border-border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 font-medium [&::-webkit-details-marker]:hidden">
            Facturación y medios de pago
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="grid gap-5 border-t border-border p-5 sm:grid-cols-2">
            <div>
              <h4 className="font-medium">Pagos en México</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Transferencia bancaria en pesos mexicanos. Los precios publicados no incluyen el IVA
                que legalmente corresponda. Se emiten comprobantes fiscales conforme a la normativa
                aplicable.
              </p>
            </div>
            <div>
              <h4 className="font-medium">Pagos internacionales</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Se aceptan dólares estadounidenses mediante PayPal o ARQ. Los precios en dólares son
                tarifas independientes de los precios en pesos mexicanos. Las posibles comisiones de
                procesamiento se informarán antes de confirmar la inscripción.
              </p>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}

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
      <section
        data-academy-mobile
        data-motion-hero
        data-motion-pointer
        className="relative isolate overflow-hidden border-b border-border"
      >
        <img
          src={portrait.url}
          alt="Fernando Zea"
          width={1024}
          height={1536}
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-top opacity-40 lg:object-contain lg:object-right lg:opacity-70"
        />
        <div className="absolute inset-0 -z-10 bg-background/55 lg:bg-background/35" />
        <div data-motion-atmosphere aria-hidden="true" />
        <div className="container-px relative z-10 mx-auto max-w-7xl py-16 lg:py-24">
          <div data-motion-sequence className="max-w-2xl">
            <SectionLabel>Academia Fernando Zea</SectionLabel>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight">
              {COURSE_NAME}
            </h1>
            <p className="mt-6 font-display text-xl sm:text-2xl text-gold">
              <span data-motion-emphasis data-motion-gold-type>
                Tu voz tiene el poder de abrir oportunidades. Aprende a utilizarla.
              </span>
            </p>
            <p className="mt-6 max-w-xl text-base sm:text-lg text-foreground leading-relaxed">
              Desarrolla una comunicación auténtica, segura y convincente a través de un
              entrenamiento personalizado que transforma tu manera de expresarte.
            </p>
            <div
              data-track-location="academia-portada"
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Button asChild>
                <a href="#inversion">Ver modalidades e inversión</a>
              </Button>
              <Button asChild variant="outline">
                <Link data-motion-border to="/academia/campus">
                  Ingresar al campus
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/academia/registro">Solicitar acceso</Link>
              </Button>
            </div>
            <Button
              asChild
              variant="ghost"
              className="mt-8 h-auto px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              <a href="#programa">
                Qué aprenderás en el curso
                <ArrowDown className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section
        id="programa"
        aria-labelledby="programa-titulo"
        className="py-16 lg:py-24 scroll-mt-28"
      >
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="programa-titulo" className="font-display text-3xl lg:text-4xl leading-tight">
            Qué aprenderás en el curso de oratoria
          </h2>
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
          <h2 className="font-display text-3xl lg:text-4xl max-w-3xl leading-tight">
            La comunicación empieza con una idea propia.
          </h2>
          <p className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">
            La oratoria no consiste únicamente en hablar bien. Consiste en aprender a pensar,
            escuchar, argumentar y conectar con otras personas. El Método Fernando Zea se fundamenta
            en la práctica continua, el pensamiento independiente y el desarrollo de una
            comunicación auténtica.
          </p>
          <div className="mt-12 grid md:grid-cols-3 gap-8 lg:gap-12">
            {METHOD.map((item) => (
              <div key={item.title} className="border-t border-border pt-6">
                <h3 className="font-display text-2xl">{item.title}</h3>
                <p className="mt-4 text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="surface-navy py-16 lg:py-24 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Enfoques de formación</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">
            ¿Para quién es el curso de comunicación y oratoria?
          </h2>
          <p className="mt-5 max-w-2xl text-muted-foreground leading-relaxed">
            Una base compartida para desarrollar tu comunicación, con un enfoque acorde a tus
            objetivos y al contexto en el que te expresas.
          </p>
          <div className="mt-10 grid sm:grid-cols-2 gap-5">
            {APPROACHES.map((item) => (
              <article
                key={item.title}
                className="bg-background border border-border rounded-md p-6 lg:p-8"
              >
                <item.icon aria-hidden="true" className="h-6 w-6 text-muted-foreground mb-6" />
                <h3 className="font-display text-xl lg:text-2xl leading-tight">{item.title}</h3>
                <p className="mt-4 text-muted-foreground leading-relaxed">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Práctica guiada</SectionLabel>
          <h2 className="font-display text-3xl leading-tight lg:text-4xl">
            Cómo se practica el curso para hablar en público
          </h2>
          <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">
            Los materiales digitales interactivos y los ejercicios prácticos complementan las
            sesiones. Recibirás retroalimentación para aplicar lo aprendido a situaciones reales de
            comunicación.
          </p>
        </div>
      </section>
      <div className="border-t border-border">
        <ProgramInvestment />
      </div>

      <section
        data-academy-mobile
        className="surface-navy py-16 lg:py-20 border-t border-border"
        data-track-location="academia-contacto"
      >
        <div className="container-px mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl lg:text-4xl leading-tight">
              Dale voz a tus ideas.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Conoce el Método Fernando Zea y los enfoques de formación de la academia.
            </p>
          </div>
          <div className="shrink-0">
            <InformationButton />
            <p className="mt-3 text-xs text-muted-foreground">Contacto directo por WhatsApp</p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
