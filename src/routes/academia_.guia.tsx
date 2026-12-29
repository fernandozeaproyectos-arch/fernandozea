import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ExternalLink, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  previewCourseOptions,
  previewCourseSlugs,
  type PreviewCourseSlug,
} from "@/lib/campus-preview-courses";
import type { GuideBlock, GuideSection, InstructorGuide } from "@/lib/instructor-guide";

type Search = { curso: PreviewCourseSlug; clase: number };

/** The "clase" value of the annex page of the guide. */
const ANNEXES = 13;

export const Route = createFileRoute("/academia_/guia")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const curso = previewCourseSlugs.includes(search.curso as PreviewCourseSlug)
      ? (search.curso as PreviewCourseSlug)
      : "certamen-de-belleza";
    const clase = Number(search.clase);
    return { curso, clase: Number.isInteger(clase) && clase >= 0 && clase <= ANNEXES ? clase : 0 };
  },
  head: () => ({
    meta: [
      { title: "Guía del instructor | Academia de Oratoria Fernando Zea" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: InstructorGuidePage,
});

/** Inline **bold** from the guide's markdown. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g)
        .map((part, index) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={index}>{part.slice(2, -2)}</strong>
          ) : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
            <em key={index}>{part.slice(1, -1)}</em>
          ) : (
            <span key={index}>{part}</span>
          ),
        )}
    </>
  );
}

function Blocks({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <div className="space-y-3 leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === "p")
          return (
            <p key={index}>
              <Inline text={block.text} />
            </p>
          );
        const List = block.type === "ol" ? "ol" : "ul";
        return (
          <List
            key={index}
            className={`space-y-1.5 pl-5 ${block.type === "ol" ? "list-decimal" : "list-disc"}`}
          >
            {block.items.map((item, position) => (
              <li key={position}>
                <Inline text={item} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

function Card({ title, children, tone }: { title: string; children: ReactNode; tone?: "accent" }) {
  return (
    <section
      className={`break-inside-avoid rounded-xl border p-5 sm:p-6 ${
        tone === "accent" ? "border-gold/50 bg-gold/5" : "border-border bg-card"
      } print:border-neutral-300 print:bg-white print:text-black`}
    >
      <h2 className="mb-3 font-display text-xl">{title}</h2>
      {children}
    </section>
  );
}

function Sections({ sections }: { sections: GuideSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <Card
          key={section.title}
          title={section.title}
          tone={
            /minuto a minuto|para abrir|contenido clave/i.test(section.title) ? "accent" : undefined
          }
        >
          <Blocks blocks={section.blocks} />
        </Card>
      ))}
    </>
  );
}

function InstructorGuidePage() {
  const { curso, clase } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [guide, setGuide] = useState<InstructorGuide>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setGuide(undefined);
    setError("");
    void (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error("Inicia sesión con tu cuenta de administrador.");
        const response = await fetch(`/api/campus/course?view=instructor-guide&curso=${curso}`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (response.status === 401 || response.status === 403)
          throw new Error("Esta guía solo está disponible para cuentas de administrador.");
        if (!response.ok) throw new Error("La guía no está disponible. Intenta de nuevo.");
        const result = (await response.json()) as InstructorGuide;
        if (!controller.signal.aborted) setGuide(result);
      } catch (reason) {
        if (!controller.signal.aborted)
          setError(reason instanceof Error ? reason.message : "La guía no está disponible.");
      }
    })();
    return () => controller.abort();
  }, [curso]);

  const session = guide?.sessions.find(({ number }) => number === clase);
  const label = previewCourseOptions.find(({ slug }) => slug === curso)?.label ?? "";

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 print:max-w-none print:px-0 print:py-0 print:text-black">
      <style>
        {"@media print { html, body { background: #fff !important; color: #000 !important; } }"}
      </style>
      <header className="space-y-4">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">
          Privado · Solo para instructores
        </p>
        <h1 className="font-display text-3xl sm:text-4xl">
          Guía del instructor{label ? ` · ${label}` : ""}
        </h1>
        <div className="flex flex-wrap items-end gap-3 print:hidden">
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Curso</span>
            <select
              value={curso}
              onChange={(event) =>
                void navigate({
                  search: { curso: event.currentTarget.value as PreviewCourseSlug, clase },
                })
              }
              className="rounded-md border border-input bg-background p-2"
            >
              {previewCourseOptions.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Sesión</span>
            <select
              value={clase}
              onChange={(event) =>
                void navigate({ search: { curso, clase: Number(event.currentTarget.value) } })
              }
              className="rounded-md border border-input bg-background p-2"
            >
              <option value={0}>Visión general del curso</option>
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  Clase {String(index + 1).padStart(2, "0")}
                </option>
              ))}
              <option value={ANNEXES}>Anexos: cómo guiarlos paso a paso</option>
            </select>
          </label>
          <Button type="button" variant="outline" onClick={() => window.print()}>
            <Printer aria-hidden="true" /> Imprimir
          </Button>
          <Button asChild variant="outline">
            <Link
              to="/academia/campus"
              search={{ preview: true, curso }}
              target="_blank"
              rel="noopener"
            >
              <ExternalLink aria-hidden="true" /> Abrir la vista del estudiante
            </Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground print:hidden">
          Proyecta la vista del estudiante y deja esta guía en otra pantalla. En Zoom, comparte solo
          la ventana del campus.
        </p>
      </header>

      {error && <p role="alert">{error}</p>}
      {!guide && !error && <p role="status">Cargando la guía…</p>}

      {guide && clase === 0 && (
        <div className="space-y-5">
          <Sections sections={guide.overview} />
          <Sections sections={guide.common} />
        </div>
      )}

      {guide && clase === ANNEXES && (
        <div className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl">Anexos: cómo guiarlos paso a paso</h2>
          <Sections sections={guide.annexes ?? []} />
        </div>
      )}

      {guide && session && (
        <div className="space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl">{session.title}</h2>
            <p className="inline-block rounded-full border border-gold/50 px-3 py-1 text-sm">
              {session.liveForAll
                ? "En vivo para ambas modalidades"
                : "Mentoría en vivo · autodidactas la trabajan por su cuenta"}
            </p>
          </div>
          <Card title="Lo que el alumnado debe lograr">
            <Blocks blocks={[{ type: "ul", items: session.goals }]} />
          </Card>
          {session.guide.length ? (
            <Sections sections={session.guide} />
          ) : (
            <Card title="Guía de sesión en preparación">
              <p>
                Mientras tanto, guíate con el plan que ve el alumnado, la evaluación (en las clases
                6 y 12) y la entrega de esta clase.
              </p>
            </Card>
          )}
          <Card title="Lo que ve el alumnado sobre la sesión en vivo">
            <Blocks blocks={session.studentPlan} />
          </Card>
          {session.quiz.length > 0 && (
            <Card title="Respuestas de la evaluación">
              <ol className="list-decimal space-y-3 pl-5">
                {session.quiz.map((item) => (
                  <li key={item.question}>
                    <p>{item.question}</p>
                    <p>
                      <strong>Respuesta:</strong> {item.answer}
                    </p>
                    {item.why && <p className="text-muted-foreground">{item.why}</p>}
                  </li>
                ))}
              </ol>
            </Card>
          )}
          <Card title="Entrega de la clase">
            <dl className="space-y-2">
              <div>
                <dt className="font-medium">Consigna</dt>
                <dd>{session.assignment.prompt}</dd>
              </div>
              <div>
                <dt className="font-medium">Duración</dt>
                <dd>{session.assignment.duration}</dd>
              </div>
              <div>
                <dt className="font-medium">Qué observar al evaluar</dt>
                <dd>{session.assignment.focus}</dd>
              </div>
            </dl>
          </Card>
        </div>
      )}
    </main>
  );
}
