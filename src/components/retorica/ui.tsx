import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Circle,
  Download,
  Lightbulb,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Video,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  categories,
  selfCriteria,
  selfScale,
  type CategoryId,
  type IdentifyItem,
  type PracticeItem,
} from "@/lib/rhetoric";
import { labAction, type RecordInput } from "@/lib/rhetoric-client";
import { useLab } from "./lab-context";

export const tone: Record<string, { text: string; bg: string; border: string; dot: string }> = {
  amber: {
    text: "text-amber-200",
    bg: "bg-amber-300/10",
    border: "border-amber-300/30",
    dot: "bg-amber-300",
  },
  rose: {
    text: "text-rose-200",
    bg: "bg-rose-300/10",
    border: "border-rose-300/30",
    dot: "bg-rose-300",
  },
  sky: {
    text: "text-sky-200",
    bg: "bg-sky-300/10",
    border: "border-sky-300/30",
    dot: "bg-sky-300",
  },
  emerald: {
    text: "text-emerald-200",
    bg: "bg-emerald-300/10",
    border: "border-emerald-300/30",
    dot: "bg-emerald-300",
  },
  violet: {
    text: "text-violet-200",
    bg: "bg-violet-300/10",
    border: "border-violet-300/30",
    dot: "bg-violet-300",
  },
  orange: {
    text: "text-orange-200",
    bg: "bg-orange-300/10",
    border: "border-orange-300/30",
    dot: "bg-orange-300",
  },
};
export const categoryTone = (category: CategoryId) => tone[categories[category].tone];

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-3xl border border-slate-700/70 bg-slate-950/80 p-5 shadow-xl sm:p-7 ${className}`}
    >
      {children}
    </section>
  );
}

export function Eyebrow({
  children,
  className = "text-amber-200",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${className}`}>{children}</p>
  );
}

export function ViewHeader({
  eyebrow,
  title,
  lead,
  back = { name: "home" },
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  back?: Parameters<ReturnType<typeof useLab>["go"]>[0] | null;
}) {
  const { go } = useLab();
  return (
    <header className="campus-rise space-y-3">
      {back && (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
          onClick={() => go(back)}
        >
          <ArrowLeft /> {back.name === "home" ? "Laboratorio" : "Volver"}
        </Button>
      )}
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-editorial text-[2rem] font-semibold leading-tight text-white sm:text-[2.6rem]">
        {title}
      </h2>
      {lead && (
        <p className="max-w-[68ch] text-base leading-relaxed text-slate-300 sm:text-lg">{lead}</p>
      )}
    </header>
  );
}

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-900 px-2.5 py-0.5 text-xs text-slate-200 ${className}`}
    >
      {children}
    </span>
  );
}

/** Seconds since the component mounted: the time spent on an exercise. */
export function useElapsed() {
  const started = useRef(Date.now());
  return () => Math.min(7200, Math.round((Date.now() - started.current) / 1000));
}

export const primary =
  "min-h-11 rounded-full bg-amber-300 px-5 font-semibold text-slate-950 hover:bg-amber-200 disabled:opacity-50";
export const secondary =
  "min-h-11 rounded-full border border-slate-600 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white";

// ——— Timer ———
type Phase = "ready" | "prep" | "speak" | "done";

export function useCountdown(prep: number, speak: number) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [left, setLeft] = useState(prep || speak);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((value) => {
        if (value > 1) return value - 1;
        if (phase === "prep") {
          setPhase("speak");
          return speak;
        }
        setPhase("done");
        setRunning(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, speak]);
  return {
    phase,
    left,
    running,
    total: phase === "prep" ? prep : speak,
    start() {
      if (phase === "ready") {
        setPhase(prep ? "prep" : "speak");
        setLeft(prep || speak);
      }
      setRunning(true);
    },
    pause: () => setRunning(false),
    skip() {
      if (phase === "prep") {
        setPhase("speak");
        setLeft(speak);
      } else if (phase === "speak") {
        setPhase("done");
        setRunning(false);
        setLeft(0);
      }
    },
    reset() {
      setRunning(false);
      setPhase("ready");
      setLeft(prep || speak);
    },
  };
}

export function TimerRing({ left, total, phase }: { left: number; total: number; phase: Phase }) {
  const ratio = total ? left / total : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const color =
    phase === "prep" ? "#7dd3fc" : left <= 10 && phase === "speak" ? "#fda4af" : "#fcd34d";
  const label = { ready: "Listo", prep: "Prepara", speak: "Habla", done: "Tiempo" }[phase];
  return (
    <div className="relative grid size-36 shrink-0 place-items-center" role="timer" aria-live="off">
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgb(51 65 85)" strokeWidth="6" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          style={{ transition: "stroke-dashoffset 1s linear, stroke 300ms" }}
        />
      </svg>
      <div className="text-center">
        <p className="font-editorial text-4xl font-semibold tabular-nums text-white">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </p>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</p>
      </div>
    </div>
  );
}

// ——— Local recorder: the take never leaves the device ———
export function LocalRecorder() {
  const [mode, setMode] = useState<"audio" | "video" | null>(null);
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const live = useRef<HTMLVideoElement>(null);
  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((track) => track.stop());
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function start(kind: "audio" | "video") {
    setError("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: kind === "video",
      });
      stream.current = media;
      if (kind === "video" && live.current) {
        live.current.srcObject = media;
        void live.current.play();
      }
      const chunks: Blob[] = [];
      const next = new MediaRecorder(media);
      next.ondataavailable = (event) => event.data.size && chunks.push(event.data);
      next.onstop = () => {
        media.getTracks().forEach((track) => track.stop());
        if (url) URL.revokeObjectURL(url);
        setUrl(URL.createObjectURL(new Blob(chunks, { type: next.mimeType })));
      };
      next.start();
      recorder.current = next;
      setMode(kind);
      setRecording(true);
    } catch {
      setError("No pudimos usar tu micrófono o cámara. Revisa los permisos del navegador.");
    }
  }
  function stop() {
    recorder.current?.stop();
    setRecording(false);
  }
  return (
    <div className="space-y-3 rounded-2xl border border-slate-700/70 bg-slate-900/50 p-4">
      <p className="text-sm text-slate-300">
        Grábate para escucharte después.{" "}
        <strong className="text-slate-100">La grabación se queda en tu dispositivo</strong>: no se
        sube a ningún servidor.
      </p>
      <div className="flex flex-wrap gap-2">
        {!recording ? (
          <>
            <Button variant="outline" className={secondary} onClick={() => void start("audio")}>
              <Mic /> Grabar audio
            </Button>
            <Button variant="outline" className={secondary} onClick={() => void start("video")}>
              <Video /> Grabar video
            </Button>
          </>
        ) : (
          <Button
            className="min-h-11 rounded-full bg-rose-400 font-semibold text-slate-950 hover:bg-rose-300"
            onClick={stop}
          >
            <Square /> Detener grabación
          </Button>
        )}
        {url && !recording && (
          <Button asChild variant="outline" className={secondary}>
            <a href={url} download={`practica-retorica.${mode === "video" ? "webm" : "webm"}`}>
              <Download /> Descargar
            </a>
          </Button>
        )}
      </div>
      {mode === "video" && recording && (
        <video
          ref={live}
          muted
          playsInline
          className="aspect-video w-full max-w-md rounded-xl bg-black"
        />
      )}
      {url &&
        !recording &&
        (mode === "video" ? (
          <video
            src={url}
            controls
            playsInline
            className="aspect-video w-full max-w-md rounded-xl bg-black"
          />
        ) : (
          <audio src={url} controls className="w-full max-w-md" />
        ))}
      {error && <p className="text-sm text-amber-200">{error}</p>}
    </div>
  );
}

// ——— Self-evaluation (4 criteria, 1–4 with descriptors) ———
export function SelfEvaluation({
  value,
  onChange,
}: {
  value: number[];
  onChange: (next: number[]) => void;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="font-semibold text-white">Autoevaluación</legend>
      <p className="text-sm text-slate-400">
        Califícate con honestidad: esta autoevaluación queda identificada como tuya y decide tu
        avance.
      </p>
      {selfCriteria.map((criterion, index) => (
        <div key={criterion.id} className="space-y-2">
          <p className="text-sm text-slate-200">
            <strong className="text-white">{criterion.name}.</strong> {criterion.question}
          </p>
          <div className="grid gap-2 sm:grid-cols-4" role="radiogroup" aria-label={criterion.name}>
            {selfScale.map((level) => {
              const active = value[index] === level.value;
              return (
                <button
                  key={level.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange(value.map((v, i) => (i === index ? level.value : v)))}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${active ? "border-amber-300 bg-amber-300/15 text-amber-50" : "border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500"}`}
                >
                  <span className="block font-semibold">
                    {level.value} · {level.name}
                  </span>
                  <span className="mt-0.5 block text-[0.7rem] leading-snug opacity-80">
                    {level.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </fieldset>
  );
}

// ——— Oral challenge: timer, optional local recording, self-evaluation ———
export function OralRunner({
  prompt,
  resources,
  kind,
  prepSeconds,
  speakSeconds,
  details,
  payload = {},
  assignment = null,
  onDone,
}: {
  prompt: string;
  resources: string[];
  kind: RecordInput["kind"];
  prepSeconds: number;
  speakSeconds: number;
  details?: ReactNode;
  payload?: Record<string, unknown>;
  assignment?: string | null;
  onDone?: () => void;
}) {
  const { record } = useLab();
  const timer = useCountdown(prepSeconds, speakSeconds);
  const elapsed = useElapsed();
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [notes, setNotes] = useState("");
  const [forReview, setForReview] = useState(false);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  async function save() {
    setSaved("saving");
    const problem = await record({
      kind,
      resources,
      seconds: elapsed(),
      scores,
      assignment,
      payload: {
        ...payload,
        prompt,
        notes: notes.trim() || undefined,
        ...(forReview ? { forReview: true } : {}),
      },
    });
    if (problem) {
      setError(problem);
      setSaved("idle");
    } else {
      setSaved("saved");
      onDone?.();
    }
  }
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-l-2 border-amber-300/80 bg-amber-200/[0.04] px-5 py-4">
        <p className="font-editorial text-xl leading-snug text-white sm:text-2xl">{prompt}</p>
        {details && <div className="mt-3 flex flex-wrap gap-2">{details}</div>}
      </div>
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <TimerRing left={timer.left} total={timer.total} phase={timer.phase} />
        <div className="space-y-3 text-center sm:text-left">
          <p className="text-sm text-slate-300">
            {prepSeconds ? `${prepSeconds} s para preparar · ` : "Sin preparación · "}
            {speakSeconds} s para hablar en voz alta.
          </p>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            {timer.phase !== "done" &&
              (timer.running ? (
                <Button variant="outline" className={secondary} onClick={timer.pause}>
                  <Pause /> Pausa
                </Button>
              ) : (
                <Button className={primary} onClick={timer.start}>
                  <Play /> {timer.phase === "ready" ? "Empezar" : "Continuar"}
                </Button>
              ))}
            {timer.phase !== "ready" && timer.phase !== "done" && (
              <Button variant="outline" className={secondary} onClick={timer.skip}>
                {timer.phase === "prep" ? "Ya estoy listo" : "Terminé"}
              </Button>
            )}
            <Button
              variant="outline"
              className={secondary}
              onClick={timer.reset}
              aria-label="Reiniciar"
            >
              <RotateCcw />
            </Button>
          </div>
        </div>
      </div>
      <LocalRecorder />
      {(timer.phase === "done" || timer.phase === "speak") && saved !== "saved" && (
        <div className="campus-rise space-y-4 rounded-2xl border border-slate-700/70 bg-slate-900/40 p-5">
          <SelfEvaluation value={scores} onChange={setScores} />
          <label className="block space-y-2 text-sm text-slate-300">
            <span>¿Qué recursos usaste y qué cambiarías? (opcional)</span>
            <Textarea
              value={notes}
              maxLength={1200}
              onChange={(event) => setNotes(event.target.value)}
              className="rounded-xl border-slate-700 bg-slate-950/70 text-base text-white"
            />
          </label>
          <label className="flex items-start gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              className="mt-1"
              checked={forReview}
              onChange={(event) => setForReview(event.target.checked)}
            />
            Pedir a mi instructor que revise este ejercicio (verá mis notas y mi autoevaluación; la
            grabación no se envía).
          </label>
          <Button
            className={primary}
            disabled={scores.some((v) => !v) || saved === "saving"}
            onClick={() => void save()}
          >
            <Check /> Guardar mi práctica
          </Button>
          {error && <p className="text-sm text-amber-200">{error}</p>}
        </div>
      )}
      {saved === "saved" && (
        <p className="campus-rise flex items-center gap-2 rounded-xl border border-emerald-300/30 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
          <CheckCircle2 className="size-4" /> Práctica guardada en tu progreso.
        </p>
      )}
    </div>
  );
}

// ——— Identification exercise ———
export function QuizItem({
  item,
  onAnswered,
}: {
  item: IdentifyItem;
  onAnswered: (correct: boolean, selection: number[]) => void;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const correct =
    selected.length === item.answers.length &&
    item.answers.every((answer) => selected.includes(answer));
  function toggle(index: number) {
    if (checked) return;
    setSelected((current) =>
      item.type === "single"
        ? [index]
        : current.includes(index)
          ? current.filter((i) => i !== index)
          : [...current, index],
    );
  }
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold text-white">{item.prompt}</p>
      {item.type === "multi" && (
        <p className="text-sm text-slate-400">Puede haber más de una respuesta correcta.</p>
      )}
      <div className="grid gap-2" role={item.type === "single" ? "radiogroup" : "group"}>
        {item.options.map((option, index) => {
          const isAnswer = item.answers.includes(index);
          const isSelected = selected.includes(index);
          const state = !checked
            ? isSelected
              ? "selected"
              : "idle"
            : isAnswer
              ? "right"
              : isSelected
                ? "wrong"
                : "idle";
          const classes = {
            idle: "border-slate-700 bg-slate-900/60 hover:border-slate-500",
            selected: "border-amber-300 bg-amber-300/10",
            right: "border-emerald-300/70 bg-emerald-300/10",
            wrong: "border-rose-300/70 bg-rose-300/10",
          }[state];
          return (
            <button
              key={index}
              type="button"
              role={item.type === "single" ? "radio" : "checkbox"}
              aria-checked={isSelected}
              onClick={() => toggle(index)}
              className={`rounded-2xl border px-4 py-3 text-left text-[0.98rem] leading-relaxed text-slate-100 transition ${classes}`}
            >
              <span className="flex gap-3">
                <span className="mt-0.5 shrink-0" aria-hidden="true">
                  {state === "right" ? (
                    <CheckCircle2 className="size-5 text-emerald-300" />
                  ) : state === "wrong" ? (
                    <X className="size-5 text-rose-300" />
                  ) : isSelected ? (
                    <CheckCircle2 className="size-5 text-amber-300" />
                  ) : (
                    <Circle className="size-5 text-slate-500" />
                  )}
                </span>
                <span>
                  {option}
                  {checked && item.optionNotes[index] && (
                    <span className="mt-1 block text-sm text-slate-400">
                      {item.optionNotes[index]}
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {!checked ? (
        <Button
          className={primary}
          disabled={!selected.length}
          onClick={() => {
            setChecked(true);
            onAnswered(correct, selected);
          }}
        >
          Comprobar
        </Button>
      ) : (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${correct ? "bg-emerald-300/10 text-emerald-100" : "bg-rose-300/10 text-rose-100"}`}
        >
          <strong>{correct ? "Correcto. " : "Todavía no. "}</strong>
          {item.explanation}
        </p>
      )}
    </div>
  );
}

// ——— Repertoire ———
export function SaveToRepertoire({ text, resource }: { text: string; resource: string | null }) {
  const { refresh, preview } = useLab();
  const [state, setState] = useState<"idle" | "saving" | "saved" | string>("idle");
  if (!text.trim() || text.trim().length < 3) return null;
  return (
    <Button
      variant="outline"
      className={secondary}
      disabled={state === "saving" || state === "saved"}
      onClick={async () => {
        setState("saving");
        try {
          await labAction({
            action: "repertoire-save",
            resource,
            text: text.trim().slice(0, 600),
            note: "",
          });
          setState("saved");
          void refresh();
        } catch (reason) {
          setState(reason instanceof Error ? reason.message : "No se pudo guardar.");
        }
      }}
      title={preview ? "Se guarda en el repertorio de tu cuenta de administrador" : undefined}
    >
      <BookmarkPlus />{" "}
      {state === "saved"
        ? "En tu repertorio"
        : state === "saving"
          ? "Guardando…"
          : "Guardar en Mi repertorio"}
      {state.length > 7 && <span className="sr-only">{state}</span>}
    </Button>
  );
}

// ——— Writing exercise: hints, sample solutions, self-check ———
export function WriteItem({
  item,
  resource,
  kind,
  onDone,
}: {
  item: PracticeItem;
  resource: string;
  kind?: RecordInput["kind"];
  onDone?: () => void;
}) {
  const { record } = useLab();
  const elapsed = useElapsed();
  const [answer, setAnswer] = useState("");
  const [hints, setHints] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  async function finish() {
    const problem = await record({
      kind: kind ?? (item.type === "transform" ? "transforma" : "construye"),
      resources: [resource],
      seconds: elapsed(),
      payload: {
        instruction: item.instruction,
        original: item.original,
        answer: answer.trim(),
        hints,
      },
    });
    if (problem) setError(problem);
    else {
      setSaved(true);
      setRevealed(true);
      onDone?.();
    }
  }
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold text-white">{item.instruction}</p>
      {item.original && (
        <blockquote className="rounded-2xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-slate-200">
          <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Frase original
          </span>
          «{item.original}»
        </blockquote>
      )}
      <Textarea
        value={answer}
        maxLength={1200}
        onChange={(event) => setAnswer(event.target.value)}
        placeholder="Escribe tu versión…"
        className="min-h-28 rounded-2xl border-slate-700 bg-slate-950/70 text-base text-white"
        aria-label="Tu respuesta"
      />
      {hints > 0 && (
        <ul className="space-y-2">
          {item.hints.slice(0, hints).map((hint, index) => (
            <li
              key={index}
              className="flex gap-2 rounded-xl bg-sky-300/[0.07] px-3 py-2 text-sm text-sky-100"
            >
              <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {hint}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        {hints < item.hints.length && !saved && (
          <Button
            variant="outline"
            className={secondary}
            onClick={() => setHints((value) => value + 1)}
          >
            <Lightbulb /> {hints ? "Otra pista" : "Ver una pista"}
          </Button>
        )}
        {!saved && (
          <Button
            className={primary}
            disabled={answer.trim().length < 5}
            onClick={() => void finish()}
          >
            <Check /> Listo, ver ejemplos
          </Button>
        )}
        {!saved && !revealed && (
          <Button
            variant="ghost"
            className="min-h-11 rounded-full text-slate-400 hover:bg-slate-800 hover:text-white"
            onClick={() => setRevealed(true)}
          >
            Ver ejemplos sin responder
          </Button>
        )}
        {saved && <SaveToRepertoire text={answer} resource={resource} />}
      </div>
      {error && <p className="text-sm text-amber-200">{error}</p>}
      {revealed && (
        <div className="campus-rise space-y-2 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-4">
          <p className="text-sm font-semibold text-emerald-100">
            Algunas respuestas posibles{" "}
            <span className="font-normal text-emerald-200/80">(hay muchas respuestas válidas)</span>
          </p>
          <ul className="space-y-1.5 text-slate-100">
            {item.solutions.map((solution, index) => (
              <li key={index}>«{solution}»</li>
            ))}
          </ul>
          {saved && (
            <p className="pt-1 text-sm text-slate-400">
              Compara: ¿tu versión usa el recurso con claridad? ¿Suena natural si la dices en voz
              alta?
            </p>
          )}
        </div>
      )}
    </div>
  );
}
