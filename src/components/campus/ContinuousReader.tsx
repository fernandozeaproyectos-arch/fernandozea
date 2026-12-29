import { lazy, Suspense, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAcademyAnswers } from "@/hooks/use-academy-answers";
import { usePageMotion } from "@/hooks/use-page-motion";
import {
  continuousTitle,
  continuousUnit,
  practiceLevels,
  type ContinuousCourse,
} from "@/lib/continuous-program";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import { GuidedActivity } from "./GuidedActivity";
import { OratoryLab } from "./OratoryLab";
import { RepertoireSpace, SpacesHub, VoiceStudio } from "./TrainingSpaces";
import {
  repertoireEntries,
  repertoireReady,
  voiceReady,
  type RepertoireTab,
  type SpaceId,
  type VoiceTab,
} from "./training-spaces";

const RhetoricLab = lazy(() => import("@/components/retorica/RhetoricLab"));

const legacyKeys = new Map<string, string>();
const noIndexedReferences = new Set<string>();

export function ContinuousReader({
  course,
  accountId,
  onLogout,
}: {
  course: ContinuousCourse;
  accountId: string;
  onLogout: () => void;
}) {
  const motionRef = usePageMotion();
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const scope = `cont-${course.program}`;
  const { answers, saveAnswer, saving, retry, storageFailed } = useAcademyAnswers(
    accountId,
    true,
    scope,
    legacyKeys,
  );
  const [selection, setSelection] = useState<{ session: string; slide?: string }>();
  const [locked, setLocked] = useState(false);
  const [index, setIndex] = useState(false);
  // The Oratory Lab is shared by every course: same catalog, opened from any reader.
  const [space, setSpace] = useState<SpaceId | "hub" | null>(null);
  const [spaceTab, setSpaceTab] = useState<string>();
  const showLab = space === "videoteca";
  const inSpace = space !== null;
  const spaceUnits = course.spaces ?? [];
  const [labPending, setLabPending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const allSessions = course.cycles.flatMap(({ sessions }) => sessions);
  const active = allSessions.find(({ id }) => id === course.activeSession);
  const session =
    allSessions.find(({ id, slides }) => id === selection?.session && slides) ??
    allSessions.find(({ id, slides }) => id === answers[`${scope}:sesion`] && slides) ??
    active;
  const cycle = course.cycles.find(({ sessions }) => sessions.includes(session!));
  const slides = session?.slides ?? [];
  const unit = session ? continuousUnit(course.program, session.id) : scope;
  const stored =
    selection?.session === session?.id && selection?.slide
      ? selection.slide
      : answers[`${unit}:position`];
  const position = Math.max(
    0,
    slides.findIndex(({ id }) => id === stored),
  );
  const slide = slides[position];
  const levelKey = `level:${slide?.id}`;
  const level = Math.max(
    0,
    practiceLevels.findIndex((item) => item === answers[`${unit}:${levelKey}`]),
  );
  const activity = slide?.variants?.[level] ?? slide;

  function openSpace(next: SpaceId | "hub" | null, tab?: string) {
    if (
      labPending &&
      showLab &&
      next !== "videoteca" &&
      !window.confirm("¿Salir de la Videoteca con cambios pendientes?")
    )
      return;
    setSpace(next);
    setSpaceTab(tab);
    setIndex(false);
    if (next !== null) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const spaceAnswer = (unitId: string, key: string, value: string) =>
    saveAnswer(unitId, key.startsWith(`${unitId}:`) ? key.slice(unitId.length + 1) : key, value);
  const savedResources = repertoireEntries(answers).length;

  function focus() {
    requestAnimationFrame(() => heading.current?.focus());
  }

  function openSession(id: string) {
    if (locked) return;
    setDirection("forward");
    setSelection({ session: id });
    saveAnswer(scope, "sesion", id);
    setIndex(false);
    focus();
  }

  function move(delta: number) {
    const next = slides[position + delta];
    if (!next || !session || locked) return;
    setDirection(delta < 0 ? "backward" : "forward");
    setSelection({ session: session.id, slide: next.id });
    saveAnswer(unit, "position", next.id);
    focus();
  }

  return (
    <main
      ref={motionRef}
      data-academy-mobile
      data-campus-motion
      className="min-h-dvh bg-background text-foreground"
    >
      <header data-campus-masthead className="border-b border-border">
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
          <p className="text-sm text-muted-foreground">Academia de Oratoria Fernando Zea</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl">{continuousTitle}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {!locked && (
              <Button asChild variant="outline">
                <Link to="/academia/campus" search={{}}>
                  Campus de certámenes
                </Link>
              </Button>
            )}
            <Button
              variant={inSpace ? "outline" : "default"}
              disabled={locked}
              aria-pressed={inSpace}
              onClick={() => openSpace(inSpace ? null : "hub")}
            >
              {inSpace ? <ArrowLeft aria-hidden="true" /> : <LayoutGrid aria-hidden="true" />}
              {inSpace ? "Volver al entrenamiento" : "Espacios de entrenamiento"}
            </Button>
            {space !== null && space !== "hub" && (
              <Button variant="outline" disabled={locked} onClick={() => openSpace("hub")}>
                <LayoutGrid aria-hidden="true" />
                Todos los espacios
              </Button>
            )}
            <Button
              variant="outline"
              disabled={locked || saving === "saving"}
              onClick={() => {
                if (
                  !labPending ||
                  window.confirm("¿Cerrar sesión con cambios pendientes en la Videoteca?")
                )
                  onLogout();
              }}
            >
              Cerrar sesión
            </Button>
            <Button
              variant="outline"
              disabled={locked}
              aria-controls="continuo-temario"
              aria-expanded={index}
              hidden={inSpace}
              className="lg:hidden"
              onClick={() => setIndex(!index)}
            >
              {index ? "Cerrar temario" : "Abrir temario"}
            </Button>
          </div>
        </div>
      </header>
      {space === "hub" && (
        <SpacesHub
          onOpen={(next, tab) => openSpace(next, tab)}
          locked={{
            simulador: "Incluido en los cursos de 12 clases",
            ...(voiceReady(spaceUnits) ? {} : { voz: "No disponible por ahora" }),
            ...(repertoireReady(spaceUnits) ? {} : { repertorio: "No disponible por ahora" }),
          }}
          counts={{
            repertorio:
              savedResources === 1 ? "1 recurso guardado" : `${savedResources} recursos guardados`,
          }}
        />
      )}
      {space === "voz" && (
        <VoiceStudio
          initialTab={spaceTab as VoiceTab | undefined}
          units={spaceUnits}
          answers={answers}
          onAnswer={spaceAnswer}
          preview={false}
          accountId={accountId}
          onDraftChange={setLocked}
        />
      )}
      {space === "repertorio" && (
        <RepertoireSpace
          initialTab={spaceTab as RepertoireTab | undefined}
          units={spaceUnits}
          answers={answers}
          onAnswer={spaceAnswer}
          preview={false}
          accountId={accountId}
          onDraftChange={setLocked}
          onOpenLab={() => openSpace("retorica")}
        />
      )}
      {showLab && <OratoryLab onPending={setLabPending} />}
      {space === "retorica" && (
        <Suspense
          fallback={
            <p className="px-6 py-16 text-center text-slate-300">
              Abriendo el Laboratorio de Retórica…
            </p>
          }
        >
          <RhetoricLab />
        </Suspense>
      )}
      <div hidden={inSpace} className="mx-auto grid max-w-7xl lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav
          id="continuo-temario"
          aria-label="Temario de entrenamiento continuo"
          className={`${index ? "block" : "hidden"} border-b border-border p-5 lg:block lg:border-r lg:border-b-0`}
        >
          {cycle && (
            <p className="mb-4 text-sm font-semibold">
              Clase de la semana: <span className="font-normal">{active?.title}</span>
            </p>
          )}
          {course.cycles.map((item) => (
            <details key={item.id} open={item.id === cycle?.id || undefined} className="mb-4">
              <summary className="cursor-pointer font-display">{item.title}</summary>
              <ul className="mt-2 space-y-1">
                {item.sessions.map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      disabled={locked || !entry.slides}
                      aria-current={entry.id === session?.id ? "step" : undefined}
                      onClick={() => openSession(entry.id)}
                      className="w-full rounded px-2 py-2 text-left text-sm aria-[current=step]:bg-accent disabled:text-muted-foreground"
                    >
                      Semana {entry.week} · {entry.title}
                      {!entry.slides && (
                        <span className="block text-xs">
                          Disponible{" "}
                          {new Intl.DateTimeFormat("es", {
                            day: "numeric",
                            month: "short",
                            timeZone: "UTC",
                          }).format(new Date(entry.opensAt))}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
        <div className="min-w-0 px-4 py-8 sm:px-8">
          {activity && slide && session && cycle ? (
            <article
              data-campus-panel
              data-campus-stage
              className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950 text-slate-100"
            >
              <header className="border-b border-slate-700 bg-slate-900 px-5 py-5 sm:px-9">
                <p className="text-sm text-sky-200">
                  {cycle.title} · Semana {session.week}
                </p>
                <h2 className="mt-2 font-display text-2xl">{session.title}</h2>
                <p className="mt-1 text-sm text-slate-300">{cycle.result}</p>
                <details className="mt-2 text-sm text-slate-300">
                  <summary className="cursor-pointer">Distribución de la sesión</summary>
                  <p className="mt-1">
                    <strong>Zoom en vivo · 60 min.</strong> Activación 8 min · Demostración 8 min ·
                    Preparación 12 min · Práctica 25 min · Bitácora 7 min.
                  </p>
                  <p className="mt-1">
                    <strong>Presencial · 75 min.</strong> Activación 10 min · Demostración 10 min ·
                    Preparación 15 min · Práctica 30 min · Bitácora 10 min.
                  </p>
                </details>
                <p role="status" className="mt-2 text-sm">
                  Diapositiva {position + 1} de {slides.length}
                </p>
                <progress
                  className="campus-stage-progress w-full max-w-xs accent-sky-300"
                  value={position + 1}
                  max={slides.length}
                  aria-label="Progreso de la clase"
                />
              </header>
              <div className="flex justify-between gap-2 border-b border-slate-700 px-5 py-3 sm:px-9">
                <Button
                  variant="outline"
                  disabled={locked || position === 0}
                  onClick={() => move(-1)}
                >
                  Anterior
                </Button>
                <Button disabled={locked || position === slides.length - 1} onClick={() => move(1)}>
                  Siguiente
                </Button>
              </div>
              <div
                key={`${unit}:${slide.id}`}
                data-campus-slide={direction}
                className="space-y-5 px-5 py-7 sm:px-9"
              >
                <h3 ref={heading} tabIndex={-1} className="font-display text-3xl text-sky-200">
                  {slide.title}
                </h3>
                {slide.variants && (
                  <>
                    <p className="text-slate-200">{slide.text}</p>
                    <fieldset className="flex flex-wrap gap-2" disabled={locked}>
                      <legend className="mb-2 text-sm">Elige la variante para esta práctica</legend>
                      {practiceLevels.map((name, i) => (
                        <Button
                          key={name}
                          aria-pressed={i === level}
                          variant={i === level ? "default" : "outline"}
                          onClick={() => saveAnswer(unit, levelKey, name)}
                        >
                          {name}
                        </Button>
                      ))}
                    </fieldset>
                  </>
                )}
                <GuidedActivity
                  key={activity.id}
                  activity={activity}
                  unitId={unit}
                  lesson={session.week}
                  preview={false}
                  accountId={accountId}
                  localPractice
                  answers={answers}
                  onDraftChange={setLocked}
                  availableReferences={noIndexedReferences}
                  onSave={retry}
                  onAnswer={(key, value) => saveAnswer(unit, key.slice(unit.length + 1), value)}
                />
              </div>
              <footer className="border-t border-slate-700 px-5 py-4 text-sm sm:px-9">
                <p role="status">
                  {saving === "saving"
                    ? "Guardando…"
                    : saving === "saved"
                      ? "Respuestas guardadas"
                      : saving === "error"
                        ? storageFailed
                          ? "No se pudo guardar en el navegador. Mantén la página abierta y reintenta."
                          : "Guardado pendiente. Tus respuestas siguen en este navegador."
                        : "Tus respuestas escritas se sincronizan con tu cuenta."}
                </p>
                {saving === "error" && (
                  <Button className="mt-3" variant="outline" onClick={retry}>
                    Reintentar
                  </Button>
                )}
              </footer>
            </article>
          ) : (
            <p role="status">
              Tu inscripción está activa. La primera sesión se mostrará cuando abra su material.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
