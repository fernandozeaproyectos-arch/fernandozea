import { continuousTitle } from "@/lib/continuous-program";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Video, ChevronDown } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const COURSE_NAME = "Curso de comunicación, oratoria y hablar en público";
const TITLE = "Academia Fernando Zea | Método de Oratoria y Comunicación";
const DESCRIPTION =
  "Desarrolla tu seguridad, oratoria y comunicación con el Método Fernando Zea. Formación personalizada, ejercicios prácticos y herramientas para seguir aprendiendo.";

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
            "@id": ACADEMY_URL + "#academia",
            url: ACADEMY_URL,
          },
          creator: {
            "@id": "https://fernandozea.com/#fernando-zea",
            "@type": "Person",
            name: "Fernando Zea",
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
    id: "certamen-de-belleza",
    title: "Certámenes de belleza",
    description: "Entrevistas con jurados, improvisación, preguntas finales y presencia escénica.",
  },
  {
    id: "negocios-y-liderazgo",
    title: "Negocios y liderazgo",
    description:
      "Para empresarios, ejecutivos y emprendedores: presentaciones, negociación, networking y comunicación profesional.",
  },
  {
    id: "comunicacion-publica",
    title: "Comunicación pública",
    description:
      "Para políticos y servidores públicos: discursos, entrevistas, debates, argumentación basada en evidencia y rendición de cuentas.",
  },
  {
    id: "desarrollo-personal",
    title: "Desarrollo personal",
    description:
      "Confianza, expresión de ideas, conversaciones, entrevistas laborales y comunicación cotidiana.",
  },
];

const COURSE_OPTIONS = new Intl.ListFormat("es-MX").format(APPROACHES.map(({ title }) => title));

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

const TESTIMONIALS = [
  { media: "testimonio-2", title: "Seguridad y autenticidad al comunicar" },
  { media: "testimonio-3", title: "Más confianza frente al público" },
  { media: "testimonio-1", title: "Mejorar la forma de expresarse" },
];

const MODALITIES = [
  {
    title: "Online en vivo — Zoom",
    icon: Video,
    minutes: 60,
    continuousMxn: { personalized: 3990, group: 1490 },
    plans: [
      { mxn: [4000, 3950, 3950], usd: [245, 245, 245] },
      { mxn: [1490, 1450, 1450], usd: [95, 95, 95] },
    ],
  },
  {
    title: "Presencial",
    icon: MapPin,
    minutes: 75,
    continuousMxn: { personalized: 5790, group: 1990 },
    plans: [
      { mxn: [5800, 5800, 5800], usd: [365, 365, 365] },
      { mxn: [1990, 2000, 2000], usd: [130, 130, 130] },
    ],
  },
];

const FORMATS = [
  { id: "personalized", title: "Personalizado", participants: "1 a 1" },
  { id: "group", title: "Semipersonalizado", participants: "4 a 10 participantes" },
] as const;
const CONTINUOUS_FORMATS = [...FORMATS].reverse();
const ZOOM_GROUP_COURSE_PAYMENTS_MXN = MODALITIES[0].plans[1].mxn;
const ZOOM_GROUP_COURSE_MXN = ZOOM_GROUP_COURSE_PAYMENTS_MXN.reduce(
  (total, payment) => total + payment,
  0,
);
const PAYMENT_CLASSES = [1, 4, 8];
const numberFormat = new Intl.NumberFormat("en-US");

function paymentAmount(amount: number, currency: "mxn" | "usd") {
  return `${currency === "usd" ? "US$" : "$"}${numberFormat.format(amount)}`;
}

function ProgramInvestment() {
  return (
    <section
      id="inversion"
      aria-labelledby="inversion-titulo"
      className="scroll-mt-28 py-16 lg:py-24"
    >
      <div className="container-px mx-auto max-w-7xl">
        <SectionLabel>Método Fernando Zea · Modalidades e inversión</SectionLabel>
        <h2
          id="inversion-titulo"
          data-academy-heading
          className="font-display text-3xl leading-tight lg:text-4xl"
        >
          Paquetes de 12 clases
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Estos paquetes aplican a cualquiera de los cuatro cursos. Elige un curso y después
          selecciona la modalidad y el formato que prefieras.
        </p>
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
          Las tarifas cubren el programa completo. En el formato semipersonalizado son por
          participante y se necesitan al menos cuatro personas para abrir el grupo.
        </p>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          <strong className="font-medium text-gold">3 parcialidades sin recargos.</strong> Puedes
          pagar el programa completo o cubrir cada parcialidad antes de las clases 1, 4 y 8.
        </p>
        <div className="mt-8 grid items-start gap-5 md:grid-cols-2">
          {MODALITIES.map((mode) => (
            <article
              key={mode.title}
              data-motion-pointer
              data-motion-card
              className="min-w-0 rounded-md border border-border bg-card p-5 sm:p-6 lg:p-8"
            >
              <mode.icon aria-hidden="true" className="mb-4 size-6 text-gold" />
              <h3 className="font-display text-2xl">{mode.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                12 clases de {mode.minutes} minutos · Formación especializada durante 12 semanas
              </p>
              {mode.plans.map((plan, index) => {
                const format = FORMATS[index];
                const totalMxn = plan.mxn.reduce((total, amount) => total + amount, 0);
                const totalUsd = plan.usd.reduce((total, amount) => total + amount, 0);
                return (
                  <div key={format.title} className="mt-6 border-t border-border pt-6">
                    <h4 className="font-display text-xl">{format.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{format.participants}</p>
                    <p className="mt-4 font-display leading-tight text-gold">
                      <span className="text-3xl">{paymentAmount(totalMxn, "mxn")}</span>{" "}
                      <span className="text-base">MXN por las 12 clases</span>
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Total en dólares · {paymentAmount(totalUsd, "usd")}. Primer pago de{" "}
                      {paymentAmount(plan.mxn[0], "mxn")} MXN.
                    </p>
                    <ol className="mt-3 space-y-2 rounded-md border border-border bg-background/40 p-3 text-sm">
                      {PAYMENT_CLASSES.map((lesson, payment) => (
                        <li
                          key={lesson}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"
                        >
                          <span className="text-muted-foreground">
                            <span className="font-medium text-foreground">
                              Parcialidad {payment + 1}
                            </span>
                            <span className="block text-xs">Antes de la clase {lesson}</span>
                          </span>
                          <span className="font-medium tabular-nums">
                            {paymentAmount(plan.mxn[payment], "mxn")} MXN{" "}
                            <span aria-hidden="true">·</span>{" "}
                            {paymentAmount(plan.usd[payment], "usd")}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </article>
          ))}
        </div>
        <div className="mt-6" data-track-location="academia-modalidades">
          <WhatsAppButton
            motion
            message={
              "Hola, me interesa un paquete de 12 clases de la Academia.\n\nCurso de interés: \nModalidad (Zoom o presencial): \nFormato (personalizado o semipersonalizado): "
            }
          >
            Consultar por WhatsApp
          </WhatsAppButton>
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
                procesamiento se informarán antes de confirmar el pago.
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
    <WhatsAppButton
      motion
      message="Hola, quiero información sobre el curso de comunicación, oratoria y hablar en público de Academia Fernando Zea."
    >
      Solicitar información
    </WhatsAppButton>
  );
}

function Academia() {
  return (
    <PageShell palette="academy">
      <section
        data-academy-mobile
        data-motion-hero
        data-academy-scene
        data-motion-pointer
        className="relative isolate overflow-hidden border-b border-border"
      >
        <div data-motion-photo data-motion-depth className="absolute inset-0 -z-20">
          <img
            data-academy-portrait
            src="/academia-retrato-fernando-zea.webp"
            alt="Fernando Zea"
            width={1122}
            height={1402}
            fetchPriority="high"
            className="h-full w-full object-cover object-top opacity-40 lg:object-contain lg:object-right lg:opacity-70 lg:[mask-image:linear-gradient(to_right,transparent_52%,black_70%)]"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-background/55 lg:bg-background/35" />
        <div data-motion-atmosphere aria-hidden="true" />
        <div data-motion-grid aria-hidden="true" />
        <div data-academy-light-pass aria-hidden="true" />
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
              entrenamiento que transforma tu manera de expresarte.
            </p>
            <div className="mt-9 border-l-2 border-gold py-2 pl-4 sm:mt-10 sm:pl-5">
              <p className="font-display text-xl text-gold">
                {paymentAmount(ZOOM_GROUP_COURSE_MXN, "mxn")} MXN por el curso completo
              </p>
              <p className="mt-1 text-sm text-foreground">
                12 clases en vivo por Zoom · Formato semipersonalizado · Precio por persona
              </p>
              <p className="mt-2 text-sm text-foreground">
                El paquete cubre un curso a tu elección entre {COURSE_OPTIONS}.
              </p>
              <p className="mt-3 text-sm text-foreground">
                <strong className="font-medium text-gold">3 parcialidades sin recargos</strong>
                <span className="mt-1 block tabular-nums">
                  {ZOOM_GROUP_COURSE_PAYMENTS_MXN.map((amount) =>
                    paymentAmount(amount, "mxn"),
                  ).join(" · ")}{" "}
                  MXN
                </span>
                <span className="mt-1 block text-muted-foreground">
                  Antes de las clases 1, 4 y 8, respectivamente.
                </span>
              </p>
            </div>
            <div
              data-track-location="academia-portada"
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Button asChild>
                <a data-motion-sweep data-motion-border href="#inversion">
                  Ver inversión del curso completo
                </a>
              </Button>
              <Button asChild variant="ghost">
                <a data-motion-border href="#entrenamiento-continuo">
                  Conocer el Entrenamiento Continuo
                </a>
              </Button>
            </div>
            <p className="mt-4 text-sm text-foreground">
              Inscripciones abiertas. Puedes solicitar tu ingreso cuando estés listo.
            </p>
            <details className="mt-5 text-sm">
              <summary className="cursor-pointer">Ya tengo acceso al campus</summary>
              <div className="mt-2 flex flex-wrap gap-4">
                <Link to="/academia/campus" search={{}} className="underline">
                  Curso de certámenes
                </Link>
              </div>
            </details>
          </div>
        </div>
      </section>

      <section
        id="programa"
        aria-labelledby="programa-titulo"
        className="py-16 lg:py-24 scroll-mt-28"
      >
        <div className="container-px mx-auto max-w-7xl">
          <h2
            id="programa-titulo"
            data-academy-heading
            className="font-display text-3xl lg:text-4xl leading-tight"
          >
            Qué aprenderás en Certámenes de Belleza
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            Este temario corresponde al curso de Certámenes de Belleza, uno de los cuatro cursos que
            puedes elegir con un paquete de 12 clases.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
            {SKILLS.map((skill) => (
              <div
                key={skill.title}
                data-motion-card
                data-motion-pointer
                className="rounded-md border border-border bg-card p-5 sm:p-6"
              >
                <h3 className="font-display text-xl leading-tight">{skill.title}</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{skill.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild variant="outline" className="min-h-11 h-auto whitespace-normal py-2">
              <Link data-motion-border to="/academia/registro">
                Solicitar acceso al curso de certámenes
              </Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-11">
              <a data-motion-border href="#enfoques-de-formacion">
                Explorar los cuatro cursos
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section id="metodo" className="py-16 lg:py-24 scroll-mt-28">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>El método</SectionLabel>
          <h2
            data-academy-heading
            className="font-display text-3xl lg:text-4xl max-w-3xl leading-tight"
          >
            La comunicación empieza con una idea propia.
          </h2>
          <p className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">
            El Método Fernando Zea parte de un diagnóstico para identificar tus fortalezas,
            reconocer las áreas que quieres trabajar y definir tu sello personal. Con ejercicios de
            voz, lenguaje corporal e improvisación practicas cómo estructurar ideas, argumentar y
            responder preguntas con seguridad.
          </p>
          <div className="mt-12 grid md:grid-cols-3 gap-8 lg:gap-12">
            {METHOD.map((item) => (
              <div
                key={item.title}
                data-motion-card
                data-motion-pointer
                className="border-t border-border pt-6"
              >
                <h3 className="font-display text-2xl">{item.title}</h3>
                <p className="mt-4 text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="testimonios"
        aria-labelledby="testimonios-titulo"
        className="scroll-mt-28 border-t border-border py-16 lg:py-24"
      >
        <div className="container-px mx-auto max-w-7xl">
          <h2
            id="testimonios-titulo"
            data-academy-heading
            className="font-display text-3xl leading-tight lg:text-4xl"
          >
            Lo que cuentan las participantes
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            Escucha cómo vivieron las clases y qué les ayudó a expresarse con más seguridad.
          </p>
          <Carousel
            aria-label="Testimonios de participantes"
            aria-roledescription="carrusel"
            opts={{
              align: "start",
              breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
            }}
            className="mt-8 max-w-5xl"
          >
            <CarouselContent className="-ml-5">
              {TESTIMONIALS.map(({ media, title }) => {
                const asset = `/academia/testimonios/${media}`;
                return (
                  <CarouselItem
                    key={media}
                    aria-roledescription="testimonio"
                    className="basis-[88%] pl-5 sm:basis-1/2 lg:basis-1/3"
                  >
                    <figure className="w-full max-w-xs overflow-hidden rounded-md border border-border bg-background">
                      <video
                        aria-label={title}
                        className="aspect-[9/16] w-full bg-black object-contain"
                        controls
                        playsInline
                        preload="none"
                        poster={`${asset}.webp`}
                      >
                        <source src={`${asset}.mp4`} type="video/mp4" />
                        <track kind="captions" src={`${asset}.vtt`} srcLang="es" label="Español" />
                        <a href={`${asset}.mp4`}>Abrir el video</a>
                      </video>
                      <figcaption className="p-4 font-display text-lg leading-snug">
                        {title}
                      </figcaption>
                    </figure>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <div className="mt-4 flex gap-2 lg:hidden">
              <CarouselPrevious
                aria-label="Testimonio anterior"
                className="static size-11 translate-y-0"
              />
              <CarouselNext
                aria-label="Testimonio siguiente"
                className="static size-11 translate-y-0"
              />
            </div>
          </Carousel>
        </div>
      </section>

      <section
        id="enfoques-de-formacion"
        aria-labelledby="enfoques-titulo"
        className="surface-navy scroll-mt-28 py-16 lg:py-24 border-y border-border"
      >
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Enfoques de formación</SectionLabel>
          <h2
            id="enfoques-titulo"
            data-academy-heading
            className="font-display text-3xl lg:text-4xl leading-tight"
          >
            ¿Para quién es el curso de comunicación y oratoria?
          </h2>
          <p className="mt-5 max-w-2xl text-muted-foreground leading-relaxed">
            Una base compartida para desarrollar tu comunicación, con un enfoque acorde a tus
            objetivos y al contexto en el que te expresas.
          </p>
          <div className="mt-10 grid items-start gap-5 sm:grid-cols-2">
            {APPROACHES.map((item) => (
              <details
                key={item.id}
                id={item.id}
                data-motion-pointer
                data-motion-card
                className="group scroll-mt-28 rounded-md border border-border bg-background open:border-gold/50"
              >
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-md px-6 py-5 font-display text-xl leading-tight hover:text-gold focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2 lg:px-8 lg:text-2xl [&::-webkit-details-marker]:hidden">
                  <h3>{item.title}</h3>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-gold motion-safe:transition-transform group-open:rotate-180"
                  />
                </summary>
                <p
                  data-academy-disclosure
                  className="mx-6 border-t border-border pb-6 pt-4 leading-relaxed text-muted-foreground lg:mx-8"
                >
                  {item.description}
                </p>
              </details>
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
            En el campus puedes repasar el material interactivo, guardar tus respuestas escritas y
            entregar prácticas orales en video. La retroalimentación del instructor te ayuda a
            aplicar lo aprendido a situaciones reales de comunicación.
          </p>
        </div>
      </section>
      <div className="border-t border-border">
        <ProgramInvestment />
      </div>

      <section
        id="entrenamiento-continuo"
        aria-labelledby="continuo-titulo"
        className="surface-navy scroll-mt-28 border-b border-border py-16 lg:py-20"
      >
        <div className="container-px mx-auto grid max-w-7xl gap-8 lg:grid-cols-[3fr_2fr] lg:items-center">
          <div>
            <h2
              id="continuo-titulo"
              data-academy-heading
              className="font-display text-3xl leading-tight lg:text-4xl"
            >
              {continuousTitle}
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
              Entrena para hablar en reuniones, entrevistas, clases, presentaciones o frente a
              cámara. El programa es para público general y puedes incorporarte con cualquier nivel
              de experiencia.
            </p>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
              Cada mensualidad cubre cuatro clases en vivo, una por semana, con práctica guiada y
              retroalimentación. La tarifa es por persona y tú decides si renuevas al terminar el
              ciclo.
            </p>
            <div
              className="mt-6 grid gap-4 sm:grid-cols-2"
              aria-label="Modalidades del entrenamiento"
            >
              {MODALITIES.map((mode) => (
                <div
                  key={mode.title}
                  data-motion-card
                  data-motion-pointer
                  className="rounded-md border border-border bg-background p-4"
                >
                  <h3 className="font-display text-lg">{mode.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {mode.minutes} minutos por clase
                  </p>
                  <div className="mt-4 space-y-4">
                    {CONTINUOUS_FORMATS.map((format) => (
                      <div key={format.id} className="border-t border-border pt-3">
                        <h4 className="font-medium">{format.title}</h4>
                        <p className="mt-1 text-xs text-muted-foreground">{format.participants}</p>
                        <p className="mt-2 font-display text-xl text-gold">
                          {paymentAmount(mode.continuousMxn[format.id], "mxn")}{" "}
                          <span className="text-sm">MXN al mes</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Solicita tu inscripción cualquier día. Por WhatsApp acordamos tu primera clase
              individual o confirmamos tu lugar en un grupo activo.
            </p>
            <div className="mt-4" data-track-location="academia-continuo">
              <WhatsAppButton
                motion
                message={
                  "Hola, quiero solicitar mi inscripción al Entrenamiento Continuo de Oratoria. ¿Podemos confirmar mi primera clase?\n\nModalidad (Zoom o presencial): \nFormato (personalizado o semipersonalizado): "
                }
              >
                Solicitar inscripción por WhatsApp
              </WhatsAppButton>
            </div>
          </div>
          <div
            data-motion-card
            data-motion-pointer
            className="rounded-lg border border-border bg-background p-6 sm:p-8"
          >
            <h3 className="font-display text-xl">Así entrenas cada mes</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Eliges una situación real y grabas tu punto de partida.</li>
              <li>Practicas una técnica y repites con un ajuste concreto.</li>
              <li>Adaptas el mensaje a otro público, medio o duración.</li>
              <li>Comparas tu última práctica con la primera y defines tu siguiente reto.</li>
            </ol>
          </div>
        </div>
      </section>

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
