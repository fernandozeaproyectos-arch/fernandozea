import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, MapPin, Video } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Button } from "@/components/ui/button";
import {
  academyApproaches,
  academyCoursePath,
  academyCourseSchema,
  academyImage,
  academyName,
  academyOffers,
  getAcademyCourse,
  HABLA_CON_IMPACTO,
  type AcademyCourse,
} from "@/lib/academy-courses";
import {
  AUTODIDACTA_MXN,
  AUTODIDACTA_USD,
  CONTINUOUS_MODALITIES,
  FORMATS,
  paymentAmount,
  ZOOM_GROUP_FROM_MXN,
  ZOOM_GROUP_FROM_USD,
  bothCurrencies,
} from "@/lib/academy-pricing";
import { CoursePlans, PriceHeader } from "@/components/academy/CoursePlans";
import { useCurrency } from "@/hooks/use-currency";
import { getSyllabus, isLiveForAll } from "@/lib/academy-syllabus";
import { publicSeo, siteUrl, structuredData } from "@/lib/public-seo";

export const Route = createFileRoute("/academia_/$curso")({
  loader: ({ params }) => {
    const course = getAcademyCourse(params.curso);
    if (!course) throw notFound();
    return { ...course, parent: course.course ? getAcademyCourse(course.course) : undefined };
  },
  head: ({ loaderData: course }) => {
    if (!course) return { meta: [{ name: "robots", content: "noindex" }] };
    const path = academyCoursePath(course.slug);
    const faq = (course as AcademyCourse).faq;
    const seo = publicSeo(path, `${course.title} | Fernando Zea`, course.description);
    return {
      ...seo,
      meta: [
        ...seo.meta,
        { property: "og:image", content: academyImage },
        { property: "og:image:alt", content: academyName },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: academyImage },
      ],
      scripts: [
        // Approach pages describe the course they lead to instead of declaring a separate course.
        structuredData(
          course.parent
            ? {
                "@type": "WebPage",
                "@id": `${siteUrl}${path}#pagina`,
                url: siteUrl + path,
                name: course.title,
                description: course.description,
                inLanguage: "es",
                mainEntity: academyCourseSchema(course.parent),
              }
            : academyCourseSchema(course),
        ),
        ...(faq
          ? [
              structuredData({
                "@type": "FAQPage",
                "@id": `${siteUrl}${path}#preguntas`,
                mainEntity: faq.map(({ question, answer }) => ({
                  "@type": "Question",
                  name: question,
                  acceptedAnswer: { "@type": "Answer", text: answer },
                })),
              }),
            ]
          : []),
        structuredData({
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl + "/" },
            {
              "@type": "ListItem",
              position: 2,
              name: "Academia de Oratoria",
              item: siteUrl + "/academia",
            },
            ...(course.parent
              ? [
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: course.parent.label,
                    item: siteUrl + academyCoursePath(course.parent.slug),
                  },
                ]
              : []),
            {
              "@type": "ListItem",
              position: course.parent ? 4 : 3,
              name: course.label,
              item: siteUrl + path,
            },
          ],
        }),
      ],
    };
  },
  component: AcademyCoursePage,
});

function AcademyCoursePage() {
  const course = Route.useLoaderData();
  const { scenarios, adaptation, faq } = course as AcademyCourse;
  // Las páginas de enfoque muestran el plan de estudios del curso al que pertenecen.
  const syllabus = getSyllabus(course.parent?.slug ?? course.slug);
  const continuous = "continuous" in course && course.continuous;
  const price = continuous
    ? bothCurrencies(
        CONTINUOUS_MODALITIES[0].mxn.personalized,
        CONTINUOUS_MODALITIES[0].usd.personalized,
      )
    : bothCurrencies(AUTODIDACTA_MXN, AUTODIDACTA_USD);
  const [currency] = useCurrency();

  return (
    <PageShell palette="academy">
      <section
        data-motion-hero
        data-motion-pointer
        className="relative isolate overflow-hidden border-b border-border"
      >
        <div data-motion-atmosphere aria-hidden="true" />
        <div data-motion-grid aria-hidden="true" />
        <div className="container-px relative z-10 mx-auto max-w-7xl py-14 lg:py-20">
          <nav
            aria-label="Ruta de navegación"
            className="mb-8 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
          >
            <Link to="/" className="hover:text-gold">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/academia" className="hover:text-gold">
              Academia de Oratoria
            </Link>
            <span aria-hidden="true">/</span>
            {course.parent && (
              <>
                <Link
                  to="/academia/$curso"
                  params={{ curso: course.parent.slug }}
                  className="hover:text-gold"
                >
                  {course.parent.label}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span aria-current="page" className="text-foreground">
              {course.label}
            </span>
          </nav>
          <div data-motion-sequence className="max-w-3xl">
            <SectionLabel>{academyName}</SectionLabel>
            <h1 className="font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
              {course.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {course.description}
            </p>
            <p className="mt-5 border-l-2 border-gold pl-4 text-sm text-foreground">
              <strong className="block text-lg font-medium text-gold">
                {continuous ? `${price} al mes` : `Desde ${price} por el curso completo`}
              </strong>
              {continuous
                ? "Personalizado por Zoom · 4 sesiones individuales por mensualidad"
                : `Curso personalizado · Autodidacta con tres sesiones individuales en vivo · Mentoría de 12 clases en vivo desde ${bothCurrencies(ZOOM_GROUP_FROM_MXN, ZOOM_GROUP_FROM_USD)} por persona en grupo`}
            </p>
            {course.parent && (
              <p className="mt-5 max-w-2xl rounded-md border border-gold/40 p-4 text-sm leading-relaxed">
                Este enfoque forma parte de{" "}
                <Link
                  to="/academia/$curso"
                  params={{ curso: course.parent.slug }}
                  className="font-medium text-gold underline underline-offset-4"
                >
                  {course.parent.label}
                </Link>
                , el curso de oratoria y comunicación de la academia. Las clases y el método son los
                mismos; la práctica se adapta a tus objetivos.
              </p>
            )}
            <Button asChild className="mt-7 min-h-11">
              <a data-motion-border data-motion-sweep href="#modalidades">
                Ver modalidades y precios
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="practica-titulo" className="py-14 lg:py-20">
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="practica-titulo" className="font-display text-3xl lg:text-4xl">
            Qué vas a practicar
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{course.audience}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {course.topics.map(({ title, detail }) => (
              <article
                key={title}
                data-motion-pointer
                data-motion-card
                className="rounded-md border border-border bg-card p-5 sm:p-6"
              >
                <h3 className="font-display text-xl leading-snug">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{detail}</p>
              </article>
            ))}
          </div>
          <p className="mt-7 max-w-3xl border-l-2 border-gold pl-4 leading-relaxed text-foreground">
            {course.goal}
          </p>
          {course.slug === HABLA_CON_IMPACTO && (
            <div className="mt-10">
              <h2 className="font-display text-2xl">Enfoques del curso</h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">
                Un mismo curso, con la práctica adaptada a lo que necesitas comunicar.
              </p>
              <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-3">
                {academyApproaches.map(({ slug, label }) => (
                  <li key={slug}>
                    <Link
                      to="/academia/$curso"
                      params={{ curso: slug }}
                      className="inline-flex min-h-11 items-center gap-2 text-gold hover:underline"
                    >
                      {label}
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {scenarios && (
        <section
          aria-labelledby="situaciones-titulo"
          className="border-t border-border py-14 lg:py-20"
        >
          <div className="container-px mx-auto max-w-7xl">
            <h2 id="situaciones-titulo" className="font-display text-3xl lg:text-4xl">
              Situaciones que vas a practicar
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {scenarios.map(({ title, detail }) => (
                <li key={title} className="rounded-md border border-border bg-card p-5">
                  <h3 className="font-display text-lg leading-snug">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {adaptation && course.parent && (
        <section
          id="plan-de-estudios"
          aria-labelledby="plan-titulo"
          className="scroll-mt-28 border-t border-border py-14 lg:py-20"
        >
          <div className="container-px mx-auto max-w-7xl">
            <h2 id="plan-titulo" className="font-display text-3xl lg:text-4xl">
              Cómo se aplica el plan de 12 clases
            </h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
              Sigues el plan de estudios de {course.parent.label}; los ejercicios usan situaciones
              de este enfoque. Las clases 1, 6 y 12 son en vivo en las dos modalidades.
            </p>
            <ol className="mt-8 space-y-3">
              {adaptation.map(({ classes, title, detail }) => (
                <li
                  key={classes}
                  className="grid gap-2 rounded-md border border-border bg-card p-4 sm:grid-cols-[9rem_1fr] sm:p-5"
                >
                  <span className="font-display text-lg text-gold">{classes}</span>
                  <div>
                    <h3 className="font-display text-lg leading-snug">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              to="/academia/$curso"
              params={{ curso: course.parent.slug }}
              hash="plan-de-estudios"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-gold hover:underline"
            >
              Ver el plan de estudios completo de {course.parent.label}
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </div>
        </section>
      )}

      {syllabus && !adaptation && (
        <section
          id="plan-de-estudios"
          aria-labelledby="plan-titulo"
          className="scroll-mt-28 border-t border-border py-14 lg:py-20"
        >
          <div className="container-px mx-auto max-w-7xl">
            <h2 id="plan-titulo" className="font-display text-3xl lg:text-4xl">
              Plan de estudios: {syllabus.length} clases
            </h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
              Cada clase combina teoría breve, un entrenamiento práctico y una reflexión que guardas
              en tu campus. Las clases 1, 6 y 12 son en vivo en las dos modalidades: diagnóstico,
              evaluación de tu avance y discurso final.
            </p>
            <ol className="mt-8 grid gap-3 md:grid-cols-2">
              {syllabus.map(({ title, detail }, index) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-md border border-border bg-card p-4 sm:p-5"
                >
                  <span
                    aria-hidden="true"
                    className="font-display text-2xl leading-none text-gold tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg leading-snug">
                      <span className="sr-only">Clase {index + 1}: </span>
                      {title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detail}</p>
                    {isLiveForAll(index + 1) && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-2.5 py-0.5 text-xs text-gold">
                        <Video aria-hidden="true" className="size-3.5" />
                        En vivo en ambas modalidades
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section
        id="modalidades"
        aria-labelledby="modalidades-titulo"
        className="surface-navy scroll-mt-28 border-y border-border py-14 lg:py-20"
      >
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="modalidades-titulo" className="font-display text-3xl lg:text-4xl">
            Modalidades y precios
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
            {continuous
              ? "Cuatro sesiones individuales en vivo al mes, una por semana. Abierto a cualquier persona, hayas tomado o no un curso de la academia. Pagas mes a mes, al inicio de cada ciclo, y cancelas cuando quieras: sin contratos ni permanencia mínima. Si quieres aprender el método completo, un curso de 12 clases tiene mejor precio por clase."
              : "Doce clases en el curso elegido. Todos los cursos son personalizados. En la modalidad autodidacta avanzas a tu ritmo y tienes sesiones individuales en vivo en las clases 1, 6 y 12; en la mentoría las 12 clases son en vivo, contigo. Por Zoom pagas en 2 partes, antes de las clases 1 y 6; en presencial, en 3 parcialidades sin recargos."}
          </p>
          {continuous ? (
            <>
              <div className="mt-8">
                <PriceHeader />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {CONTINUOUS_MODALITIES.map((mode) => {
                  const Icon = mode.type === "online" ? Video : MapPin;
                  return (
                    <article
                      key={mode.type}
                      data-motion-pointer
                      data-motion-card
                      className="rounded-md border border-border bg-card p-5 sm:p-6"
                    >
                      <Icon aria-hidden="true" className="mb-3 size-5 text-gold" />
                      <h3 className="font-display text-xl">{mode.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {mode.minutes} minutos por clase
                      </p>
                      <dl className="mt-4 space-y-3">
                        {FORMATS.map((format) => (
                          <div
                            key={format.id}
                            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-3"
                          >
                            <dt>
                              {format.title}
                              <span className="block text-sm text-muted-foreground">
                                {format.participants}
                              </span>
                            </dt>
                            <dd className="font-medium text-gold">
                              {paymentAmount(mode[currency][format.id], currency)}
                              {currency === "mxn" ? " MXN" : ""}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mt-8">
              <CoursePlans />
            </div>
          )}
          <p className="mt-5 text-sm text-muted-foreground">
            Tarifas por persona {continuous ? "por mensualidad" : "por el curso completo"}.
            {continuous
              ? " La Academia confirma tu primera sesión por WhatsApp."
              : " Si vives fuera de México pagas en dólares, con la comisión internacional ya incluida. Consulta cada pago y las condiciones de facturación en la página de la Academia."}
          </p>
          {!continuous && (
            <p className="mt-2 text-sm text-muted-foreground">
              Las clases presenciales se imparten solo en la Zona Providencia de Guadalajara,
              Jalisco, México. Para empresas, instituciones y grupos grandes diseñamos programas con
              precios especiales.
            </p>
          )}
          <div
            className="mt-6 flex flex-wrap items-center gap-3"
            data-track-location="academia-pagina-curso"
          >
            <WhatsAppButton
              motion
              message={`Hola, me interesa ${course.parent ? `${course.parent.label} (enfoque ${course.label})` : course.title}.\n\nModalidad (${continuous ? "Zoom o presencial en Guadalajara (Zona Providencia)" : "autodidacta, Zoom o presencial en Guadalajara (Zona Providencia)"}): ${continuous ? "" : "\nFormato (personalizado 1 a 1, en pareja o en grupo de 3 a 6): "}`}
            >
              Solicitar inscripción por WhatsApp
            </WhatsAppButton>
            {!continuous && (
              <Button asChild variant="ghost" className="min-h-11">
                <Link to="/academia" hash="inversion">
                  Ver pagos y facturación
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {faq && (
        <section aria-labelledby="preguntas-titulo" className="py-14 lg:py-20">
          <div className="container-px mx-auto max-w-3xl">
            <h2 id="preguntas-titulo" className="font-display text-3xl lg:text-4xl">
              Preguntas frecuentes
            </h2>
            <dl className="mt-8 space-y-6">
              {faq.map(({ question, answer }) => (
                <div key={question} className="border-t border-border pt-5">
                  <dt className="font-display text-lg leading-snug">{question}</dt>
                  <dd className="mt-2 leading-relaxed text-muted-foreground">{answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section
        aria-labelledby="otros-cursos-titulo"
        className={`py-14 lg:py-20 ${faq ? "border-t border-border" : ""}`}
      >
        <div className="container-px mx-auto max-w-7xl">
          <h2 id="otros-cursos-titulo" className="font-display text-3xl">
            Explora otros cursos
          </h2>
          <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {academyOffers
              .filter(({ slug }) => slug !== course.slug)
              .map(({ slug, label }) => (
                <li key={slug}>
                  <Link
                    data-motion-link
                    data-motion-lift
                    to="/academia/$curso"
                    params={{ curso: slug }}
                    className="inline-flex min-h-11 items-center gap-2 text-gold hover:underline"
                  >
                    {label}
                    <ArrowRight data-motion-arrow aria-hidden="true" className="size-4 shrink-0" />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
