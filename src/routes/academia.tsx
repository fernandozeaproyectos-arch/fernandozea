import {
  academyApproaches,
  academyCourseSchema,
  academyCourses,
  academyImage,
  academyName,
  academyOffers,
  GUADALAJARA,
} from "@/lib/academy-courses";
import {
  AUTODIDACTA_MXN,
  AUTODIDACTA_PLAN,
  AUTODIDACTA_USD,
  COURSE_MODALITIES,
  CONTINUOUS_FORMATS,
  CONTINUOUS_MODALITIES,
  EXTRA_SESSION,
  ZOOM_GROUP_FROM_MXN,
  IN_PERSON_GROUP_PLAN,
  IN_PERSON_PAIR_PLAN,
  IN_PERSON_PERSONAL_PLAN,
  ZOOM_GROUP_FROM_PLAN,
  ZOOM_GROUP_FROM_USD,
  ZOOM_PERSONAL_MXN,
  ZOOM_PERSONAL_PLAN,
  ZOOM_PERSONAL_USD,
  bothCurrencies,
  paymentAmount,
  planTotal,
  type CoursePlan,
} from "@/lib/academy-pricing";
import {
  ACADEMY_DESCRIPTION,
  ACADEMY_FAQ,
  ACADEMY_MOTTO,
  ACADEMY_PHILOSOPHY,
  HOW_IT_WORKS,
  INCLUDED,
  INCLUDED_GROUPS,
  TAX_NOTE,
  INSTRUCTOR,
  LEARNING_OUTCOMES,
} from "@/lib/academy-content";
import { academyTestimonials, testimonialSchema } from "@/lib/academy-testimonials";
import { personId, siteUrl, structuredData } from "@/lib/public-seo";
import { continuousTitle } from "@/lib/continuous-program";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  CreditCard,
  Laptop,
  LogIn,
  MapPin,
  Pause,
  Play,
  UserRound,
  Video,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { CoursePlans, PriceHeader } from "@/components/academy/CoursePlans";
import { CurrencySwitch } from "@/components/academy/CurrencySwitch";
import { useCurrency } from "@/hooks/use-currency";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const COURSE_NAME = "Curso de comunicación, oratoria y hablar en público";
const TITLE = "Academia de Oratoria Fernando Zea | Cursos de oratoria y hablar en público";

const ACADEMY_URL = `${siteUrl}/academia`;
const ACADEMY_ID = `${ACADEMY_URL}#academia`;
const realCourses = academyCourses.filter(({ kind }) => kind === "course");

export const Route = createFileRoute("/academia")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: ACADEMY_DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: ACADEMY_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_MX" },
      { property: "og:locale:alternate", content: "es_US" },
      { property: "og:locale:alternate", content: "es_ES" },
      { property: "og:url", content: ACADEMY_URL },
      { property: "og:image", content: academyImage },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1600" },
      { property: "og:image:height", content: "854" },
      { property: "og:image:alt", content: academyName },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: ACADEMY_DESCRIPTION },
      { name: "twitter:image", content: academyImage },
    ],
    links: [{ rel: "canonical", href: ACADEMY_URL }],
    scripts: [
      structuredData({
        "@graph": [
          {
            "@type": "EducationalOrganization",
            "@id": ACADEMY_ID,
            name: academyName,
            url: ACADEMY_URL,
            image: academyImage,
            description: `${ACADEMY_PHILOSOPHY} ${ACADEMY_MOTTO}`,
            slogan: ACADEMY_MOTTO,
            founder: { "@id": personId, "@type": "Person", name: INSTRUCTOR.name },
            address: GUADALAJARA.address,
            // En línea para hispanohablantes de cualquier país; el presencial es solo en Guadalajara.
            areaServed: [
              { "@type": "Place", name: "Mundo hispanohablante (en línea)" },
              "MX",
              "US",
              "ES",
              "Latinoamérica",
            ],
            knowsAbout: [
              "Oratoria",
              "Hablar en público",
              "Comunicación efectiva",
              "Comunicación estratégica",
              "Pensamiento crítico",
              "Comunicación asertiva",
              "Comunicación no violenta",
              "Escucha activa",
              "Inteligencia emocional",
              "Persuasión",
              "Argumentación",
              "Storytelling",
              "Preparación para certámenes de belleza",
              "Entrevistas en medios",
            ],
          },
          {
            "@type": "WebPage",
            "@id": `${ACADEMY_URL}#pagina`,
            url: ACADEMY_URL,
            name: TITLE,
            description: ACADEMY_DESCRIPTION,
            inLanguage: "es",
            about: { "@id": ACADEMY_ID },
            breadcrumb: { "@id": `${ACADEMY_URL}#ruta` },
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${ACADEMY_URL}#ruta`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Inicio", item: `${siteUrl}/` },
              { "@type": "ListItem", position: 2, name: "Academia de Oratoria", item: ACADEMY_URL },
            ],
          },
          {
            "@type": "ItemList",
            "@id": `${ACADEMY_URL}#cursos`,
            name: `Cursos de la ${academyName}`,
            itemListElement: academyOffers.map((course, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: academyCourseSchema(course),
            })),
          },
          {
            "@type": "FAQPage",
            "@id": `${ACADEMY_URL}#preguntas`,
            mainEntity: ACADEMY_FAQ.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
          ...academyTestimonials.map(testimonialSchema),
          {
            "@type": "VideoObject",
            "@id": `${ACADEMY_URL}#trailer`,
            name: TRAILER.title,
            description:
              "Recorrido de 52 segundos por la plataforma de la Academia: cursos, clases, Laboratorio de Retórica, Estudio de Voz, Mi Repertorio, dinámicas y testimonios de alumnas.",
            thumbnailUrl: siteUrl + TRAILER.horizontal.poster,
            contentUrl: siteUrl + TRAILER.horizontal.video,
            uploadDate: TRAILER.uploadDate,
            duration: "PT52S",
            width: 1280,
            height: 720,
            inLanguage: "es",
            transcript: TRAILER.transcript,
          },
        ],
      }),
    ],
  }),
  component: Academia,
});

/** Trailer de la Academia (52 s). El texto sirve como transcripción para buscadores e IA. */
const TRAILER = {
  title: `Trailer de la ${academyName}`,
  uploadDate: "2026-12-29",
  horizontal: {
    video: "/academia/trailer/trailer-horizontal.mp4",
    poster: "/academia/trailer/trailer-horizontal.webp",
  },
  vertical: {
    video: "/academia/trailer/trailer-vertical.mp4",
    poster: "/academia/trailer/trailer-vertical.webp",
  },
  transcript:
    "Tienes una idea. Tienes 60 segundos. Y todos te están mirando. ¿Qué dices? Hablar bien no es un don. Se entrena. Academia de Oratoria. Todo lo que necesitas para transformar tu comunicación: 6 cursos especializados, 12 clases por curso, evaluación diagnóstica, Laboratorio de Retórica con 56 recursos, dinámicas y juegos, Estudio de Voz con dicción y teleprompter, Mi Repertorio, anexos interactivos, Videoteca de Oratoria, Coach Interactivo y certificado con folio verificable. Pensar. Cuestionar. Comunicar. Testimonios reales: Andrea Limón, alumna de la Academia: “…porque aprender a comunicarte también es aprender a potenciar tu presencia”. Fernando Zea, coach de oratoria desde 2018. Tu voz puede cambiarlo todo. Autodidacta, mentoría en vivo por Zoom y presencial en Guadalajara (Zona Providencia). fernandozea.com/academia",
};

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

const COMPARISON: { label: string; self: string; live: string }[] = [
  {
    label: "Clases en vivo",
    self: "Sesiones individuales en las clases 1, 6 y 12",
    live: "Las 12 clases, personalizadas",
  },
  {
    label: "Duración en vivo",
    self: "60 min por Zoom",
    live: "60 min Zoom · 75 min presencial en Guadalajara (Zona Providencia)",
  },
  {
    label: "Retroalimentación",
    self: "Evaluación de tu discurso en las clases 6 y 12",
    live: "En cada clase",
  },
  {
    label: "Campus, Laboratorio, Estudio de Voz y Videoteca",
    self: "Incluido",
    live: "Incluido",
  },
  { label: "Acceso a la plataforma", self: "6 meses", live: "6 meses" },
  {
    label: "Coach Interactivo",
    self: "12 análisis al mes",
    live: "20 análisis al mes",
  },
  { label: "Pagos", self: "2 pagos (clases 1 y 6)", live: "Zoom: 2 pagos · Presencial: 3" },
  {
    label: "Inversión",
    self: bothCurrencies(AUTODIDACTA_MXN, AUTODIDACTA_USD),
    live: `1 a 1: ${bothCurrencies(ZOOM_PERSONAL_MXN, ZOOM_PERSONAL_USD)} · En grupo propio, desde ${paymentAmount(ZOOM_GROUP_FROM_MXN, "mxn")} MXN por persona`,
  },
];

type Currency = "mxn" | "usd";
/** Both currencies, the selected one first: "$1,400 MXN + IVA · US$92.00" or the reverse. */
function dual(mxn: number, usd: number, currency: Currency) {
  const pesos = `${paymentAmount(mxn, "mxn")} MXN + IVA`;
  const dollars = paymentAmount(usd, "usd");
  return currency === "mxn" ? `${pesos} · ${dollars}` : `${dollars} · ${pesos}`;
}
const ZOOM_PAIR_PLAN = COURSE_MODALITIES[1].plans[1];
const COMMON_INCLUDES = [
  "Coach Interactivo: 20 análisis al mes",
  "Laboratorio de Retórica, Estudio de Voz, Mi Repertorio y Videoteca",
  "Examen final y diploma con folio",
  "6 meses de acceso: 3 para tus clases y 3 para repasar",
];
const ordinalClasses = (plan: CoursePlan) => {
  const classes = plan.payments.map((payment) => payment.beforeClass);
  return `${classes.slice(0, -1).join(", ")} y ${classes[classes.length - 1]}`;
};
const groupNote = (pair: CoursePlan, group: CoursePlan, currency: Currency) =>
  `¿Vienen juntos? En pareja, ${dual(planTotal(pair, "mxn"), planTotal(pair, "usd"), currency)} por persona. En grupo de 3 a 6, ${dual(planTotal(group, "mxn"), planTotal(group, "usd"), currency)} por persona. Más de 6 personas o empresas: cotización especial.`;
/** Resumen de las tres modalidades en "Elige tu curso": qué incluye cada una, sin ambigüedad. */
const PLAN_SUMMARIES: {
  title: string;
  fit: string;
  badge?: string;
  featured?: boolean;
  icon: typeof Laptop;
  plan: CoursePlan;
  includes: string[];
  note: (currency: Currency) => string;
}[] = [
  {
    title: "Autodidacta",
    fit: "Para avanzar a tu ritmo, en tu horario.",
    icon: Laptop,
    plan: AUTODIDACTA_PLAN,
    includes: [
      "Las 12 clases en el campus interactivo, a tu ritmo",
      "3 sesiones individuales en vivo con tu maestro (clases 1, 6 y 12), 60 min por Zoom",
      "Coach Interactivo: 12 análisis al mes",
      ...COMMON_INCLUDES.slice(1),
    ],
    note: (currency) =>
      `¿Quieres más tiempo en vivo? Sesión individual adicional de 60 min: ${dual(EXTRA_SESSION.mxn, EXTRA_SESSION.usd, currency)}.`,
  },
  {
    title: "Mentoría personalizada por Zoom",
    fit: "Tu maestro en cada clase, desde cualquier país.",
    badge: "Desde cualquier país",
    featured: true,
    icon: Video,
    plan: ZOOM_PERSONAL_PLAN,
    includes: [
      "Las 12 clases en vivo 1 a 1 con tu maestro, 60 min por Zoom",
      "Retroalimentación personal en cada clase",
      "Todo el campus interactivo",
      ...COMMON_INCLUDES,
    ],
    note: (currency) => groupNote(ZOOM_PAIR_PLAN, ZOOM_GROUP_FROM_PLAN, currency),
  },
  {
    title: "Mentoría personalizada presencial",
    fit: "Tu maestro en persona, en Guadalajara (Zona Providencia).",
    badge: "Solo en Guadalajara",
    icon: MapPin,
    plan: IN_PERSON_PERSONAL_PLAN,
    includes: [
      "Las 12 clases en persona 1 a 1 con tu maestro, 75 min, en la Zona Providencia de Guadalajara",
      "Retroalimentación personal en cada clase",
      "Todo el campus interactivo",
      ...COMMON_INCLUDES,
    ],
    note: (currency) => groupNote(IN_PERSON_PAIR_PLAN, IN_PERSON_GROUP_PLAN, currency),
  },
];

const SECTION = "scroll-mt-28 py-10 sm:py-12 lg:py-12";

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="font-display text-3xl leading-tight lg:text-4xl">
      {children}
    </h2>
  );
}

function Academia() {
  const [currency] = useCurrency();
  const [testimonialApi, setTestimonialApi] = useState<CarouselApi>();
  const [testimonialRange, setTestimonialRange] = useState("1");
  useEffect(() => {
    if (!testimonialApi) return;
    const update = () => {
      const shown = testimonialApi.slidesInView();
      if (!shown.length) return;
      const first = Math.min(...shown) + 1;
      const last = Math.max(...shown) + 1;
      setTestimonialRange(first === last ? `${first}` : `${first}–${last}`);
    };
    update();
    testimonialApi.on("select", update).on("slidesInView", update).on("reInit", update);
    return () => {
      testimonialApi.off("select", update).off("slidesInView", update).off("reInit", update);
    };
  }, [testimonialApi]);

  // Avance automático del carrusel: cada 5 s pasa al siguiente testimonio y al final vuelve al
  // primero. Se detiene mientras el cursor o el foco están en el carrusel, mientras suena un video,
  // cuando el carrusel no está en pantalla o la pestaña está oculta, y se apaga del todo cuando la
  // persona lo mueve por su cuenta, da play o pulsa Pausa. No arranca con movimiento reducido.
  const testimonialRoot = useRef<HTMLDivElement>(null);
  const [testimonialAuto, setTestimonialAuto] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTestimonialAuto(false);
  }, []);
  useEffect(() => {
    const root = testimonialRoot.current;
    if (!testimonialApi || !testimonialAuto || !root) return;
    let hovered = false;
    let visible = false;
    const stop = () => setTestimonialAuto(false);
    const enter = () => (hovered = true);
    const leave = () => (hovered = false);
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
      threshold: 0.4,
    });
    observer.observe(root);
    const tick = window.setInterval(() => {
      const playing = Array.from(root.querySelectorAll("video")).some((video) => !video.paused);
      if (
        hovered ||
        playing ||
        !visible ||
        document.hidden ||
        root.contains(document.activeElement)
      )
        return;
      if (testimonialApi.canScrollNext()) testimonialApi.scrollNext();
      else testimonialApi.scrollTo(0);
    }, 5000);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("play", stop, true);
    testimonialApi.on("pointerDown", stop);
    return () => {
      window.clearInterval(tick);
      observer.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("play", stop, true);
      testimonialApi.off("pointerDown", stop);
    };
  }, [testimonialApi, testimonialAuto]);
  return (
    <PageShell palette="academy">
      {/* 1. Portada */}
      <section
        data-academy-mobile
        data-motion-hero
        data-motion-pointer
        className="relative isolate overflow-hidden border-b border-border"
      >
        <div data-motion-photo data-motion-depth className="absolute inset-0 -z-20">
          <img
            data-academy-portrait
            src="/academia-retrato-fernando-zea.webp"
            alt="Fernando Zea, fundador de la Academia de Oratoria"
            width={1122}
            height={1402}
            fetchPriority="high"
            className="h-full w-full object-cover object-top opacity-30 lg:object-contain lg:object-right lg:opacity-70 lg:[mask-image:linear-gradient(to_right,transparent_52%,black_70%)]"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-background/60 lg:bg-background/35" />
        <div data-motion-atmosphere aria-hidden="true" />
        <div data-motion-grid aria-hidden="true" />
        <div className="container-px relative z-10 mx-auto max-w-7xl py-10 sm:py-14 lg:pb-14 lg:pt-20">
          <div data-motion-sequence className="max-w-2xl">
            <SectionLabel textClassName="tracking-[0.16em] sm:tracking-[0.25em]">
              {COURSE_NAME}
            </SectionLabel>
            <h1 className="font-display text-[2.15rem] leading-[1.1] sm:text-5xl lg:text-6xl">
              Aprende a hablar en público con un coach que te escucha en vivo
            </h1>
            <p className="mt-5 font-display text-xl text-gold sm:text-2xl">
              <span data-motion-emphasis data-motion-gold-type>
                Tu voz tiene el poder de abrir oportunidades. Aprende a utilizarla.
              </span>
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground sm:text-lg">
              {ACADEMY_PHILOSOPHY}{" "}
              <strong className="font-medium text-gold">{ACADEMY_MOTTO}</strong>
            </p>
            <div className="mt-7 border-l-2 border-gold py-1 pl-4 sm:pl-5">
              <p className="font-display text-2xl text-gold">
                Desde {paymentAmount(AUTODIDACTA_MXN, "mxn")} MXN + IVA{" "}
                <span className="whitespace-nowrap text-lg">
                  · {paymentAmount(AUTODIDACTA_USD, "usd")}
                </span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                Cursos personalizados por Zoom desde cualquier país · Autodidacta con tres sesiones
                individuales en vivo · Mentoría de 12 clases en vivo desde{" "}
                {bothCurrencies(ZOOM_GROUP_FROM_MXN, ZOOM_GROUP_FROM_USD)} por persona en grupo
              </p>
            </div>
            <div
              data-track-location="academia-portada"
              className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            >
              <Button asChild size="lg" className="min-h-12">
                <a data-motion-sweep data-motion-border href="#cursos">
                  Elige tu curso
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-h-12">
                <a data-motion-border href="#inversion">
                  Ver modalidades e inversión
                </a>
              </Button>
              <a
                href="#trailer"
                className="inline-flex min-h-11 items-center gap-2 text-sm text-gold hover:underline"
              >
                <Play aria-hidden="true" className="size-4" />
                Ver el trailer · 52 s
              </a>
            </div>
            <div className="mt-6 flex flex-col gap-3 rounded-lg border border-gold/40 bg-card/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-foreground">
                <strong className="font-medium">¿Ya eres estudiante?</strong> Entra con tu correo y
                contraseña.
              </p>
              <Button asChild className="min-h-11 shrink-0">
                <Link to="/academia/campus" search={{}}>
                  <LogIn aria-hidden="true" />
                  Entrar al campus
                </Link>
              </Button>
            </div>
          </div>
          <ul
            aria-label="Experiencia de Fernando Zea"
            className="mt-5 flex max-w-3xl flex-wrap gap-x-4 gap-y-2 border-t border-border pt-5 text-xs uppercase tracking-[0.14em] text-muted-foreground"
          >
            <li className="text-gold">Coach de oratoria desde 2018</li>
            {[...INSTRUCTOR.pageants.slice(0, 3), ...INSTRUCTOR.media].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 1b. Trailer: recorrido por la plataforma (horizontal en pantallas medianas y grandes,
          vertical en celular). preload="none": solo se descarga el que la persona reproduce. */}
      <section
        id="trailer"
        aria-labelledby="trailer-titulo"
        className="scroll-mt-28 border-b border-border py-10 sm:py-12 lg:py-12"
      >
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Recorre la Academia</SectionLabel>
          <Heading id="trailer-titulo">Una plataforma completa para entrenar tu voz</Heading>
          <p className="mt-3 max-w-5xl leading-relaxed text-muted-foreground">
            En 52 segundos: los cursos, las clases, el Laboratorio de Retórica, el Estudio de Voz,
            Mi Repertorio, las dinámicas y lo que cuentan nuestras alumnas.
          </p>
          <div className="mt-8">
            <video
              aria-label={TRAILER.title}
              className="mx-auto hidden aspect-video w-full max-w-5xl rounded-md border border-border bg-black shadow-2xl md:block"
              controls
              playsInline
              preload="none"
              poster={TRAILER.horizontal.poster}
              width={1280}
              height={720}
            >
              <source src={TRAILER.horizontal.video} type="video/mp4" />
              <a href={TRAILER.horizontal.video}>Abrir el trailer</a>
            </video>
            <video
              aria-label={TRAILER.title}
              className="mx-auto aspect-[9/16] w-full max-w-sm rounded-md border border-border bg-black shadow-2xl md:hidden"
              controls
              playsInline
              preload="none"
              poster={TRAILER.vertical.poster}
              width={720}
              height={1280}
            >
              <source src={TRAILER.vertical.video} type="video/mp4" />
              <a href={TRAILER.vertical.video}>Abrir el trailer</a>
            </video>
          </div>
        </div>
      </section>

      {/* 2. Cursos y modalidades */}
      <section id="cursos" aria-labelledby="cursos-titulo" className={SECTION}>
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Cursos de 12 clases</SectionLabel>
          <Heading id="cursos-titulo">Elige tu curso</Heading>
          <p className="mt-4 max-w-5xl leading-relaxed text-muted-foreground">
            El mismo método, con una práctica pensada para tu objetivo. Los seis cursos tienen 12
            clases, las mismas modalidades y el mismo precio.
          </p>
          <p className="mt-8 flex items-center gap-3 text-sm font-medium">
            <span className="grid size-7 place-items-center rounded-full border border-gold/60 text-gold">
              1
            </span>
            Elige tu objetivo: seis cursos, cada uno con su propia práctica
          </p>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {realCourses.map((course) => {
              const approaches = academyApproaches.filter(
                (approach) => approach.course === course.slug,
              );
              return (
                <article
                  key={course.slug}
                  data-motion-card
                  data-motion-pointer
                  className="flex flex-col rounded-md border border-border bg-card p-5 sm:p-7"
                >
                  <h3 className="font-display text-2xl leading-tight">{course.label}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{course.audience}</p>
                  <ul className="mt-5 space-y-2">
                    {course.topics.map(({ title }) => (
                      <li key={title} className="flex gap-2 text-sm">
                        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
                        {title}
                      </li>
                    ))}
                  </ul>
                  {approaches.length > 0 && (
                    <p className="mt-4 text-sm text-muted-foreground">
                      Enfoques:{" "}
                      {approaches.map((approach, index) => (
                        <span key={approach.slug}>
                          <Link
                            to="/academia/$curso"
                            params={{ curso: approach.slug }}
                            className="text-gold underline-offset-4 hover:underline"
                          >
                            {approach.label}
                          </Link>
                          {index < approaches.length - 1 ? " · " : ""}
                        </span>
                      ))}
                    </p>
                  )}
                  <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row sm:flex-wrap">
                    <Button asChild className="min-h-11">
                      <Link
                        data-motion-border
                        to="/academia/$curso"
                        params={{ curso: course.slug }}
                      >
                        Ver el curso
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                    <WhatsAppButton
                      message={`Hola, me interesa ${course.label}.\n\nModalidad (autodidacta, Zoom o presencial en Guadalajara, Zona Providencia): \nFormato (personalizado 1 a 1, en pareja o en grupo de 3 a 6): `}
                    >
                      Solicitar inscripción
                    </WhatsAppButton>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Precio común a todos los cursos: se muestra una vez, no en cada tarjeta. */}
          <div className="mt-12 rounded-xl border border-gold/30 bg-gradient-to-b from-gold/[0.08] via-transparent to-transparent p-5 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="flex items-center gap-3 text-sm font-medium">
                  <span className="grid size-7 place-items-center rounded-full bg-gold text-background">
                    2
                  </span>
                  Elige cómo tomarlo
                </p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Cualquiera de los seis cursos, en la modalidad que prefieras. Mismo precio para
                  todos los cursos.
                </p>
              </div>
              <CurrencySwitch />
            </div>
            <div className="mt-6 grid items-start gap-5 lg:grid-cols-3">
              {PLAN_SUMMARIES.map((plan) => {
                const Icon = plan.icon;
                const first = plan.plan.payments[0];
                return (
                  <article
                    key={plan.title}
                    className={`relative flex flex-col rounded-lg border bg-background p-6 shadow-lg sm:p-7 ${
                      plan.featured ? "border-gold ring-1 ring-gold/40" : "border-border"
                    }`}
                  >
                    {plan.badge && (
                      <span className="absolute -top-3 right-6 rounded-full bg-gold px-3 py-1 text-xs font-medium text-background">
                        {plan.badge}
                      </span>
                    )}
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-xl leading-tight">{plan.title}</h3>
                        <p className="text-sm text-muted-foreground">{plan.fit}</p>
                      </div>
                    </div>
                    <div className="mt-5 rounded-md bg-card/60 p-4 text-center">
                      <p className="font-display leading-none text-gold">
                        <span className="text-4xl tabular-nums">
                          {paymentAmount(planTotal(plan.plan, currency), currency)}
                        </span>{" "}
                        <span className="text-sm">{currency === "mxn" ? "MXN + IVA" : ""}</span>
                      </p>
                      <p className="mt-2 text-sm font-medium text-foreground">
                        {currency === "mxn"
                          ? paymentAmount(planTotal(plan.plan, "usd"), "usd")
                          : `${paymentAmount(planTotal(plan.plan, "mxn"), "mxn")} MXN + IVA`}{" "}
                        · curso completo de 12 clases
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {plan.plan.payments.length} pagos de {dual(first.mxn, first.usd, currency)},
                        antes de las clases {ordinalClasses(plan.plan)}
                      </p>
                    </div>
                    <details className="group mt-5 border-t border-border pt-4">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-gold [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">Ver todo lo que incluye</span>
                        <span className="hidden group-open:inline">Ocultar lo que incluye</span>
                        <ChevronDown
                          aria-hidden="true"
                          className="size-4 shrink-0 transition-transform group-open:rotate-180"
                        />
                      </summary>
                      <ul className="mt-2 space-y-2 text-sm">
                        {plan.includes.map((item) => (
                          <li key={item} className="flex gap-2 leading-relaxed">
                            <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-gold" />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 rounded-md bg-card/60 p-3 text-sm leading-relaxed text-muted-foreground">
                        {plan.note(currency)}
                      </p>
                    </details>
                  </article>
                );
              })}
            </div>
            <a
              href="#modalidades"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-gold hover:underline"
            >
              Comparar modalidades en detalle
              <ArrowRight aria-hidden="true" className="size-4 rotate-90" />
            </a>
          </div>

          <div id="modalidades" className="mt-14 scroll-mt-28">
            <h3 className="font-display text-2xl leading-tight lg:text-3xl">
              Autodidacta o mentoría personalizada
            </h3>
            <p className="mt-3 max-w-5xl leading-relaxed text-muted-foreground">
              A diferencia de los cursos que solo son grabados, en la modalidad autodidacta tu
              maestro se conecta contigo: en la clase 1 te explica el método y en las clases 6 y 12
              presentas tu discurso en vivo para recibir evaluación y guía.
            </p>
            <div className="mt-6 overflow-hidden rounded-md border border-border">
              <div
                aria-hidden="true"
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] border-b border-border bg-card text-sm font-medium sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]"
              >
                <span className="p-3 sm:p-4" />
                <span className="p-3 text-gold sm:p-4">Autodidacta</span>
                <span className="p-3 text-gold sm:p-4">Mentoría personalizada</span>
              </div>
              <dl>
                {COMPARISON.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] hyphens-auto border-b border-border text-[0.8rem] leading-snug last:border-b-0 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:text-sm"
                  >
                    <dt className="p-3 font-medium sm:p-4">{row.label}</dt>
                    <dd className="p-3 text-muted-foreground sm:p-4">
                      <span className="sr-only">Autodidacta: </span>
                      {row.self}
                    </dd>
                    <dd className="p-3 text-muted-foreground sm:p-4">
                      <span className="sr-only">Mentoría personalizada: </span>
                      {row.live}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Método */}
      <section
        id="metodo"
        aria-labelledby="metodo-titulo"
        className={`surface-navy border-y border-border ${SECTION}`}
      >
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>El método</SectionLabel>
          <Heading id="metodo-titulo">La comunicación empieza con una idea propia.</Heading>
          <p className="mt-5 max-w-5xl leading-relaxed text-muted-foreground">
            El Método Fernando Zea parte de un diagnóstico para identificar tus fortalezas,
            reconocer las áreas que quieres trabajar y definir tu sello personal. Con ejercicios de
            voz, lenguaje corporal e improvisación practicas cómo estructurar ideas, argumentar y
            responder preguntas con seguridad.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3 lg:gap-12">
            {METHOD.map((item) => (
              <div
                key={item.title}
                data-motion-card
                data-motion-pointer
                className="border-t border-border pt-5"
              >
                <h3 className="font-display text-2xl">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Quién te entrena */}
      <section id="instructor" aria-labelledby="instructor-titulo" className={SECTION}>
        <div className="container-px mx-auto grid max-w-7xl gap-8 lg:grid-cols-[2fr_3fr] lg:gap-14">
          <div>
            <SectionLabel>Quién te entrena</SectionLabel>
            <Heading id="instructor-titulo">{INSTRUCTOR.name}</Heading>
            <p className="mt-2 text-gold">{INSTRUCTOR.role}</p>
            <p className="mt-5 leading-relaxed text-muted-foreground">{INSTRUCTOR.summary}</p>
            <Link
              to="/"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold underline underline-offset-4"
            >
              Conoce su trayectoria completa
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {INSTRUCTOR.highlights.map((item) => (
              <li
                key={item.title}
                data-motion-card
                className="rounded-md border border-border bg-card p-4 sm:p-5"
              >
                <h3 className="font-display text-lg">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Qué incluye */}
      <section
        id="incluye"
        aria-labelledby="incluye-titulo"
        className={`surface-navy border-y border-border ${SECTION}`}
      >
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Tu experiencia de aprendizaje</SectionLabel>
          <Heading id="incluye-titulo">Qué incluye cada curso</Heading>
          <ul className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-6">
            {INCLUDED_GROUPS.map((group) => (
              <li key={group.title} className="min-w-0">
                <h3 className="font-display text-xl text-gold">{group.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{group.intro}</p>
                <ul className="mt-4 space-y-3">
                  {INCLUDED.filter((item) => item.group === group.title).map((item) => (
                    <li
                      key={item.title}
                      data-motion-card
                      data-motion-pointer
                      className="rounded-md border border-border bg-background p-4 sm:p-5"
                    >
                      <h4 className="font-display text-lg leading-snug">
                        {item.title}
                        {item.soon && (
                          <span className="ml-2 inline-block rounded-full border border-gold/50 px-2 py-0.5 align-middle font-sans text-[0.7rem] font-medium uppercase tracking-wide text-gold">
                            Próximamente
                          </span>
                        )}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl">Al terminar el curso podrás</h3>
              <ul className="mt-5 space-y-3">
                {LEARNING_OUTCOMES.map((outcome) => (
                  <li key={outcome} className="flex gap-3 leading-relaxed">
                    <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-gold" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-2xl">Cómo avanzas en 12 clases</h3>
              <ol className="mt-5 space-y-4">
                {HOW_IT_WORKS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold/60 font-display text-gold"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">{step.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Testimonios */}
      <section id="testimonios" aria-labelledby="testimonios-titulo" className={SECTION}>
        <div className="container-px mx-auto max-w-7xl">
          <Heading id="testimonios-titulo">Lo que cuentan quienes ya entrenaron aquí</Heading>
          <p className="mt-4 max-w-5xl leading-relaxed text-muted-foreground">
            Escucha cómo vivieron las clases y qué les ayudó a expresarse con más seguridad. Cada
            video incluye subtítulos y su transcripción.
          </p>
          <Carousel
            ref={testimonialRoot}
            setApi={setTestimonialApi}
            aria-label="Testimonios"
            aria-roledescription="carrusel"
            opts={{
              align: "start",
              inViewThreshold: 0.75,
              breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
            }}
            className="mt-8"
          >
            <CarouselContent className="-ml-5">
              {academyTestimonials.map((item) => (
                <CarouselItem
                  key={item.id}
                  aria-roledescription="testimonio"
                  className="basis-[85%] pl-5 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                >
                  <figure className="w-full max-w-xs overflow-hidden rounded-md border border-border bg-background">
                    <video
                      aria-label={`Testimonio de ${item.name}: ${item.title}`}
                      data-testimonial-video
                      width={576}
                      height={1024}
                      className="aspect-[9/16] w-full bg-black object-cover"
                      controls
                      playsInline
                      preload="none"
                      poster={item.poster}
                    >
                      <source src={item.video} type="video/mp4" />
                      {item.captions && (
                        <track
                          kind="captions"
                          src={item.captions}
                          srcLang="es"
                          label="Español"
                          default={!item.burnedCaptions}
                        />
                      )}
                      <a href={item.video}>Abrir el video</a>
                    </video>
                    <figcaption className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                        {item.name}
                      </p>
                      <p className="mt-1 font-display text-lg leading-snug">{item.title}</p>
                      {item.transcript && (
                        <details className="group mt-1 text-sm">
                          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-gold [&::-webkit-details-marker]:hidden">
                            Leer transcripción
                            <ChevronDown
                              aria-hidden="true"
                              className="size-4 group-open:rotate-180"
                            />
                          </summary>
                          <blockquote className="border-l-2 border-gold/50 pl-3 leading-relaxed text-muted-foreground">
                            {item.transcript}
                          </blockquote>
                        </details>
                      )}
                    </figcaption>
                  </figure>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="mt-5 flex items-center gap-4">
              <div className="flex gap-2">
                <CarouselPrevious
                  aria-label="Testimonio anterior"
                  className="static size-11 translate-y-0"
                  onClickCapture={() => setTestimonialAuto(false)}
                />
                <CarouselNext
                  aria-label="Testimonio siguiente"
                  className="static size-11 translate-y-0"
                  onClickCapture={() => setTestimonialAuto(false)}
                />
                <button
                  type="button"
                  onClick={() => setTestimonialAuto((on) => !on)}
                  aria-pressed={!testimonialAuto}
                  aria-label={
                    testimonialAuto
                      ? "Pausar el avance automático"
                      : "Reanudar el avance automático"
                  }
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {testimonialAuto ? (
                    <Pause aria-hidden="true" className="size-4" />
                  ) : (
                    <Play aria-hidden="true" className="size-4" />
                  )}
                </button>
              </div>
              <p
                aria-live={testimonialAuto ? "off" : "polite"}
                className="text-sm text-muted-foreground"
              >
                {testimonialRange} de {academyTestimonials.length} testimonios
              </p>
            </div>
          </Carousel>
        </div>
      </section>

      {/* 7. Inversión */}
      <section
        id="inversion"
        aria-labelledby="inversion-titulo"
        className={`surface-navy border-y border-border ${SECTION}`}
      >
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Modalidades e inversión</SectionLabel>
          <Heading id="inversion-titulo">Inversión por curso completo</Heading>
          <p className="mt-4 max-w-5xl leading-relaxed text-muted-foreground">
            El mismo precio aplica a cualquiera de los seis cursos.
          </p>
          <ul className="mt-5 grid max-w-5xl gap-3 sm:grid-cols-3">
            {[
              {
                icon: CreditCard,
                title: "Pagos por etapas",
                text: "Por Zoom, 2 pagos: antes de las clases 1 y 6. Presencial (solo en Guadalajara, Zona Providencia), 3 parcialidades sin recargos. Cada bloque de clases se abre al cubrir su pago.",
              },
              {
                icon: UserRound,
                title: "Cursos personalizados",
                text: "Empiezas cuando tú decides, en el horario que acuerdes con tu maestro, sin esperar a que se llene un grupo.",
              },
              {
                icon: CalendarClock,
                title: "6 meses de acceso",
                text: "3 meses para tus 12 clases, con Coach Interactivo y Simulador, y 3 meses más para repasar. Tu diploma se verifica siempre.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-3 rounded-md border border-border bg-background/40 p-4"
              >
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <strong className="block font-medium text-foreground">{title}</strong>
                  {text}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <CoursePlans detailed />
          </div>
          <div className="mt-6" data-track-location="academia-modalidades">
            <WhatsAppButton
              motion
              message={
                "Hola, me interesa un curso de la Academia de Oratoria.\n\nCurso (Habla con Impacto, Conversaciones que Conectan, El Arte de Convencer, Comunica como Líder, Comunicación que Vende o La Voz de una Reina): \nModalidad (autodidacta, Zoom o presencial en Guadalajara, Zona Providencia): \nFormato (personalizado 1 a 1, en pareja o en grupo de 3 a 6): "
              }
            >
              Solicitar inscripción por WhatsApp
            </WhatsAppButton>
          </div>
          <div
            className="mt-6 flex flex-col gap-4 rounded-md border border-gold/40 bg-background p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            data-track-location="academia-empresas"
          >
            <div className="max-w-2xl">
              <h3 className="font-display text-xl">Empresas, instituciones y grupos</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Diseñamos programas de oratoria y comunicación para equipos de trabajo, áreas
                directivas, instituciones y grupos grandes, con precios especiales, fechas y
                contenidos adaptados a sus objetivos.
              </p>
            </div>
            <WhatsAppButton
              message={
                "Hola, quiero una propuesta de la Academia de Oratoria para una empresa o grupo.\n\nOrganización: \nNúmero aproximado de participantes: \nObjetivo de comunicación: "
              }
            >
              Solicitar propuesta
            </WhatsAppButton>
          </div>
          <details className="group mt-4 rounded-md border border-border bg-background">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 p-5 font-medium [&::-webkit-details-marker]:hidden">
              Facturación y medios de pago
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
            </summary>
            <div className="grid gap-5 border-t border-border p-5 sm:grid-cols-2">
              <div>
                <h3 className="font-medium">Pagos en México</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Transferencia bancaria en pesos mexicanos. Se emiten comprobantes fiscales
                  conforme a la normativa aplicable. {TAX_NOTE}
                </p>
              </div>
              <div>
                <h3 className="font-medium">Pagos internacionales</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Si vives fuera de México, pagas en dólares estadounidenses mediante PayPal o ARQ.
                  Los precios en dólares son tarifas propias, no una conversión del día, y ya
                  incluyen la comisión por el cobro internacional: no hay cargos adicionales.
                </p>
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* 8. Preguntas frecuentes */}
      <section id="preguntas" aria-labelledby="preguntas-titulo" className={SECTION}>
        <div className="container-px mx-auto max-w-4xl">
          <SectionLabel>Preguntas frecuentes</SectionLabel>
          <Heading id="preguntas-titulo">Lo que conviene saber antes de inscribirte</Heading>
          <div className="mt-8 divide-y divide-border rounded-md border border-border">
            {ACADEMY_FAQ.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium hover:text-gold [&::-webkit-details-marker]:hidden">
                  <h3>{question}</h3>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-gold motion-safe:transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Entrenamiento Continuo */}
      <section
        id="entrenamiento-continuo"
        aria-labelledby="continuo-titulo"
        className={`surface-navy border-y border-border ${SECTION}`}
      >
        <div className="container-px mx-auto grid max-w-7xl gap-8 lg:grid-cols-[3fr_2fr] lg:items-center">
          <div>
            <SectionLabel>Práctica mes a mes</SectionLabel>
            <h2 id="continuo-titulo" className="font-display text-3xl leading-tight lg:text-4xl">
              {continuousTitle}
            </h2>
            <p className="mt-4 max-w-5xl leading-relaxed text-muted-foreground">
              La oratoria se entrena como un músculo: con práctica constante. En el Club de Oratoria
              hablas cada semana con tu maestro, recibes retroalimentación personal y mides tu
              avance mes con mes. Cada mensualidad incluye cuatro sesiones individuales en vivo:
              sesión temática, dos sesiones de práctica con improvisación y discursos preparados, y
              una sesión de evaluación.
            </p>
            <p className="mt-3 max-w-5xl leading-relaxed text-muted-foreground">
              Abierto a cualquier persona, hayas tomado o no un curso con nosotros. Sin contratos:
              pagas mes a mes y cancelas cuando quieras. ¿Quieres aprender el método completo? Un
              curso de 12 clases te da mejor precio por clase.
            </p>
            <div className="mt-6">
              <PriceHeader />
            </div>
            <div className="grid gap-4 sm:grid-cols-2" aria-label="Modalidades del entrenamiento">
              {CONTINUOUS_MODALITIES.map((mode) => (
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
                  <dl className="mt-3 space-y-2">
                    {CONTINUOUS_FORMATS.map((format) => (
                      <div
                        key={format.id}
                        className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-border pt-2"
                      >
                        <dt className="text-sm">
                          {format.title}
                          <span className="block text-xs text-muted-foreground">
                            {format.participants}
                          </span>
                        </dt>
                        <dd className="font-display text-lg text-gold">
                          {paymentAmount(mode[currency][format.id], currency)}{" "}
                          <span className="text-xs">
                            {currency === "mxn" ? "MXN + IVA al mes" : "al mes"}
                          </span>
                          <span className="block text-right font-sans text-xs text-muted-foreground">
                            {currency === "mxn"
                              ? paymentAmount(mode.usd[format.id], "usd")
                              : `${paymentAmount(mode.mxn[format.id], "mxn")} MXN + IVA`}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <div
              className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"
              data-track-location="academia-continuo"
            >
              <WhatsAppButton
                motion
                message={
                  "Hola, quiero inscribirme al Club de Oratoria (Entrenamiento Continuo). ¿Podemos confirmar mi primera clase?\n\nModalidad (Zoom o presencial en Guadalajara, Zona Providencia): \n¿Has tomado antes un curso de oratoria? (cuál): "
                }
              >
                Inscribirme al Club
              </WhatsAppButton>
              <Link
                to="/academia/$curso"
                params={{ curso: "entrenamiento-continuo" }}
                className="inline-flex min-h-11 items-center text-sm text-gold underline underline-offset-4"
              >
                Ver temario del Entrenamiento Continuo
              </Link>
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

      {/* Cierre */}
      <section
        data-academy-mobile
        className="py-10 lg:py-14"
        data-track-location="academia-contacto"
      >
        <div className="container-px mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-tight lg:text-4xl">
              Dale voz a tus ideas.
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {ACADEMY_MOTTO} Elige tu curso y empieza con un diagnóstico en vivo.
            </p>
          </div>
          <div className="shrink-0">
            <WhatsAppButton
              motion
              message="Hola, quiero información sobre los cursos de oratoria de la Academia de Oratoria Fernando Zea."
            >
              Solicitar información
            </WhatsAppButton>
            <p className="mt-3 text-xs text-muted-foreground">Contacto directo por WhatsApp</p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
