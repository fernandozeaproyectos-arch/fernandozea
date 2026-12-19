import { Link } from "@tanstack/react-router";
import { Check, Radio } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { METHOD_MOTTO, METHOD_PROMISE, type CatalogCourse } from "@/lib/academy-catalog";

// Public, crawlable course page: every claim here comes from the shared catalog.
export function CoursePage({ course }: { course: CatalogCourse }) {
  const ask = (modality?: string) =>
    `Hola, quiero información sobre el curso ${course.shortName}${modality ? ` en modalidad ${modality}` : ""} de Academia Fernando Zea.`;

  return (
    <PageShell>
      <nav aria-label="Ruta de navegación" className="container-px mx-auto max-w-7xl pt-6 text-xs text-muted-foreground">
        <ol className="flex flex-wrap gap-2">
          <li><Link to="/academia" className="hover:text-foreground">Academia</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">{course.shortName}</li>
        </ol>
      </nav>

      <section data-motion-hero className="border-b border-border">
        <div className="container-px mx-auto max-w-7xl py-14 lg:py-20">
          <div data-motion-sequence className="max-w-3xl">
            <SectionLabel>Curso · Método Fernando Zea</SectionLabel>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight">{course.shortName}</h1>
            <p className="mt-5 font-display text-xl sm:text-2xl text-gold">{course.tagline}</p>
            <p className="mt-6 text-base sm:text-lg leading-relaxed text-foreground">{course.description}</p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-3 text-sm">
              <div className="border-t border-border pt-3"><dt className="text-muted-foreground">Duración</dt><dd className="mt-1 font-medium">{course.duration}</dd></div>
              <div className="border-t border-border pt-3"><dt className="text-muted-foreground">Nivel</dt><dd className="mt-1 font-medium">{course.level}</dd></div>
              <div className="border-t border-border pt-3"><dt className="text-muted-foreground">Imparte</dt><dd className="mt-1 font-medium">Fernando Zea</dd></div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-4">
              <WhatsAppButton message={ask()}>Solicitar información</WhatsAppButton>
              <Button asChild variant="outline"><Link to="/academia/campus">Ingresar al campus</Link></Button>
            </div>
          </div>
        </div>
      </section>

      {course.modalities && (
        <section className="surface-navy py-16 lg:py-24 border-b border-border">
          <div className="container-px mx-auto max-w-7xl">
            <SectionLabel>Modalidades</SectionLabel>
            <h2 className="font-display text-3xl lg:text-4xl leading-tight">Elige cómo quieres entrenar</h2>
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {course.modalities.map((modality) => (
                <article key={modality.id} className="flex flex-col rounded-md border border-border bg-background p-6 lg:p-8">
                  <h3 className="font-display text-2xl">{modality.name}</h3>
                  <p className="mt-3 text-muted-foreground leading-relaxed">{modality.summary}</p>
                  <p className="mt-5 flex gap-2 rounded-sm border border-gold/40 p-3 text-sm"><Radio aria-hidden="true" className="h-4 w-4 shrink-0 text-gold" />{modality.liveSessions}</p>
                  <ul className="mt-6 flex-1 space-y-3 text-sm">
                    {modality.includes.map((item) => <li key={item} className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{item}</span></li>)}
                  </ul>
                  <WhatsAppButton className="mt-8" message={ask(modality.name)}>Quiero la modalidad {modality.name.toLowerCase()}</WhatsAppButton>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionLabel>Lo que vas a lograr</SectionLabel>
            <h2 className="font-display text-3xl lg:text-4xl leading-tight">Perfil de egreso</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">{course.audience}</p>
            <ul className="mt-8 space-y-3">
              {course.outcomes.map((item) => <li key={item} className="flex gap-3"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-gold" /><span className="leading-relaxed">{item}</span></li>)}
            </ul>
          </div>
          <div>
            <SectionLabel>Plan de estudios</SectionLabel>
            <h2 className="font-display text-3xl lg:text-4xl leading-tight">{course.classes.length} clases</h2>
            <ol className="mt-8 divide-y divide-border border-y border-border">
              {course.classes.map((item) => (
                <li key={item.number} className="flex gap-5 py-4">
                  <span className="font-display text-2xl text-gold tabular-nums">{String(item.number).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-medium leading-snug">{item.title}</h3>
                    {item.topics && <p className="mt-1 text-sm text-muted-foreground">{item.topics}</p>}
                    {item.live === "all" && course.modalities && <p className="mt-2 text-xs uppercase tracking-wider text-gold">En vivo en ambas modalidades</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="surface-navy py-16 lg:py-24 border-y border-border">
        <div className="container-px mx-auto max-w-4xl">
          <SectionLabel>El método</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">{METHOD_MOTTO}</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{METHOD_PROMISE}</p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-4xl">
          <SectionLabel>Preguntas frecuentes</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl leading-tight">Lo que suelen preguntarnos</h2>
          <div className="mt-10 divide-y divide-border border-y border-border">
            {course.faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="cursor-pointer list-none font-medium text-lg flex justify-between gap-4">{faq.question}<span aria-hidden="true" className="text-gold transition group-open:rotate-45">+</span></summary>
                <p className="mt-4 text-muted-foreground leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
          <div className="mt-12"><WhatsAppButton message={ask()}>Solicitar información</WhatsAppButton></div>
        </div>
      </section>
    </PageShell>
  );
}

export function courseHead(course: CatalogCourse, scripts: object[]) {
  const title = `${course.shortName} | Curso de oratoria · Academia Fernando Zea`;
  const url = `https://fernandozea.com${course.path}`;
  return {
    meta: [
      { title },
      { name: "description", content: course.description.slice(0, 300) },
      { property: "og:title", content: title },
      { property: "og:description", content: course.tagline },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: "https://fernandozea.com/og-home.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: scripts.map((data) => ({ type: "application/ld+json", children: JSON.stringify(data) })),
  };
}
