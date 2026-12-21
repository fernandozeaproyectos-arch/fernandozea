import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReadingText } from "./ReadingText";
import type { CourseUnit } from "./types";
import {
  annexSections,
  newEntryId,
  savedEntries,
  scoreAverage,
  voiceGuide,
  type VoiceExercise,
  type VoiceTopic,
} from "./annex-tools";

const card = "rounded-2xl border border-slate-600/80 bg-slate-950/70 p-4 sm:p-6";
const chip =
  "shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300";
const chipOn = "border-amber-300 bg-amber-300 text-slate-950";
const chipOff = "border-slate-600 bg-slate-900 text-slate-200 hover:border-sky-300";

const today = () => new Date().toLocaleDateString("en-CA");
const shortDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short" });

function beep(high = false) {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = high ? 880 : 520;
    gain.gain.setValueAtTime(0.15, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);
    tone.connect(gain).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + 0.31);
    tone.onended = () => void context.close();
  } catch {
    // Sound is optional.
  }
}

type DoneEntry = { date: string };
type RoutineEntry = { date: string; steps: number[]; note?: string };
type ChallengeState = { start: string };
type Evaluation = { date: string; scores: Record<string, number> };

type Props = {
  unit: CourseUnit;
  answers: Record<string, string>;
  onAnswer: (key: string, value: string) => void;
  onOpenUnit?: (id: string) => void;
  recorder: ReactNode;
};

const TABS = ["Aprende", "Ejercicios", "Rutina diaria", "Situaciones", "Autoevaluación"] as const;
type Tab = (typeof TABS)[number];

/** Anexo K: how the voice works, ten exercises, a 10-minute routine, a 21-day challenge and a self-assessment. */
export function VoiceTool({ unit, answers, onAnswer, onOpenUnit, recorder }: Props) {
  const data = useMemo(() => voiceGuide(annexSections(unit)), [unit]);
  const [tab, setTab] = useState<Tab>("Aprende");
  const done = savedEntries<DoneEntry>(answers, unit.id, "x");
  const routineLog = savedEntries<RoutineEntry>(answers, unit.id, "rut").sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const evaluations = savedEntries<Evaluation>(answers, unit.id, "ev").sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  );
  const challengeRaw = answers[`${unit.id}:reto`];
  let challenge: ChallengeState | undefined;
  try {
    challenge = challengeRaw ? (JSON.parse(challengeRaw) as ChallengeState) : undefined;
  } catch {
    challenge = undefined;
  }
  const fullDays = routineLog.filter(({ steps }) => steps.length >= data.routine.length);
  const challengeDays = challenge
    ? new Set(fullDays.filter(({ date }) => date >= challenge.start).map(({ date }) => date)).size
    : 0;

  const stats = [
    { label: "Ejercicios", value: `${done.length}/${data.exercises.length}` },
    {
      label: challenge ? "Reto" : "Rutinas",
      value: challenge
        ? `${Math.min(challengeDays, data.challenge.days)}/${data.challenge.days} días`
        : String(fullDays.length),
    },
    {
      label: "Evaluación",
      value: evaluations.length
        ? `${evaluations.length} · ${scoreAverage(evaluations.at(-1)!.scores)}/10`
        : "0",
    },
  ];

  return (
    <div className="space-y-5">
      {data.intro.slice(0, 1).map((text) => (
        <p key={text} className="text-lg text-slate-100 sm:text-xl">
          <ReadingText text={text} />
        </p>
      ))}

      <dl className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Tu avance">
        {stats.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 text-center"
          >
            <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
              {label}
            </dt>
            <dd className="mt-1 font-display text-lg tabular-nums text-amber-200 sm:text-2xl">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Secciones de Voz con presencia"
      >
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={item === tab}
            className={`${chip} ${item === tab ? chipOn : chipOff}`}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Aprende" && (
        <div className="space-y-4">
          {data.safety.length > 0 && <Safety items={data.safety} />}
          <VoiceDiagram />
          <Accordion items={data.concepts} />
          {data.daily.length > 0 && (
            <section className={`${card} space-y-4`}>
              <h3 className="font-display text-xl text-amber-200">En tu día</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {data.daily.map((topic) => (
                  <div key={topic.name} className="space-y-2">
                    <p className="font-semibold text-sky-200">{topic.name}</p>
                    {topic.paragraphs.map((text) => (
                      <p key={text} className="pl-1 text-slate-100">
                        <ReadingText text={text} />
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {tab === "Ejercicios" && (
        <div className="space-y-3">
          <p className="text-slate-300">
            Elige cualquier ejercicio, en el orden que quieras. Toca una tarjeta para abrirla.
          </p>
          {data.exercises.map((exercise, index) => (
            <ExerciseCard
              key={exercise.id}
              number={index + 1}
              exercise={exercise}
              done={done.find(({ id }) => id === exercise.id)?.date}
              onDone={(value) =>
                onAnswer(
                  `${unit.id}:x-${exercise.id}`,
                  value ? JSON.stringify({ date: today() }) : "",
                )
              }
              onOpenUnit={onOpenUnit}
            />
          ))}
        </div>
      )}

      {tab === "Rutina diaria" && (
        <Routine
          title={data.routineTitle}
          steps={data.routine}
          log={routineLog}
          challengeText={data.challenge.paragraphs}
          challengeDays={data.challenge.days}
          challenge={challenge}
          challengeDone={challengeDays}
          fullDates={new Set(fullDays.map(({ date }) => date))}
          onSave={(entry) => onAnswer(`${unit.id}:rut-${entry.date}`, JSON.stringify(entry))}
          onChallenge={(state) => onAnswer(`${unit.id}:reto`, state ? JSON.stringify(state) : "")}
        />
      )}

      {tab === "Situaciones" && (
        <div className="space-y-3">
          <p className="text-slate-300">¿Qué te pasa al hablar? Abre la situación y aplica.</p>
          <Accordion items={data.situations} prefix="Si " />
        </div>
      )}

      {tab === "Autoevaluación" && (
        <SelfAssessment
          aspects={data.aspects}
          tip={data.evaluationTip}
          evaluations={evaluations}
          recorder={recorder}
          onSave={(scores) =>
            onAnswer(`${unit.id}:ev-${newEntryId()}`, JSON.stringify({ date: today(), scores }))
          }
        />
      )}

      <section className={`${card} text-sm text-slate-300`}>
        {data.guide.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="font-semibold text-slate-200">{section.title}</p>
            {section.paragraphs.map((text) => (
              <p key={text}>
                <ReadingText text={text} />
              </p>
            ))}
          </div>
        ))}
      </section>
    </div>
  );
}

function Safety({ items }: { items: string[] }) {
  return (
    <section className="rounded-2xl border border-amber-300/40 bg-amber-300/5 p-4 sm:p-5">
      <p className="flex items-center gap-2 font-display text-lg text-amber-200">
        <AlertTriangle aria-hidden="true" className="size-5" /> Antes de empezar
      </p>
      <ul className="mt-3 space-y-1.5 text-slate-100">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true" className="text-amber-300">
              •
            </span>
            <span>
              <ReadingText text={item} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Accordion({ items, prefix = "" }: { items: VoiceTopic[]; prefix?: string }) {
  const [open, setOpen] = useState<string>("");
  return (
    <div className="space-y-2">
      {items.map((topic) => {
        const expanded = open === topic.name;
        return (
          <section
            key={topic.name}
            className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950/60"
          >
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? "" : topic.name)}
              className="flex w-full items-center justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300"
            >
              <span className="font-display text-lg text-slate-50">
                {prefix}
                {prefix ? topic.name.charAt(0).toLowerCase() + topic.name.slice(1) : topic.name}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`size-5 shrink-0 text-sky-300 transition-transform ${expanded ? "rotate-180" : ""}`}
              />
            </button>
            {expanded && (
              <div className="space-y-2.5 border-t border-slate-800 px-4 pb-4 pt-3 text-base text-slate-100 sm:text-lg">
                {topic.paragraphs.map((text) => (
                  <p key={text} className={text.startsWith("•") ? "pl-2" : undefined}>
                    <ReadingText text={text} />
                  </p>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function useCountdown(seconds: number, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setLeft((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (running && left <= 0) {
      setRunning(false);
      beep(true);
      end.current();
    }
  }, [left, running]);
  return {
    left: Math.max(0, left),
    running,
    start: () => {
      if (left <= 0) setLeft(seconds);
      setRunning(true);
      beep();
    },
    pause: () => setRunning(false),
    reset: (value = seconds) => {
      setRunning(false);
      setLeft(value);
    },
  };
}

const clock = (value: number) =>
  `${Math.floor(value / 60)}:${String(Math.max(0, value) % 60).padStart(2, "0")}`;

function ExerciseCard({
  number,
  exercise,
  done,
  onDone,
  onOpenUnit,
}: {
  number: number;
  exercise: VoiceExercise;
  done?: string;
  onDone: (value: boolean) => void;
  onOpenUnit?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const timer = useCountdown(exercise.minutes * 60, () => undefined);
  return (
    <section
      className={`overflow-hidden rounded-2xl border bg-slate-950/60 ${done ? "border-emerald-400/40" : "border-slate-700"}`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300"
      >
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-emerald-400 text-slate-950" : "bg-slate-800 text-slate-200"}`}
        >
          {done ? <Check aria-label="practicado" className="size-4" /> : number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg text-slate-50">{exercise.name}</span>
          <span className="block text-sm text-slate-400">
            {exercise.minutes} min
            {done ? ` · practicado el ${shortDate(done)}` : ""}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-5 shrink-0 text-sky-300 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="space-y-4 border-t border-slate-800 p-4 text-slate-100">
          <Row label="Objetivo">{exercise.goal}</Row>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-amber-200">
              Paso a paso
            </p>
            <ol className="mt-2 space-y-2">
              {exercise.steps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sky-300 text-xs font-bold text-slate-950">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <ReadingText text={step} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
          {exercise.goTo && onOpenUnit && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenUnit(exercise.goTo!)}
              className="text-slate-100"
            >
              Ir al Anexo J · Dicción y trabalenguas <ArrowRight aria-hidden="true" />
            </Button>
          )}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
            <span className="font-display text-2xl tabular-nums text-amber-200">
              {clock(timer.left)}
            </span>
            {timer.running ? (
              <Button
                type="button"
                variant="outline"
                onClick={timer.pause}
                className="text-slate-100"
              >
                <Pause aria-hidden="true" /> Pausa
              </Button>
            ) : (
              <Button type="button" onClick={timer.start}>
                <Play aria-hidden="true" /> Iniciar
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={() => timer.reset()}
              className="text-slate-300"
            >
              <RotateCcw aria-hidden="true" /> Reiniciar
            </Button>
            <span className="text-sm text-slate-400">Temporizador opcional</span>
          </div>
          {exercise.example && <Row label="Ejemplo">{exercise.example}</Row>}
          {exercise.mistakes.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-amber-200">
                Errores frecuentes
              </p>
              <ul className="mt-1.5 space-y-1">
                {exercise.mistakes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-rose-300">
                      ×
                    </span>
                    <span>
                      <ReadingText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {exercise.method && (
            <div className="rounded-xl border border-amber-300/30 bg-amber-300/5 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-amber-200">
                Recomendación del Método Fernando Zea
              </p>
              <p className="mt-1">
                <ReadingText text={exercise.method} />
              </p>
            </div>
          )}
          {exercise.check && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-emerald-300">
                Lo estás haciendo bien si…
              </p>
              <p className="mt-1">
                <ReadingText text={exercise.check} />
              </p>
            </div>
          )}
          {exercise.demo && <Demo url={exercise.demo} />}
          <Button
            type="button"
            variant={done ? "outline" : "default"}
            onClick={() => onDone(!done)}
            className={done ? "text-slate-100" : undefined}
          >
            <Check aria-hidden="true" />
            {done ? "Quitar marca de practicado" : "Marcar como practicado"}
          </Button>
        </div>
      )}
    </section>
  );
}

function Row({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-amber-200">{label}</p>
      <p className="mt-1">
        <ReadingText text={children} />
      </p>
    </div>
  );
}

/** A demonstration the administrator can add later: an audio or video file, or a link. */
function Demo({ url }: { url: string }) {
  if (/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(url))
    return <audio controls src={url} className="w-full" aria-label="Demostración en audio" />;
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url))
    return (
      <video controls playsInline src={url} className="w-full max-w-xl rounded-lg">
        <track kind="captions" />
      </video>
    );
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 text-sky-300 underline underline-offset-2"
    >
      Ver la demostración <ArrowRight aria-hidden="true" className="size-4" />
    </a>
  );
}

function Routine({
  title,
  steps,
  log,
  challengeText,
  challengeDays,
  challenge,
  challengeDone,
  fullDates,
  onSave,
  onChallenge,
}: {
  title: string;
  steps: { name: string; minutes: number; text: string }[];
  log: (RoutineEntry & { id: string })[];
  challengeText: string[];
  challengeDays: number;
  challenge?: ChallengeState;
  challengeDone: number;
  fullDates: Set<string>;
  onSave: (entry: RoutineEntry) => void;
  onChallenge: (state?: ChallengeState) => void;
}) {
  const saved = log.find(({ date }) => date === today());
  const [checked, setChecked] = useState<number[]>(saved?.steps ?? []);
  const [note, setNote] = useState(saved?.note ?? "");
  const [current, setCurrent] = useState(-1);
  const [flash, setFlash] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const step = steps[current];
  const timer = useCountdown((step?.minutes ?? 2) * 60, advance);

  function advance() {
    if (current < 0) return;
    setChecked((list) => (list.includes(current) ? list : [...list, current]));
    if (current < steps.length - 1) setCurrent(current + 1);
    else setCurrent(-1);
  }

  useEffect(() => {
    if (current >= 0) {
      timer.reset((steps[current]?.minutes ?? 2) * 60);
      timer.start();
    } else timer.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  function toggle(index: number) {
    setChecked((list) =>
      list.includes(index) ? list.filter((item) => item !== index) : [...list, index],
    );
  }

  function save() {
    onSave({ date: today(), steps: [...checked].sort(), note: note.trim() || undefined });
    setFlash(true);
    window.setTimeout(() => setFlash(false), 2500);
  }

  const total = steps.reduce((sum, item) => sum + item.minutes, 0);
  const complete = checked.length >= steps.length;

  return (
    <div className="space-y-4">
      <section className={`${card} space-y-4`} aria-label="Rutina diaria">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl text-amber-200">
            Rutina · {title || `${total} minutos al día`}
          </h3>
          {current < 0 ? (
            <Button type="button" onClick={() => setCurrent(0)}>
              <Play aria-hidden="true" /> Empezar rutina guiada
            </Button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={timer.running ? timer.pause : timer.start}
                className="text-slate-100"
              >
                {timer.running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                {timer.running ? "Pausa" : "Seguir"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  beep(true);
                  advance();
                }}
                className="text-slate-100"
              >
                <SkipForward aria-hidden="true" /> Siguiente ejercicio
              </Button>
            </div>
          )}
        </div>
        {step && (
          <div className="rounded-2xl border border-amber-300/40 bg-gradient-to-br from-slate-900 to-slate-950 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-200">
              Ejercicio {current + 1} de {steps.length} · {clock(timer.left)}
            </p>
            <p className="mt-2 font-display text-2xl text-slate-50">{step.name}</p>
            <p className="mt-2 text-lg text-slate-100">{step.text}</p>
          </div>
        )}
        <ul className="space-y-2">
          {steps.map((item, index) => (
            <li key={item.name}>
              <label className="flex cursor-pointer gap-3 rounded-xl border border-slate-700 p-3 hover:border-sky-300/60">
                <input
                  type="checkbox"
                  checked={checked.includes(index)}
                  onChange={() => toggle(index)}
                  className="mt-1 size-5 shrink-0 accent-emerald-400"
                />
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-50">
                    {item.name}{" "}
                    <span className="font-normal text-slate-400">· {item.minutes} min</span>
                  </span>
                  <span className="block text-sm text-slate-300">{item.text}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-sky-200">
            ¿Cómo sentiste tu voz hoy? (opcional)
          </span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            maxLength={280}
            className="w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-slate-100"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={save} disabled={!checked.length}>
            <Check aria-hidden="true" /> Guardar mi práctica de hoy
          </Button>
          <span className="text-sm text-slate-300">
            {checked.length}/{steps.length} ejercicios
            {complete ? " · rutina completa" : ""}
          </span>
          {flash && <span className="text-sm text-emerald-300">Guardado.</span>}
        </div>
      </section>

      <section className={`${card} space-y-4`} aria-label="Reto de 21 días">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl text-amber-200">Reto de {challengeDays} días</h3>
          {challenge ? (
            confirmReset ? (
              <span className="flex flex-wrap items-center gap-2 text-sm text-slate-200">
                ¿Reiniciar el conteo desde hoy?
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    onChallenge({ start: today() });
                    setConfirmReset(false);
                  }}
                >
                  Sí, reiniciar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-slate-300"
                  onClick={() => setConfirmReset(false)}
                >
                  No
                </Button>
              </span>
            ) : (
              <Button
                type="button"
                variant="ghost"
                className="text-slate-300"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw aria-hidden="true" /> Empezar de nuevo
              </Button>
            )
          ) : (
            <Button type="button" onClick={() => onChallenge({ start: today() })}>
              Acepto el reto
            </Button>
          )}
        </div>
        {challengeText.map((text) => (
          <p key={text} className="text-slate-200">
            <ReadingText text={text} />
          </p>
        ))}
        {challenge && (
          <div className="space-y-2">
            <p className="text-slate-100">
              Empezaste el {shortDate(challenge.start)}:{" "}
              <b className="text-amber-200">
                {Math.min(challengeDone, challengeDays)} de {challengeDays}
              </b>{" "}
              días con la rutina completa.
            </p>
            <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
              {Array.from({ length: challengeDays }, (_, index) => (
                <span
                  key={index}
                  className={`h-3 rounded-full ${index < challengeDone ? "bg-amber-300" : "bg-slate-800"}`}
                />
              ))}
            </div>
            {challengeDone >= challengeDays && (
              <p className="text-emerald-300">
                ¡Completaste el reto! Repite tu autoevaluación y tu video de 60 segundos para
                comparar.
              </p>
            )}
          </div>
        )}
      </section>

      {log.length > 0 && (
        <section className={`${card} space-y-3`} aria-label="Mi registro de práctica">
          <h3 className="font-display text-xl text-amber-200">Mi registro de práctica</h3>
          <ul className="divide-y divide-slate-800">
            {log.slice(0, 14).map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
                <span className="w-20 shrink-0 font-semibold text-slate-100">
                  {shortDate(entry.date)}
                </span>
                <span className={fullDates.has(entry.date) ? "text-emerald-300" : "text-slate-300"}>
                  {entry.steps.length}/{steps.length} ejercicios
                </span>
                {entry.note && <span className="w-full text-sm text-slate-400">{entry.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SelfAssessment({
  aspects,
  tip,
  evaluations,
  recorder,
  onSave,
}: {
  aspects: string[];
  tip: string[];
  evaluations: (Evaluation & { id: string })[];
  recorder: ReactNode;
  onSave: (scores: Record<string, number>) => void;
}) {
  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(aspects.map((aspect) => [aspect, 5])),
  );
  const [flash, setFlash] = useState(false);
  const first = evaluations[0];
  const last = evaluations.at(-1);

  return (
    <div className="space-y-4">
      <section className={`${card} space-y-4`} aria-label="Nueva autoevaluación">
        <h3 className="font-display text-xl text-amber-200">
          {evaluations.length ? "Nueva autoevaluación" : "Tu autoevaluación inicial"}
        </h3>
        {tip.map((text) => (
          <p key={text} className="text-slate-200">
            <ReadingText text={text} />
          </p>
        ))}
        <div className="space-y-4">
          {aspects.map((aspect) => (
            <label key={aspect} className="block space-y-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-slate-50">{aspect}</span>
                <span className="font-display text-xl tabular-nums text-amber-200">
                  {scores[aspect]}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={scores[aspect]}
                onChange={(event) => setScores({ ...scores, [aspect]: Number(event.target.value) })}
                className="w-full accent-amber-300"
              />
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={() => {
              onSave(scores);
              setFlash(true);
              window.setTimeout(() => setFlash(false), 2500);
            }}
          >
            <Check aria-hidden="true" /> Guardar autoevaluación
          </Button>
          <span className="text-sm text-slate-300">Promedio: {scoreAverage(scores)}/10</span>
          {flash && <span className="text-sm text-emerald-300">Guardada.</span>}
        </div>
      </section>

      <section className={`${card} space-y-3`} aria-label="Video de 60 segundos">
        <h3 className="font-display text-xl text-amber-200">Tu video de 60 segundos</h3>
        <p className="text-slate-200">
          Preséntate durante un minuto: quién eres, a qué te dedicas y qué quieres lograr con tu
          voz. Grábalo al empezar y repítelo al terminar tu entrenamiento.
        </p>
        {recorder}
      </section>

      {first && last && (
        <section className={`${card} space-y-4`} aria-label="Tu evolución">
          <h3 className="font-display text-xl text-amber-200">Tu evolución</h3>
          {evaluations.length === 1 ? (
            <p className="text-slate-200">
              Guardaste tu evaluación inicial el {shortDate(first.date)}. Cuando guardes otra, aquí
              verás la comparación.
            </p>
          ) : (
            <>
              <p className="text-slate-200">
                Inicial ({shortDate(first.date)}): <b>{scoreAverage(first.scores)}</b> · Última (
                {shortDate(last.date)}):{" "}
                <b className="text-amber-200">{scoreAverage(last.scores)}</b>
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-4 rounded-full bg-slate-500" /> Inicial
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-4 rounded-full bg-amber-300" /> Última
                </span>
              </div>
              <ul className="space-y-3">
                {aspects.map((aspect) => {
                  const before = first.scores[aspect] ?? 0;
                  const after = last.scores[aspect] ?? 0;
                  const delta = after - before;
                  return (
                    <li key={aspect} className="space-y-1">
                      <span className="flex justify-between text-sm">
                        <span className="text-slate-100">{aspect}</span>
                        <span
                          className={
                            delta > 0
                              ? "text-emerald-300"
                              : delta < 0
                                ? "text-rose-300"
                                : "text-slate-400"
                          }
                        >
                          {before} → {after}
                          {delta ? ` (${delta > 0 ? "+" : ""}${delta})` : ""}
                        </span>
                      </span>
                      <span className="block h-1.5 rounded-full bg-slate-800">
                        <span
                          className="block h-full rounded-full bg-slate-500"
                          style={{ width: `${before * 10}%` }}
                        />
                      </span>
                      <span className="block h-1.5 rounded-full bg-slate-800">
                        <span
                          className="block h-full rounded-full bg-amber-300"
                          style={{ width: `${after * 10}%` }}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Trend evaluations={evaluations} />
            </>
          )}
        </section>
      )}
    </div>
  );
}

/** Average of every self-assessment over time. */
function Trend({ evaluations }: { evaluations: Evaluation[] }) {
  const points = evaluations.map(({ scores }) => scoreAverage(scores));
  const width = 300;
  const height = 80;
  const x = (index: number) =>
    points.length === 1 ? width / 2 : 12 + (index * (width - 24)) / (points.length - 1);
  const y = (value: number) => height - 10 - ((value - 1) / 9) * (height - 20);
  return (
    <figure className="space-y-1">
      <figcaption className="text-sm text-slate-400">Promedio en cada autoevaluación</figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full"
        role="img"
        aria-label={`Promedios: ${points.join(", ")}`}
      >
        <line
          x1="0"
          x2={width}
          y1={y(5.5)}
          y2={y(5.5)}
          stroke="rgb(51 65 85)"
          strokeDasharray="4 4"
        />
        <polyline
          fill="none"
          stroke="rgb(252 211 77)"
          strokeWidth="2.5"
          points={points.map((value, index) => `${x(index)},${y(value)}`).join(" ")}
        />
        {points.map((value, index) => (
          <circle key={index} cx={x(index)} cy={y(value)} r="4" fill="rgb(252 211 77)" />
        ))}
      </svg>
    </figure>
  );
}

/** Schematic of the voice: breath (lungs and diaphragm), source (vocal folds) and resonance. */
function VoiceDiagram() {
  const [inhale, setInhale] = useState(true);
  // The diaphragm is a dome under the lungs; it flattens and descends when breathing in.
  const dome = inhale ? "M70 300 Q160 292 250 300" : "M70 300 Q160 240 250 300";
  const lungBottom = inhale ? 296 : 268;
  return (
    <section className={`${card} space-y-4`} aria-label="Cómo funciona tu voz">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl text-amber-200">Tu voz, en tres partes</h3>
        <div className="flex gap-2" role="group" aria-label="Fase de la respiración">
          {[
            [true, "Inhalas"],
            [false, "Exhalas y hablas"],
          ].map(([value, label]) => (
            <button
              key={String(label)}
              type="button"
              aria-pressed={inhale === value}
              onClick={() => setInhale(value as boolean)}
              className={`${chip} ${inhale === value ? chipOn : chipOff}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,18rem)_1fr]">
        <svg
          viewBox="40 0 330 340"
          className="mx-auto w-full max-w-[18rem]"
          role="img"
          aria-label={
            inhale
              ? "Al inhalar, el diafragma desciende y se aplana, y los pulmones se llenan de aire."
              : "Al exhalar, el diafragma sube, el aire pasa por las cuerdas vocales y la voz resuena en la garganta, la boca y la nariz."
          }
        >
          {/* Head and vocal tract */}
          <path
            d="M120 18 Q160 0 200 18 Q214 46 206 74 Q200 92 184 98 L184 118 L136 118 L136 98 Q120 92 114 74 Q106 46 120 18Z"
            fill="rgb(30 41 59)"
            stroke="rgb(100 116 139)"
          />
          <path
            d="M142 48 Q160 40 178 48"
            stroke="rgb(196 181 253)"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M140 76 Q160 86 180 76"
            stroke="rgb(196 181 253)"
            strokeWidth="2.5"
            fill="none"
          />
          {/* Trachea and larynx */}
          <rect
            x="150"
            y="118"
            width="20"
            height="66"
            rx="6"
            fill="rgb(30 41 59)"
            stroke="rgb(100 116 139)"
          />
          <rect
            x="144"
            y="122"
            width="32"
            height="20"
            rx="6"
            fill="rgb(51 65 85)"
            stroke="rgb(252 211 77)"
          />
          <path
            d="M151 132 L158 132 M162 132 L169 132"
            stroke="rgb(252 211 77)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Bronchi */}
          <path
            d="M160 184 L128 206 M160 184 L192 206"
            stroke="rgb(100 116 139)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Ribcage outline */}
          <path
            d="M70 170 Q72 250 76 300 M250 170 Q248 250 244 300"
            stroke="rgb(71 85 105)"
            strokeWidth="2"
            fill="none"
            strokeDasharray="3 5"
          />
          {/* Lungs */}
          <path
            d={`M150 190 Q110 176 96 210 Q84 250 88 ${lungBottom} Q120 ${lungBottom + 4} 148 ${lungBottom - 6} Z`}
            fill="rgb(56 189 248 / 0.22)"
            stroke="rgb(56 189 248)"
            style={{ transition: "d 0.9s ease" }}
          />
          <path
            d={`M170 190 Q210 176 224 210 Q236 250 232 ${lungBottom} Q200 ${lungBottom + 4} 172 ${lungBottom - 6} Z`}
            fill="rgb(56 189 248 / 0.22)"
            stroke="rgb(56 189 248)"
            style={{ transition: "d 0.9s ease" }}
          />
          {/* Diaphragm */}
          <path
            d={dome}
            stroke="rgb(251 113 133)"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            style={{ transition: "d 0.9s ease" }}
          />
          {/* Labels */}
          <g fontSize="11" fill="rgb(203 213 225)" fontFamily="inherit">
            <path d="M206 52 L236 40" stroke="rgb(100 116 139)" />
            <text x="238" y="38">
              Nariz
            </text>
            <path d="M206 80 L236 74" stroke="rgb(100 116 139)" />
            <text x="238" y="77">
              Boca
            </text>
            <path d="M176 132 L236 124" stroke="rgb(100 116 139)" />
            <text x="238" y="122" fill="rgb(252 211 77)">
              Laringe
            </text>
            <text x="238" y="135" fill="rgb(252 211 77)">
              (cuerdas vocales)
            </text>
            <path d="M226 236 L262 236" stroke="rgb(100 116 139)" />
            <text x="264" y="240">
              Pulmones
            </text>
            <path d="M240 302 L262 314" stroke="rgb(100 116 139)" />
            <text x="264" y="318" fill="rgb(251 113 133)">
              Diafragma
            </text>
          </g>
          {/* Air flow */}
          {!inhale && (
            <g stroke="rgb(252 211 77)" strokeWidth="2" fill="rgb(252 211 77)">
              <path d="M160 176 L160 146" />
              <path d="M155 152 L160 144 L165 152Z" />
              <path d="M160 112 L160 92" />
              <path d="M155 98 L160 90 L165 98Z" />
            </g>
          )}
          {inhale && (
            <g stroke="rgb(125 211 252)" strokeWidth="2" fill="rgb(125 211 252)">
              <path d="M110 316 L110 330 M210 316 L210 330" />
              <path d="M105 324 L110 332 L115 324Z" />
              <path d="M205 324 L210 332 L215 324Z" />
            </g>
          )}
        </svg>
        <ol className="space-y-3">
          <li className="rounded-xl border border-sky-400/30 bg-sky-400/5 p-3">
            <p className="font-semibold text-sky-200">1 · Energía: la respiración</p>
            <p className="text-sm text-slate-200">
              {inhale
                ? "Al inhalar, el diafragma (en rosa) desciende y se aplana: los pulmones se expanden y las costillas inferiores se abren."
                : "Al exhalar, el diafragma regresa hacia arriba y los músculos del abdomen y las costillas dosifican la salida del aire."}
            </p>
          </li>
          <li className="rounded-xl border border-amber-300/30 bg-amber-300/5 p-3">
            <p className="font-semibold text-amber-200">2 · Fuente: las cuerdas vocales</p>
            <p className="text-sm text-slate-200">
              En la laringe (en dorado), el aire hace vibrar las cuerdas vocales. Ahí nace el
              sonido; el diafragma no produce la voz.
            </p>
          </li>
          <li className="rounded-xl border border-violet-300/30 bg-violet-300/5 p-3">
            <p className="font-semibold text-violet-200">3 · Resonancia y palabras</p>
            <p className="text-sm text-slate-200">
              La garganta, la boca y la nariz amplifican el sonido; la lengua, los labios y la
              mandíbula lo convierten en palabras.
            </p>
          </li>
        </ol>
      </div>
      <p className="text-xs text-slate-500">Esquema simplificado con fines educativos.</p>
    </section>
  );
}
