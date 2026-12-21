import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Copy,
  Dices,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PracticeStudio } from "./PracticeStudio";
import { ReadingText } from "./ReadingText";
import { TeleprompterTool } from "./Teleprompter";
import { DictionTool } from "./Diction";
import { VoiceTool } from "./Voice";
import type { CourseUnit } from "./types";
import {
  annexSections,
  annexSteps,
  bullet,
  drawChallenge,
  factsGuide,
  gym,
  planTiming,
  speechPlanner,
  storyBank,
  newEntryId,
  phraseBank,
  pick,
  questionBank,
  savedEntries,
  trainingLog,
  type AnnexSection,
  type AnnexToolKind,
  type BankQuestion,
  type GymChallenge,
  type GymGame,
  type RoutineStep,
} from "./annex-tools";

type ToolProps = {
  unit: CourseUnit;
  units: CourseUnit[];
  answers: Record<string, string>;
  onAnswer: (key: string, value: string) => void;
  preview: boolean;
  accountId: string;
  onDraftChange: (locked: boolean) => void;
  onOpenUnit?: (id: string) => void;
};

const card = "rounded-2xl border border-slate-600/80 bg-slate-950/70 p-4 sm:p-6";
const chip =
  "rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300";
const chipOn = "border-amber-300 bg-amber-300 text-slate-950";
const chipOff = "border-slate-600 bg-slate-900 text-slate-200 hover:border-sky-300";
const fieldClass = "border-slate-600 bg-slate-900 text-slate-50 placeholder:text-slate-500";

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A convenience only: the tool works without browser storage.
  }
}
const today = () => new Date().toLocaleDateString("en-CA");

export function AnnexWorkspace({ kind, ...props }: ToolProps & { kind: AnnexToolKind }) {
  return (
    <div className="space-y-5">
      <StepByStep unit={props.unit} accountId={props.accountId} />
      <AnnexTool kind={kind} {...props} />
    </div>
  );
}

function AnnexTool({ kind, ...props }: ToolProps & { kind: AnnexToolKind }) {
  if (kind === "ruleta") return <QuestionRoulette {...props} />;
  if (kind === "gimnasio") return <AgilityGym {...props} />;
  if (kind === "bitacora") return <TrainingLog {...props} />;
  if (kind === "datos") return <FactsBank {...props} />;
  if (kind === "historias") return <StoryBank {...props} />;
  if (kind === "planificador") return <SpeechPlanner {...props} />;
  if (kind === "teleprompter")
    return <TeleprompterTool unit={props.unit} accountId={props.accountId} />;
  if (kind === "diccion")
    return (
      <DictionTool
        unit={props.unit}
        accountId={props.accountId}
        recorder={
          <RecordToggle
            id={`${props.unit.id}-diccion`}
            goal={[10, 60]}
            preview={props.preview}
            accountId={props.accountId}
            onDraftChange={props.onDraftChange}
          />
        }
      />
    );
  if (kind === "voz")
    return (
      <VoiceTool
        unit={props.unit}
        answers={props.answers}
        onAnswer={props.onAnswer}
        onOpenUnit={props.onOpenUnit}
        recorder={
          <RecordToggle
            id={`${props.unit.id}-video`}
            goal={[50, 70]}
            preview={props.preview}
            accountId={props.accountId}
            onDraftChange={props.onDraftChange}
          />
        }
      />
    );
  return <PhrasesBank {...props} />;
}

/** The annex's step-by-step guide, open until the student folds it. */
function StepByStep({ unit, accountId }: { unit: CourseUnit; accountId: string }) {
  const steps = useMemo(() => annexSteps(unit), [unit]);
  const key = `pasos-plegados:${accountId}:${unit.id}`;
  const [open, setOpen] = useState(true);
  useEffect(() => setOpen(!readLocal(key, false)), [key]);
  if (!steps.length) return null;
  return (
    <section className="rounded-2xl border border-sky-300/40 bg-sky-950/30 p-4 sm:p-6">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 text-left"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          writeLocal(key, open);
        }}
      >
        <span className="font-display text-xl text-sky-100">Paso a paso</span>
        <span className="flex items-center gap-1 text-sm text-sky-200">
          {open ? "Ocultar" : `Ver los ${steps.length} pasos`}
          <ChevronDown
            aria-hidden="true"
            className={`size-5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      {open && (
        <ol className="mt-4 space-y-2.5 text-base text-slate-100 sm:text-lg">
          {steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-300 text-sm font-bold text-slate-950">
                {index + 1}
              </span>
              <span className="min-w-0 pt-0.5">
                <ReadingText text={step} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/* --------------------------------- Shared ---------------------------------- */

function Guide({ sections, open = false }: { sections: AnnexSection[]; open?: boolean }) {
  const [shown, setShown] = useState(open);
  if (!sections.length) return null;
  return (
    <section className={card}>
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 text-left font-semibold text-sky-200"
        aria-expanded={shown}
        onClick={() => setShown(!shown)}
      >
        <span>Cómo se usa</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-5 transition-transform ${shown ? "rotate-180" : ""}`}
        />
      </button>
      {shown && (
        <div className="mt-4 space-y-5 text-base text-slate-100">
          {sections.map((section, index) => (
            <div key={index} className="space-y-2">
              {section.title && (
                <h3 className="font-display text-lg text-amber-200">{section.title}</h3>
              )}
              {section.paragraphs.map((text, position) => (
                <p key={position} className={text.startsWith("•") ? "pl-4" : undefined}>
                  <ReadingText text={text} />
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Intro({ sections }: { sections: AnnexSection[] }) {
  const first = sections.find(({ title }) => !title) ?? sections[0];
  if (!first) return null;
  return (
    <div className="space-y-2 text-lg text-slate-100 sm:text-xl">
      {first.paragraphs.slice(0, 2).map((text, index) => (
        <p key={index}>
          <ReadingText text={text} />
        </p>
      ))}
    </div>
  );
}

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
    gain.gain.setValueAtTime(0.18, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
    tone.connect(gain).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + 0.36);
    tone.onended = () => void context.close();
  } catch {
    // Sound is optional.
  }
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;

/**
 * A countdown with a 3-second get-ready and one or more phases ("15 y 45 segundos").
 * `onTick` receives the seconds elapsed in the running phase.
 */
function Timer({
  phases,
  labels,
  onTick,
  onDone,
  autoStart = false,
  prep = 3,
}: {
  phases: number[];
  labels?: string[];
  onTick?: (elapsed: number, phase: number) => void;
  onDone?: () => void;
  autoStart?: boolean;
  prep?: number;
}) {
  const [state, setState] = useState<"idle" | "prep" | "run" | "pause" | "done">(
    autoStart ? "prep" : "idle",
  );
  const [resume, setResume] = useState<"prep" | "run">("run");
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(autoStart ? prep : (phases[0] ?? 30));
  const callbacks = useRef({ onTick, onDone });
  callbacks.current = { onTick, onDone };
  const total = state === "prep" ? prep : (phases[phase] ?? 30);

  useEffect(() => {
    if (state !== "prep" && state !== "run") return;
    const timer = setInterval(() => setLeft((value) => value - 1), 1000);
    return () => clearInterval(timer);
  }, [state]);
  useEffect(() => {
    if (state === "run") {
      callbacks.current.onTick?.((phases[phase] ?? 30) - left, phase);
      if (left > 0 && left <= 3) beep();
    }
    if (left > 0) return;
    if (state === "prep") {
      if (prep > 0) beep(true);
      setState("run");
      setLeft(phases[phase] ?? 30);
    } else if (state === "run") {
      beep(true);
      if (phase + 1 < phases.length) {
        setPhase(phase + 1);
        setState(prep > 0 ? "prep" : "run");
        setLeft(prep > 0 ? prep : (phases[phase + 1] ?? 30));
      } else {
        setState("done");
        callbacks.current.onDone?.();
      }
    }
  }, [left, state, phase, phases, prep]);

  function start() {
    setPhase(0);
    setLeft(prep);
    setState("prep");
  }
  const ratio = total ? left / total : 0;
  const running = state === "run" || state === "prep";
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        className="grid size-24 shrink-0 place-items-center rounded-full sm:size-28"
        style={{
          background: `conic-gradient(${state === "prep" ? "rgb(125 211 252)" : "rgb(252 211 77)"} ${ratio * 360}deg, rgb(30 41 59) 0deg)`,
        }}
        role="timer"
        aria-live={state === "done" ? "polite" : "off"}
      >
        <div className="grid size-[5.2rem] place-items-center rounded-full bg-slate-950 text-center sm:size-24">
          <span className="font-display text-2xl tabular-nums text-slate-50 sm:text-3xl">
            {state === "done" ? "¡Listo!" : state === "prep" ? left : clock(left)}
          </span>
        </div>
      </div>
      <div className="min-w-0 space-y-2">
        <p className="text-sm text-slate-300">
          {state === "prep"
            ? "Prepárate…"
            : state === "run"
              ? (labels?.[phase] ??
                (phases.length > 1 ? `Parte ${phase + 1} de ${phases.length}` : "¡Habla!"))
              : state === "done"
                ? "Tiempo cumplido."
                : phases.length > 1
                  ? `${phases.map((value) => `${value} s`).join(" + ")}`
                  : `${clock(phases[0] ?? 30)} min`}
        </p>
        <div className="flex flex-wrap gap-2">
          {state === "idle" || state === "done" ? (
            <Button type="button" onClick={start}>
              <Play aria-hidden="true" />
              {state === "done" ? "Otra vez" : "Empezar cronómetro"}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (running) {
                  setResume(state === "prep" ? "prep" : "run");
                  setState("pause");
                } else setState(resume);
              }}
            >
              {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {running ? "Pausa" : "Seguir"}
            </Button>
          )}
          {state !== "idle" && (
            <Button
              type="button"
              variant="ghost"
              className="text-slate-200"
              onClick={() => {
                setState("idle");
                setPhase(0);
                setLeft(phases[0] ?? 30);
              }}
            >
              <RotateCcw aria-hidden="true" /> Reiniciar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function RecordToggle({
  id,
  goal,
  preview,
  accountId,
  onDraftChange,
}: {
  id: string;
  goal: [number, number];
  preview: boolean;
  accountId: string;
  onDraftChange: (locked: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="border-rose-300/60 text-rose-100"
        >
          <Mic aria-hidden="true" />
          {open ? "Cerrar la grabadora" : "Grabarme"}
        </Button>
        <StageMode />
      </div>
      {open && (
        <PracticeStudio
          key={id}
          lesson={1}
          preview={preview}
          localPractice
          guided={{ takes: ["Tu toma"], goal }}
          activity={{ id, title: "Toma de práctica" }}
          accountId={preview ? undefined : accountId}
          draftScope={preview ? undefined : `${accountId}:${id}`}
          onDraftChange={onDraftChange}
        />
      )}
    </div>
  );
}

function useDailyCount(key: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const saved = readLocal<{ day: string; count: number }>(key, { day: "", count: 0 });
    setCount(saved.day === today() ? saved.count : 0);
  }, [key]);
  return [
    count,
    () =>
      setCount((value) => {
        writeLocal(key, { day: today(), count: value + 1 });
        return value + 1;
      }),
  ] as const;
}

function Scale({
  value,
  onChange,
  label,
}: {
  value?: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((score) => (
        <button
          key={score}
          type="button"
          role="radio"
          aria-checked={value === score}
          className={`${chip} size-10 p-0 ${value === score ? chipOn : chipOff}`}
          onClick={() => onChange(score)}
        >
          {score}
        </button>
      ))}
    </div>
  );
}

function copyText(text: string) {
  try {
    void navigator.clipboard?.writeText(text);
  } catch {
    // Copying is a convenience.
  }
}

/* ------------------------------ Anexo A · Ruleta ------------------------------ */

type WorkedQuestion = { n: number; text: string; note: string; scores: number[]; date: string };

function QuestionRoulette({
  unit,
  answers,
  onAnswer,
  preview,
  accountId,
  onDraftChange,
}: ToolProps) {
  const bank = useMemo(() => questionBank(annexSections(unit)), [unit]);
  const all = useMemo(() => bank.levels.flatMap(({ questions }) => questions), [bank]);
  const seenKey = `campus-ruleta:${accountId}:${unit.id}`;
  const [seen, setSeen] = useState<number[]>([]);
  useEffect(() => setSeen(readLocal<number[]>(seenKey, [])), [seenKey]);
  const [level, setLevel] = useState<number | "all">(0);
  const [current, setCurrent] = useState<BankQuestion>();
  const [stage, setStage] = useState<"think" | "answer">("think");
  const [scores, setScores] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const worked = savedEntries<WorkedQuestion>(answers, unit.id, "p");

  function draw() {
    const pool = all.filter((question) => level === "all" || question.level === level);
    const fresh = pool.filter((question) => !seen.includes(question.number));
    const next = pick(fresh.length ? fresh : pool, Math.random);
    if (!next) return;
    const nextSeen = fresh.length ? [...seen, next.number] : [next.number];
    setSeen(nextSeen);
    writeLocal(seenKey, nextSeen);
    setCurrent(next);
    setStage("think");
    setScores([]);
    setNote("");
    setSaved(false);
  }
  const levelInfo = current ? bank.levels[current.level] : undefined;
  const poolSize = all.filter((q) => level === "all" || q.level === level).length;
  const poolSeen = all.filter(
    (q) => (level === "all" || q.level === level) && seen.includes(q.number),
  ).length;

  return (
    <div className="space-y-5">
      <Intro sections={bank.guide} />
      <section className={`${card} space-y-5`}>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Nivel">
          {bank.levels.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={level === index}
              className={`${chip} ${level === index ? chipOn : chipOff}`}
              onClick={() => setLevel(index)}
            >
              {item.title.replace(/^Nivel\s*\d+\s*·\s*/i, "")} · {item.seconds} s
            </button>
          ))}
          <button
            type="button"
            aria-pressed={level === "all"}
            className={`${chip} ${level === "all" ? chipOn : chipOff}`}
            onClick={() => setLevel("all")}
          >
            Sorpréndeme
          </button>
        </div>
        <p className="text-sm text-slate-300">
          Descubriste <b className="text-amber-200">{poolSeen}</b> de {poolSize}. Las que ya
          salieron no se repiten hasta que veas todas.
        </p>
        {!current ? (
          <div className="grid place-items-center gap-4 rounded-2xl border border-dashed border-slate-600 py-10 text-center">
            <Dices aria-hidden="true" className="size-12 text-amber-200" />
            <p className="max-w-md text-slate-200">
              La pregunta se revela al presionar el botón: así practicas como en la vida real, sin
              prepararla antes.
            </p>
            <Button type="button" size="lg" onClick={draw}>
              <Shuffle aria-hidden="true" /> Dame una pregunta
            </Button>
          </div>
        ) : (
          <div className="space-y-5" key={current.number}>
            <div className="campus-rise rounded-2xl border border-amber-300/40 bg-gradient-to-br from-slate-900 to-slate-950 p-5 sm:p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-200">
                {levelInfo?.title} · N.º {current.number}
              </p>
              <p className="mt-3 font-display text-2xl leading-snug text-slate-50 sm:text-3xl">
                {current.text}
              </p>
            </div>
            {stage === "think" ? (
              <div className="space-y-3">
                <p className="text-slate-200">
                  Tienes <b>{bank.think} segundos</b> para pensar tu idea principal. Al terminar,
                  empieza tu respuesta.
                </p>
                <Timer
                  key={`think-${current.number}`}
                  phases={[bank.think]}
                  prep={0}
                  autoStart
                  labels={["Piensa tu idea principal"]}
                  onDone={() => setStage("answer")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  className="text-sky-200"
                  onClick={() => setStage("answer")}
                >
                  <SkipForward aria-hidden="true" /> Ya sé qué decir
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-slate-200">
                  Responde en voz alta en <b>{levelInfo?.seconds ?? 45} segundos</b>.
                </p>
                <Timer
                  key={`answer-${current.number}`}
                  phases={[levelInfo?.seconds ?? 45]}
                  autoStart
                  labels={["Responde en voz alta"]}
                />
              </div>
            )}
            <RecordToggle
              id={`ruleta-${current.number}`}
              goal={[Math.round((levelInfo?.seconds ?? 45) * 0.6), (levelInfo?.seconds ?? 45) + 15]}
              preview={preview}
              accountId={accountId}
              onDraftChange={onDraftChange}
            />
            {bank.criteria.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-slate-700 p-4">
                <p className="font-semibold text-sky-200">Califica tu respuesta (1 a 5)</p>
                {bank.criteria.map((criterion, index) => (
                  <div
                    key={criterion.name}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="min-w-0 text-slate-100">
                      <b>{criterion.name}</b>
                      <span className="block text-sm text-slate-400">{criterion.question}</span>
                    </span>
                    <Scale
                      label={criterion.name}
                      value={scores[index]}
                      onChange={(value) =>
                        setScores((list) => {
                          const next = [...list];
                          next[index] = value;
                          return next;
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="ruleta-nota" className="text-slate-200">
                ¿Qué harías diferente? (opcional)
              </Label>
              <Textarea
                id="ruleta-nota"
                className={fieldClass}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Por ejemplo: empecé con rodeos; la próxima vez digo mi idea en la primera frase."
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={draw}>
                <Shuffle aria-hidden="true" /> Otra pregunta
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saved}
                onClick={() => {
                  onAnswer(
                    `${unit.id}:p-${newEntryId()}`,
                    JSON.stringify({
                      n: current.number,
                      text: current.text,
                      note: note.trim(),
                      scores,
                      date: today(),
                    } satisfies WorkedQuestion),
                  );
                  setSaved(true);
                }}
              >
                {saved ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
                {saved ? "Guardada" : "Guardar para seguir trabajando"}
              </Button>
            </div>
          </div>
        )}
      </section>
      {worked.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">
            Mis preguntas para seguir trabajando
          </h3>
          <ul className="space-y-3">
            {worked.map((item) => (
              <li key={item.id} className="rounded-xl border border-slate-700 p-3">
                <p className="text-slate-50">
                  <b>N.º {item.n}.</b> {item.text}
                </p>
                {item.note && <p className="mt-1 text-sm text-slate-300">{item.note}</p>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {item.date}
                    {item.scores?.length
                      ? ` · Calificación: ${item.scores.filter(Boolean).join(" / ")}`
                      : ""}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-slate-300"
                    onClick={() => onAnswer(`${unit.id}:p-${item.id}`, "")}
                  >
                    <Trash2 aria-hidden="true" /> Quitar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Guide sections={bank.guide} />
    </div>
  );
}

/* ----------------------------- Anexo B · Gimnasio ----------------------------- */

function AgilityGym({ unit, preview, accountId, onDraftChange }: ToolProps) {
  const data = useMemo(() => gym(annexSections(unit)), [unit]);
  const [selected, setSelected] = useState(0);
  const [level, setLevel] = useState(0);
  const [count, setCount] = useState(3);
  const [challenge, setChallenge] = useState<GymChallenge>();
  const [twist, setTwist] = useState(-1);
  const [round, setRound] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, addDone] = useDailyCount(`campus-gimnasio:${accountId}:${unit.id}`);
  const game: GymGame | undefined = data.games[selected];

  function newChallenge(gameIndex = selected, nextLevel = level, nextCount = count) {
    const target = data.games[gameIndex];
    if (!target) return;
    setChallenge(drawChallenge(target, data.banks, nextLevel, Math.random, nextCount));
    setTwist(-1);
    setRevealed(false);
    setRound((value) => value + 1);
  }
  useEffect(() => {
    newChallenge(0, 0, 3);
    // Only the first game is drawn on open; later draws follow the student's choices.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  const levels = data.banks.words.map(({ level: name }) => name);
  const phases = game?.seconds.length ? game.seconds : [30];
  const total = phases.reduce((sum, value) => sum + value, 0);

  return (
    <div className="space-y-5">
      <Intro sections={data.guide} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        {levels.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Dificultad">
            {levels.map((name, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={level === index}
                className={`${chip} ${level === index ? chipOn : chipOff}`}
                onClick={() => {
                  setLevel(index);
                  newChallenge(selected, index);
                }}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <p className="rounded-full border border-slate-600 px-3 py-1.5 text-sm text-slate-200">
          Retos de hoy: <b className="text-amber-200">{done}</b>
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4" role="list">
        {data.games.map((item, index) => (
          <button
            key={item.title}
            type="button"
            role="listitem"
            aria-current={selected === index}
            onClick={() => {
              setSelected(index);
              newChallenge(index);
            }}
            className={`rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
              selected === index
                ? "border-amber-300 bg-amber-300/10"
                : "border-slate-700 bg-slate-950/60 hover:border-sky-300"
            }`}
          >
            <span className="block font-semibold text-slate-50">{item.title}</span>
            <span className="mt-0.5 block text-xs text-slate-400">
              {item.seconds.length ? item.seconds.map((value) => `${value} s`).join(" + ") : ""}
            </span>
          </button>
        ))}
      </div>
      {game && (
        <section className={`${card} space-y-5`} aria-live="polite">
          <div className="space-y-2">
            <h3 className="font-display text-2xl text-amber-200">{game.title}</h3>
            {game.instruction.map((text, index) => (
              <p key={index} className="text-slate-100">
                <ReadingText text={text} />
              </p>
            ))}
          </div>
          {game.material === "palabras" && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Número de palabras"
            >
              <span className="text-sm text-slate-300">Palabras:</span>
              {[3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={count === value}
                  className={`${chip} ${count === value ? chipOn : chipOff}`}
                  onClick={() => {
                    setCount(value);
                    newChallenge(selected, level, value);
                  }}
                >
                  {value}
                </button>
              ))}
            </div>
          )}
          {challenge && challenge.chips.length > 0 && (
            <div
              key={round}
              className="campus-rise space-y-3 rounded-2xl border border-sky-300/30 bg-slate-900/80 p-4 sm:p-6"
            >
              {game.material === "letra" ? (
                <p className="font-display text-7xl leading-none text-amber-200">
                  {challenge.chips[0]}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {challenge.chips.map((item, index) => (
                    <span
                      key={`${item}-${index}`}
                      className={`rounded-xl bg-slate-950 px-4 py-2 text-slate-50 ${
                        item.length > 40 ? "text-lg" : "font-display text-2xl sm:text-3xl"
                      }`}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
              {challenge.mission && (
                <p className="text-lg text-sky-100">
                  <b className="text-amber-200">Tu misión: </b>
                  {challenge.mission}
                </p>
              )}
              {challenge.answer &&
                (revealed ? (
                  <p className="campus-rise rounded-xl border border-emerald-300/50 bg-emerald-500/10 px-4 py-3 text-lg text-emerald-100">
                    <b className="text-emerald-200">
                      {game.list === "gestos" ? "Sugerencia: " : "Respuesta: "}
                    </b>
                    {challenge.answer}
                  </p>
                ) : (
                  <Button type="button" variant="outline" onClick={() => setRevealed(true)}>
                    {game.list === "gestos" ? "Ver sugerencia" : "Ver respuesta"}
                  </Button>
                ))}
              {challenge.twists && twist >= 0 && (
                <p
                  className="campus-rise rounded-xl border border-rose-300/50 bg-rose-500/10 px-4 py-3 text-lg text-rose-100"
                  key={twist}
                >
                  ¡Cambio de rumbo! Integra ahora:{" "}
                  <b className="font-display text-2xl">
                    {challenge.twists[twist % challenge.twists.length]}
                  </b>
                </p>
              )}
            </div>
          )}
          {game.extra && (
            <p className="text-sm text-slate-300">
              <b className="text-sky-200">Reto extra:</b> {game.extra}
            </p>
          )}
          <Timer
            key={`${selected}-${round}`}
            phases={phases}
            labels={game.parts}
            onTick={(elapsed) => {
              if (challenge?.twists && elapsed > 0 && elapsed % 15 === 0)
                setTwist(elapsed / 15 - 1);
            }}
            onDone={addDone}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => newChallenge()}>
              <Shuffle aria-hidden="true" /> Otro reto
            </Button>
            <RecordToggle
              id={`gimnasio-${selected}`}
              goal={[Math.max(10, Math.round(total * 0.6)), total + 15]}
              preview={preview}
              accountId={accountId}
              onDraftChange={onDraftChange}
            />
          </div>
        </section>
      )}
      <Guide sections={data.guide} />
    </div>
  );
}

/* ----------------------------- Anexo C · Bitácora ----------------------------- */

type LogEntry = {
  date: string;
  activity: string;
  minutes: number;
  score?: number;
  worked: string;
  next: string;
};

function RoutineMaterial({
  step,
  banks,
  questions,
  seed,
}: {
  step: RoutineStep;
  banks: ReturnType<typeof trainingLog>["banks"];
  questions: string[];
  seed: number;
}) {
  const choice = useMemo(() => {
    void seed;
    if (step.material === "trabalenguas") return pick(banks.tongueTwisters, Math.random);
    if (step.material === "lectura") return pick(banks.readings, Math.random);
    if (step.material === "pregunta") return pick(questions, Math.random);
    if (step.material === "recurso") return pick(banks.resources, Math.random);
    return undefined;
  }, [step, banks, questions, seed]);
  if (step.material === "respiración")
    return (
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="campus-breathe block size-16 rounded-full bg-sky-300/30 ring-2 ring-sky-300"
        />
        <p className="text-slate-200">Inhala 4 tiempos · sostén 4 · exhala 6, despacio.</p>
      </div>
    );
  if (!choice) return null;
  return (
    <p className="rounded-xl bg-slate-900 px-4 py-3 font-display text-xl leading-relaxed text-slate-50 sm:text-2xl">
      {choice}
    </p>
  );
}

function TrainingLog({ unit, units, answers, onAnswer }: ToolProps) {
  const data = useMemo(() => trainingLog(annexSections(unit)), [unit]);
  const questions = useMemo(() => {
    const bankUnit = units.find(({ id }) => id === "anexo-a");
    return bankUnit
      ? questionBank(annexSections(bankUnit)).levels.flatMap((level) =>
          level.questions.map(({ text }) => text),
        )
      : [];
  }, [units]);
  const entries = savedEntries<LogEntry>(answers, unit.id, "r");
  const [step, setStep] = useState<number | null>(null);
  const [seed, setSeed] = useState(0);
  const blank = (): LogEntry => ({
    date: today(),
    activity: data.banks.activities[0] ?? "Rutina de 15 minutos",
    minutes: 15,
    worked: "",
    next: "",
  });
  const [draft, setDraft] = useState<LogEntry>(blank);
  const [savedFlash, setSavedFlash] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const minutes = entries.reduce((sum, entry) => sum + (Number(entry.minutes) || 0), 0);
  const days = new Set(entries.map(({ date }) => date)).size;
  const week = entries.filter(
    ({ date }) => Date.now() - Date.parse(date) < 7 * 24 * 3600 * 1000,
  ).length;
  const commitmentKey = `${unit.id}:compromiso`;
  const current = step === null ? undefined : data.routine[step];

  function save() {
    onAnswer(`${unit.id}:r-${newEntryId()}`, JSON.stringify(draft));
    setDraft(blank());
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2500);
  }

  return (
    <div className="space-y-5">
      <Intro sections={data.guide} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["Prácticas registradas", entries.length],
          ["Minutos de práctica", minutes],
          ["Días distintos", days],
          ["Esta semana", week],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
            <p className="font-display text-3xl text-amber-200 tabular-nums">{value}</p>
            <p className="text-xs text-slate-300">{label}</p>
          </div>
        ))}
      </div>

      <section className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-2xl text-amber-200">
            Paso 1 · Practica con la rutina guiada
          </h3>
          {step === null && (
            <Button type="button" onClick={() => setStep(0)}>
              <Play aria-hidden="true" /> Empezar rutina de{" "}
              {data.routine.reduce((sum, item) => sum + item.minutes, 0)} min
            </Button>
          )}
        </div>
        <ol className="grid gap-2 sm:grid-cols-5">
          {data.routine.map((item, index) => (
            <li
              key={item.title}
              className={`rounded-xl border p-3 text-sm ${
                step === index
                  ? "border-amber-300 bg-amber-300/10 text-slate-50"
                  : step !== null && index < step
                    ? "border-emerald-400/50 text-emerald-100"
                    : "border-slate-700 text-slate-300"
              }`}
            >
              <span className="block font-semibold">
                {index + 1}. {item.title}
              </span>
              <span className="text-xs">{item.minutes} min</span>
            </li>
          ))}
        </ol>
        {current && step !== null && (
          <div
            key={step}
            className="campus-rise space-y-4 rounded-2xl border border-slate-600 p-4 sm:p-5"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-200">
              Paso {step + 1} de {data.routine.length} · {current.title}
            </p>
            <p className="text-lg text-slate-100">{current.text}</p>
            <RoutineMaterial step={current} banks={data.banks} questions={questions} seed={seed} />
            {current.material && current.material !== "respiración" && (
              <Button
                type="button"
                variant="ghost"
                className="text-sky-200"
                onClick={() => setSeed(seed + 1)}
              >
                <Shuffle aria-hidden="true" /> Otro
              </Button>
            )}
            <Timer key={`paso-${step}`} phases={[current.minutes * 60]} />
            <div className="flex flex-wrap gap-2">
              {step + 1 < data.routine.length ? (
                <Button type="button" onClick={() => setStep(step + 1)}>
                  <SkipForward aria-hidden="true" /> Siguiente paso
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => {
                    setStep(null);
                    setDraft({
                      ...blank(),
                      activity: data.banks.activities[0] ?? "Rutina de 15 minutos",
                      minutes: data.routine.reduce((sum, item) => sum + item.minutes, 0),
                    });
                    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  <Check aria-hidden="true" /> Terminé: anotar en mi bitácora
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                className="text-slate-300"
                onClick={() => setStep(null)}
              >
                Salir de la rutina
              </Button>
            </div>
          </div>
        )}
      </section>

      <section ref={formRef} className={`${card} scroll-mt-6 space-y-4`}>
        <h3 className="font-display text-2xl text-amber-200">
          Paso 2 · Anota tu práctica (1 minuto)
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="bitacora-fecha" className="text-slate-200">
              Fecha
            </Label>
            <Input
              id="bitacora-fecha"
              type="date"
              className={fieldClass}
              value={draft.date}
              onChange={(event) => setDraft({ ...draft, date: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bitacora-actividad" className="text-slate-200">
              ¿Qué practicaste?
            </Label>
            <select
              id="bitacora-actividad"
              className={`h-10 w-full rounded-md border px-3 ${fieldClass}`}
              value={draft.activity}
              onChange={(event) => setDraft({ ...draft, activity: event.target.value })}
            >
              {(data.banks.activities.length
                ? data.banks.activities
                : ["Rutina de 15 minutos"]
              ).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bitacora-minutos" className="text-slate-200">
              Minutos
            </Label>
            <Input
              id="bitacora-minutos"
              type="number"
              min={1}
              max={300}
              className={fieldClass}
              value={draft.minutes}
              onChange={(event) => setDraft({ ...draft, minutes: Number(event.target.value) })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-slate-200">
            ¿Cómo te sentiste? (1 = me costó mucho · 5 = muy bien)
          </p>
          <Scale
            label="Cómo te sentiste"
            value={draft.score}
            onChange={(score) => setDraft({ ...draft, score })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bitacora-bien" className="text-slate-200">
              Lo que me salió bien
            </Label>
            <Textarea
              id="bitacora-bien"
              className={fieldClass}
              value={draft.worked}
              placeholder="Ejemplo: hice pausas antes de cada idea."
              onChange={(event) => setDraft({ ...draft, worked: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bitacora-mejora" className="text-slate-200">
              Lo que voy a mejorar la próxima vez
            </Label>
            <Textarea
              id="bitacora-mejora"
              className={fieldClass}
              value={draft.next}
              placeholder="Ejemplo: decir mi idea principal en la primera frase."
              onChange={(event) => setDraft({ ...draft, next: event.target.value })}
            />
          </div>
        </div>
        <Button type="button" onClick={save} disabled={!draft.date || !draft.minutes}>
          {savedFlash ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
          {savedFlash ? "¡Guardado!" : "Guardar en mi bitácora"}
        </Button>
      </section>

      {entries.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">Mi historial</h3>
          <ul className="space-y-2">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="rounded-xl border border-slate-700 p-3 text-sm text-slate-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b className="text-slate-50">
                    {entry.date} · {entry.activity} · {entry.minutes} min
                    {entry.score ? ` · ${entry.score}/5` : ""}
                  </b>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-slate-300"
                    onClick={() => onAnswer(`${unit.id}:r-${entry.id}`, "")}
                  >
                    <Trash2 aria-hidden="true" /> Quitar
                  </Button>
                </div>
                {entry.worked && <p>✓ {entry.worked}</p>}
                {entry.next && <p>→ {entry.next}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.commitment && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">{data.commitment.title}</h3>
          {data.commitment.paragraphs.map((text, index) => (
            <p key={index} className="text-slate-200">
              <ReadingText text={text} />
            </p>
          ))}
          <Textarea
            aria-label={data.commitment.prompts[0] ?? data.commitment.title}
            className={fieldClass}
            placeholder={data.commitment.prompts[0]}
            value={answers[commitmentKey] ?? ""}
            onChange={(event) => onAnswer(commitmentKey, event.target.value)}
          />
        </section>
      )}
      <Guide sections={data.guide} />
    </div>
  );
}

/* -------------------------- Anexo D · Datos y fuentes -------------------------- */

type Fact = {
  fact: string;
  source: string;
  year: string;
  link: string;
  topic: string;
  spoken: string;
  pairing: string;
  checks: number;
};

const pairings = ["Pregunta", "Analogía", "Historia", "Frase"];

function FactsBank({ unit, answers, onAnswer }: ToolProps) {
  const data = useMemo(() => factsGuide(annexSections(unit)), [unit]);
  const facts = savedEntries<Fact>(answers, unit.id, "d");
  const blank: Fact = {
    fact: "",
    source: "",
    year: "",
    link: "",
    topic: "",
    spoken: "",
    pairing: pairings[0],
    checks: 0,
  };
  const [draft, setDraft] = useState<Fact>(blank);
  const [copied, setCopied] = useState<string>();
  const spokenSuggestion = draft.fact
    ? `Según ${draft.source || "[fuente]"}${draft.year ? ` (${draft.year})` : ""}, ${draft.fact.replace(/\.$/, "")}. Dicho de otra forma: …`
    : "";
  const resourceStrip = ["Frase", "Historia", "Dato", "Analogía", "Pregunta"];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" aria-label="Los cinco recursos para captar la atención">
        {resourceStrip.map((name, index) => (
          <span
            key={name}
            className={`${chip} ${name === "Dato" ? chipOn : chipOff} cursor-default`}
          >
            {index + 1}. {name}
          </span>
        ))}
      </div>
      <GuideCards sections={data.guide} />
      {data.examples.map((section) => (
        <section
          key={section.title}
          className="rounded-2xl border border-sky-300/30 bg-sky-400/5 p-4 sm:p-6"
        >
          <h3 className="mb-2 font-display text-xl text-sky-200">{section.title}</h3>
          {section.paragraphs.map((text, index) => (
            <p key={index} className="text-slate-100">
              <ReadingText text={text} />
            </p>
          ))}
        </section>
      ))}

      <section className={`${card} space-y-4`}>
        <h3 className="font-display text-2xl text-amber-200">Guarda un dato</h3>
        <div className="space-y-1.5">
          <Label htmlFor="dato-texto" className="text-slate-200">
            El dato, en una frase
          </Label>
          <Textarea
            id="dato-texto"
            className={fieldClass}
            value={draft.fact}
            onChange={(event) => setDraft({ ...draft, fact: event.target.value })}
            placeholder="Escríbelo tal como lo publica la fuente."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr_2fr]">
          <div className="space-y-1.5">
            <Label htmlFor="dato-fuente" className="text-slate-200">
              Fuente
            </Label>
            <Input
              id="dato-fuente"
              className={fieldClass}
              value={draft.source}
              onChange={(e) => setDraft({ ...draft, source: e.target.value })}
              placeholder="Institución o estudio"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dato-anio" className="text-slate-200">
              Año
            </Label>
            <Input
              id="dato-anio"
              inputMode="numeric"
              className={fieldClass}
              value={draft.year}
              onChange={(e) => setDraft({ ...draft, year: e.target.value.slice(0, 4) })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dato-enlace" className="text-slate-200">
              Enlace (opcional)
            </Label>
            <Input
              id="dato-enlace"
              type="url"
              className={fieldClass}
              value={draft.link}
              onChange={(e) => setDraft({ ...draft, link: e.target.value })}
              placeholder="https://"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="dato-tema" className="text-slate-200">
              Tema o discurso donde lo usarás
            </Label>
            <Input
              id="dato-tema"
              className={fieldClass}
              value={draft.topic}
              onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-slate-200">Lo combino con</p>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-label="Recurso para combinar"
            >
              {pairings.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={draft.pairing === item}
                  className={`${chip} ${draft.pairing === item ? chipOn : chipOff}`}
                  onClick={() => setDraft({ ...draft, pairing: item })}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="dato-voz" className="text-slate-200">
              Así lo diré en voz alta
            </Label>
            {spokenSuggestion && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-sky-200"
                onClick={() => setDraft({ ...draft, spoken: spokenSuggestion })}
              >
                <Sparkles aria-hidden="true" /> Sugerir una forma
              </Button>
            )}
          </div>
          <Textarea
            id="dato-voz"
            className={fieldClass}
            value={draft.spoken}
            onChange={(e) => setDraft({ ...draft, spoken: e.target.value })}
            placeholder="Redondea la cifra y tradúcela a algo que la audiencia imagine."
          />
        </div>
        {data.checklist.length > 0 && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-200">
              Antes de guardarlo, compruébalo
            </legend>
            {data.checklist.map((item, index) => {
              const on = (draft.checks & (1 << index)) !== 0;
              return (
                <label key={item} className="flex items-start gap-2 text-slate-100">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 accent-amber-300"
                    checked={on}
                    onChange={() => setDraft({ ...draft, checks: draft.checks ^ (1 << index) })}
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </fieldset>
        )}
        <Button
          type="button"
          disabled={!draft.fact.trim() || !draft.source.trim()}
          onClick={() => {
            onAnswer(`${unit.id}:d-${newEntryId()}`, JSON.stringify(draft));
            setDraft(blank);
          }}
        >
          <BookmarkPlus aria-hidden="true" /> Guardar en mis datos
        </Button>
        {(!draft.fact.trim() || !draft.source.trim()) && (
          <p className="text-xs text-slate-400">Para guardarlo necesitas el dato y su fuente.</p>
        )}
      </section>

      {facts.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">Mis datos ({facts.length})</h3>
          <ul className="grid gap-3 lg:grid-cols-2">
            {facts.map((item) => {
              const verified =
                data.checklist.length > 0 &&
                data.checklist.every((_, index) => (item.checks & (1 << index)) !== 0);
              const line =
                item.spoken ||
                `Según ${item.source}${item.year ? ` (${item.year})` : ""}, ${item.fact}`;
              return (
                <li
                  key={item.id}
                  className="space-y-2 rounded-xl border border-slate-700 p-3 text-sm text-slate-200"
                >
                  <p className="text-base text-slate-50">{item.fact}</p>
                  <p>
                    <b>Fuente:</b> {item.source}
                    {item.year && ` · ${item.year}`}
                    {item.link && (
                      <>
                        {" · "}
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-300 underline"
                        >
                          ver fuente
                        </a>
                      </>
                    )}
                  </p>
                  {item.topic && (
                    <p>
                      <b>Para:</b> {item.topic} · con {item.pairing.toLowerCase()}
                    </p>
                  )}
                  {item.spoken && <p className="italic text-sky-100">“{item.spoken}”</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${verified ? "bg-emerald-400/20 text-emerald-200" : "bg-amber-400/15 text-amber-200"}`}
                    >
                      {verified ? "Comprobado" : "Falta comprobarlo"}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-sky-200"
                      onClick={() => {
                        copyText(line);
                        setCopied(item.id);
                      }}
                    >
                      {copied === item.id ? (
                        <Check aria-hidden="true" />
                      ) : (
                        <Copy aria-hidden="true" />
                      )}{" "}
                      Copiar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-slate-300"
                      onClick={() => onAnswer(`${unit.id}:d-${item.id}`, "")}
                    >
                      <Trash2 aria-hidden="true" /> Quitar
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function GuideCards({ sections }: { sections: AnnexSection[] }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {sections.map((section, index) => (
        <section
          key={index}
          className={`${card} space-y-2 ${!section.title ? "lg:col-span-2" : ""}`}
        >
          {section.title && (
            <h3 className="font-display text-xl text-amber-200">{section.title}</h3>
          )}
          {section.paragraphs.map((text, position) => (
            <p key={position} className={`text-slate-100 ${text.startsWith("•") ? "pl-3" : ""}`}>
              <ReadingText text={text} />
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

/* ------------------------------ Anexo E · Frases ------------------------------ */

type Phrase = { text: string; author: string; type: string; moment: string; topic: string };
const moments = ["Apertura", "Transición", "Cierre"];

function PhrasesBank({ unit, answers, onAnswer }: ToolProps) {
  const data = useMemo(() => phraseBank(annexSections(unit)), [unit]);
  const phrases = savedEntries<Phrase>(answers, unit.id, "f");
  const typeNames = data.types.map(({ name }) => name);
  const blank: Phrase = {
    text: "",
    author: "",
    type: typeNames[0] ?? "",
    moment: moments[0],
    topic: "",
  };
  const [draft, setDraft] = useState<Phrase>(blank);
  const [filter, setFilter] = useState("Todas");
  const [copied, setCopied] = useState<string>();
  const [added, setAdded] = useState<string[]>([]);
  const formRef = useRef<HTMLDivElement>(null);
  const visible = phrases.filter(
    (item) => filter === "Todas" || item.type === filter || item.moment === filter,
  );
  const savedTexts = new Set(phrases.map(({ text }) => text));

  return (
    <div className="space-y-5">
      <Intro sections={data.guide} />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.types.map((type) => (
          <div key={type.name} className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
            <p className="font-semibold text-amber-200">{type.name}</p>
            <p className="text-sm text-slate-300">{type.description}</p>
          </div>
        ))}
      </div>

      <section ref={formRef} className={`${card} scroll-mt-6 space-y-4`}>
        <h3 className="font-display text-2xl text-amber-200">Guarda una frase</h3>
        <Textarea
          aria-label="Frase"
          className={`${fieldClass} min-h-24 text-lg`}
          value={draft.text}
          onChange={(event) => setDraft({ ...draft, text: event.target.value })}
          placeholder="Escribe la frase tal como la dirías."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="frase-autor" className="text-slate-200">
              Autor o fuente
            </Label>
            <Input
              id="frase-autor"
              className={fieldClass}
              value={draft.author}
              onChange={(e) => setDraft({ ...draft, author: e.target.value })}
              placeholder="Escribe «mía» si la creaste tú"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="frase-tema" className="text-slate-200">
              Tema
            </Label>
            <Input
              id="frase-tema"
              className={fieldClass}
              value={draft.topic}
              onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
              placeholder="Liderazgo, familia, cambio…"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de frase">
          {typeNames.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={draft.type === name}
              className={`${chip} ${draft.type === name ? chipOn : chipOff}`}
              onClick={() => setDraft({ ...draft, type: name })}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Momento del discurso">
          {moments.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={draft.moment === name}
              className={`${chip} ${draft.moment === name ? "border-sky-300 bg-sky-300 text-slate-950" : chipOff}`}
              onClick={() => setDraft({ ...draft, moment: name })}
            >
              {name}
            </button>
          ))}
        </div>
        <Button
          type="button"
          disabled={!draft.text.trim()}
          onClick={() => {
            onAnswer(
              `${unit.id}:f-${newEntryId()}`,
              JSON.stringify({ ...draft, author: draft.author.trim() || "Mía" }),
            );
            setDraft(blank);
          }}
        >
          <BookmarkPlus aria-hidden="true" /> Guardar en mi banco
        </Button>
      </section>

      {data.templates.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">
            Fórmulas para crear tus propias frases
          </h3>
          <p className="text-sm text-slate-300">
            Toca una fórmula para llevarla al formulario y completa los espacios.
          </p>
          <div className="flex flex-wrap gap-2">
            {data.templates.map((template) => (
              <button
                key={template}
                type="button"
                className="rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-left text-slate-100 hover:border-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                onClick={() => {
                  setDraft({
                    ...draft,
                    text: template,
                    author: "Mía",
                    type: typeNames.find((n) => /propia/i.test(n)) ?? draft.type,
                  });
                  formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                {template}
              </button>
            ))}
          </div>
        </section>
      )}

      {data.starters.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">Para empezar tu colección</h3>
          <ul className="grid gap-2 lg:grid-cols-2">
            {data.starters.map((item) => {
              const inBank = savedTexts.has(item.text) || added.includes(item.text);
              return (
                <li
                  key={item.text}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-700 p-3"
                >
                  <p className="text-slate-50">
                    {item.text} <span className="text-sm text-slate-400">— {item.author}</span>
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="self-start"
                    disabled={inBank}
                    onClick={() => {
                      onAnswer(
                        `${unit.id}:f-${newEntryId()}`,
                        JSON.stringify({
                          text: item.text,
                          author: item.author,
                          type: item.type || typeNames[0] || "",
                          moment: moments[0],
                          topic: "",
                        } satisfies Phrase),
                      );
                      setAdded([...added, item.text]);
                    }}
                  >
                    {inBank ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
                    {inBank ? "En mi banco" : "Agregar a mi banco"}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {phrases.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">
            Mi banco de frases ({phrases.length})
          </h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar">
            {["Todas", ...moments, ...typeNames].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={filter === name}
                className={`${chip} text-xs ${filter === name ? chipOn : chipOff}`}
                onClick={() => setFilter(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <ul className="grid gap-3 lg:grid-cols-2">
            {visible.map((item) => (
              <li key={item.id} className="space-y-2 rounded-xl border border-slate-700 p-3">
                <p className="font-display text-xl leading-snug text-slate-50">{item.text}</p>
                <p className="text-sm text-slate-300">
                  — {item.author} · {item.type} · {item.moment}
                  {item.topic && ` · ${item.topic}`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-sky-200"
                    onClick={() => {
                      copyText(
                        item.author && item.author !== "Mía"
                          ? `${item.text} — ${item.author}`
                          : item.text,
                      );
                      setCopied(item.id);
                    }}
                  >
                    {copied === item.id ? (
                      <Check aria-hidden="true" />
                    ) : (
                      <Copy aria-hidden="true" />
                    )}{" "}
                    Copiar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-slate-300"
                    onClick={() => onAnswer(`${unit.id}:f-${item.id}`, "")}
                  >
                    <Trash2 aria-hidden="true" /> Quitar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Guide sections={data.guide.filter(({ title }) => title)} />
    </div>
  );
}

/* ------------------------------- Modo escenario ------------------------------ */

type Stage = { stop: () => void };

/** A simulated audience: room murmur, applause and (on the hard level) distractions. */
function startStage(level: "sala" | "reto"): Stage | undefined {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return undefined;
    const context = new AudioCtx();
    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      // Brown noise: a soft, room-like murmur.
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    const murmur = context.createBufferSource();
    murmur.buffer = noise;
    murmur.loop = true;
    const band = context.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 450;
    band.Q.value = 0.6;
    const roomGain = context.createGain();
    roomGain.gain.value = 0.22;
    murmur.connect(band).connect(roomGain).connect(context.destination);
    murmur.start();

    const burst = (seconds: number, volume: number, frequency: number) => {
      const source = context.createBufferSource();
      source.buffer = noise;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = frequency;
      const gain = context.createGain();
      const now = context.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      source.connect(filter).connect(gain).connect(context.destination);
      source.start(now, Math.random());
      source.stop(now + seconds + 0.05);
    };
    const applause = () => {
      for (let i = 0; i < 26; i++)
        setTimeout(
          () => burst(0.08, 0.5, 1800 + Math.random() * 1600),
          i * 90 + Math.random() * 60,
        );
    };
    const phone = () => {
      [0, 0.5, 1.4, 1.9].forEach((offset) => {
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.frequency.value = offset % 1 === 0 ? 880 : 660;
        const start = context.currentTime + offset;
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.setValueAtTime(0, start + 0.4);
        tone.connect(gain).connect(context.destination);
        tone.start(start);
        tone.stop(start + 0.42);
      });
    };
    const question = () => {
      try {
        const lines = [
          "Perdón, ¿puede repetir eso último?",
          "¿Y eso cuánto cuesta?",
          "No se escucha bien al fondo.",
          "¿Tiene un ejemplo?",
        ];
        const voice = new SpeechSynthesisUtterance(lines[Math.floor(Math.random() * lines.length)]);
        voice.lang = "es-MX";
        voice.volume = 0.7;
        window.speechSynthesis?.speak(voice);
      } catch {
        // Speech is optional.
      }
    };
    applause();
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (level === "reto") {
      const schedule = () => {
        timers.push(
          setTimeout(
            () => {
              const pick = Math.random();
              if (pick < 0.35) phone();
              else if (pick < 0.7) burst(0.35, 0.6, 700);
              else question();
              schedule();
            },
            12000 + Math.random() * 14000,
          ),
        );
      };
      schedule();
    }
    return {
      stop: () => {
        timers.forEach(clearTimeout);
        applause();
        setTimeout(() => void context.close(), 2600);
        try {
          window.speechSynthesis?.cancel();
        } catch {
          // Nothing to cancel.
        }
      },
    };
  } catch {
    return undefined;
  }
}

function StageMode() {
  const [level, setLevel] = useState<"sala" | "reto" | null>(null);
  const stage = useRef<Stage | undefined>(undefined);
  useEffect(() => () => stage.current?.stop(), []);
  function toggle(next: "sala" | "reto") {
    stage.current?.stop();
    stage.current = undefined;
    if (level === next) {
      setLevel(null);
      return;
    }
    stage.current = startStage(next);
    setLevel(stage.current ? next : null);
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Modo escenario">
      <button
        type="button"
        aria-pressed={level === "sala"}
        className={`${chip} ${level === "sala" ? chipOn : chipOff}`}
        onClick={() => toggle("sala")}
        title="Murmullo de sala y aplausos al empezar y terminar"
      >
        {level === "sala" ? "Detener escenario" : "Modo escenario"}
      </button>
      <button
        type="button"
        aria-pressed={level === "reto"}
        className={`${chip} ${level === "reto" ? chipOn : chipOff}`}
        onClick={() => toggle("reto")}
        title="Además: un teléfono, una tos o una pregunta inesperada"
      >
        {level === "reto" ? "Detener" : "Con distracciones"}
      </button>
      {level && (
        <span className="text-xs text-slate-400">
          Si te grabas, usa audífonos para que el micrófono no capte la audiencia.
        </span>
      )}
    </div>
  );
}

/* ----------------------------- Anexo F · Historias ---------------------------- */

type Story = {
  title: string;
  lesson: string;
  situation: string;
  conflict: string;
  change: string;
  emotion: string;
  topics: string;
  length: string;
};
const lengths = ["30 segundos", "1 minuto", "3 minutos"];

function StoryBank({ unit, answers, onAnswer, preview, accountId, onDraftChange }: ToolProps) {
  const data = useMemo(() => storyBank(annexSections(unit)), [unit]);
  const stories = savedEntries<Story>(answers, unit.id, "h");
  const blank: Story = {
    title: "",
    lesson: "",
    situation: "",
    conflict: "",
    change: "",
    emotion: "",
    topics: "",
    length: lengths[1],
  };
  const [draft, setDraft] = useState<Story>(blank);
  const [query, setQuery] = useState("");
  const [practice, setPractice] = useState<string>();
  const formRef = useRef<HTMLDivElement>(null);
  const shown = stories.filter((story) =>
    `${story.title} ${story.lesson} ${story.topics}`.toLowerCase().includes(query.toLowerCase()),
  );
  const field = (key: keyof Story, label: string, placeholder: string, area = false) => (
    <div className="space-y-1.5">
      <Label htmlFor={`historia-${key}`} className="text-slate-200">
        {label}
      </Label>
      {area ? (
        <Textarea
          id={`historia-${key}`}
          className={fieldClass}
          value={draft[key]}
          placeholder={placeholder}
          onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
        />
      ) : (
        <Input
          id={`historia-${key}`}
          className={fieldClass}
          value={draft[key]}
          placeholder={placeholder}
          onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
        />
      )}
    </div>
  );
  const seconds = (length: string) =>
    length.startsWith("30") ? 30 : length.startsWith("3") ? 180 : 60;

  return (
    <div className="space-y-5">
      <Intro sections={data.guide} />
      {data.structure.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-3">
          {data.structure.map((part, index) => (
            <div key={part.name} className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
              <p className="font-semibold text-amber-200">
                {index + 1}. {part.name}
              </p>
              <p className="text-sm text-slate-300">{part.description}</p>
            </div>
          ))}
        </div>
      )}

      <section ref={formRef} className={`${card} scroll-mt-6 space-y-4`}>
        <h3 className="font-display text-2xl text-amber-200">Guarda una historia</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("title", "Título corto", "La junta en la que nadie habló")}
          {field("lesson", "Su enseñanza en una frase", "Escuchar antes de proponer")}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {field("situation", "1. Situación", "Dónde, cuándo y quién", true)}
          {field("conflict", "2. Conflicto", "Qué salió mal o qué estaba en juego", true)}
          {field("change", "3. Cambio", "Qué pasó al final y qué aprendiste", true)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("emotion", "Emoción principal", "Frustración, alivio, orgullo…")}
          {field("topics", "¿Para qué temas sirve?", "Liderazgo, servicio al cliente…")}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Duración">
          <span className="text-sm text-slate-300">Duración:</span>
          {lengths.map((length) => (
            <button
              key={length}
              type="button"
              role="radio"
              aria-checked={draft.length === length}
              className={`${chip} ${draft.length === length ? chipOn : chipOff}`}
              onClick={() => setDraft({ ...draft, length })}
            >
              {length}
            </button>
          ))}
        </div>
        <Button
          type="button"
          disabled={!draft.title.trim() || !draft.lesson.trim()}
          onClick={() => {
            onAnswer(`${unit.id}:h-${newEntryId()}`, JSON.stringify(draft));
            setDraft(blank);
          }}
        >
          <BookmarkPlus aria-hidden="true" /> Guardar en mi banco de historias
        </Button>
      </section>

      {data.prompts.length > 0 && (
        <section className={`${card} space-y-3`}>
          <h3 className="font-display text-xl text-amber-200">¿No sabes qué historia contar?</h3>
          <p className="text-sm text-slate-300">
            Toca una pregunta para usarla como punto de partida.
          </p>
          <div className="flex flex-wrap gap-2">
            {data.prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-left text-slate-100 hover:border-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                onClick={() => {
                  setDraft({ ...draft, situation: prompt });
                  formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section className={`${card} space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl text-amber-200">
              Mi banco de historias ({stories.length})
            </h3>
            <Input
              aria-label="Buscar por enseñanza o tema"
              className={`${fieldClass} max-w-xs`}
              placeholder="Buscar por enseñanza o tema"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <ul className="space-y-3">
            {shown.map((story) => (
              <li
                key={story.id}
                className="space-y-2 rounded-xl border border-slate-700 p-3 text-sm text-slate-200"
              >
                <p className="font-display text-xl text-slate-50">{story.title}</p>
                <p className="text-amber-200">Enseñanza: {story.lesson}</p>
                {(story.situation || story.conflict || story.change) && (
                  <p>
                    {[story.situation, story.conflict, story.change].filter(Boolean).join(" → ")}
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  {story.length}
                  {story.emotion && ` · ${story.emotion}`}
                  {story.topics && ` · ${story.topics}`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setPractice(practice === story.id ? undefined : story.id)}
                  >
                    <Play aria-hidden="true" />{" "}
                    {practice === story.id ? "Cerrar práctica" : "Practicar en voz alta"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-slate-300"
                    onClick={() => onAnswer(`${unit.id}:h-${story.id}`, "")}
                  >
                    <Trash2 aria-hidden="true" /> Quitar
                  </Button>
                </div>
                {practice === story.id && (
                  <div className="space-y-3 rounded-xl border border-slate-600 p-3">
                    <Timer phases={[seconds(story.length)]} />
                    <RecordToggle
                      id={`historia-${story.id}`}
                      goal={[Math.round(seconds(story.length) * 0.7), seconds(story.length) + 15]}
                      preview={preview}
                      accountId={accountId}
                      onDraftChange={onDraftChange}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Guide sections={data.guide.filter(({ title }) => title)} />
    </div>
  );
}

/* ---------------------------- Anexo G · Planificador --------------------------- */

type PlanPoint = { text: string; minutes: number };
type Plan = {
  name: string;
  available: number;
  audience: string[];
  purpose: string;
  opening: string;
  points: PlanPoint[];
  closing: string;
  checks: string[];
  updated: string;
};

function SpeechPlanner({ unit, answers, onAnswer, preview, accountId, onDraftChange }: ToolProps) {
  const data = useMemo(() => speechPlanner(annexSections(unit)), [unit]);
  const plans = savedEntries<Plan>(answers, unit.id, "p");
  const blank = (): Plan => ({
    name: "",
    available: 5,
    audience: data.audience.map(() => ""),
    purpose: "",
    opening: "",
    points: [
      { text: "", minutes: 1 },
      { text: "", minutes: 1 },
      { text: "", minutes: 1 },
    ],
    closing: "",
    checks: [],
    updated: today(),
  });
  const [id, setId] = useState<string>();
  const [plan, setPlan] = useState<Plan>(blank);
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [rehearse, setRehearse] = useState(false);
  const openingMinutes = 0.75;
  const closingMinutes = 0.5;
  const timing = planTiming(
    [openingMinutes, ...plan.points.map(({ minutes }) => minutes), closingMinutes],
    plan.available,
  );

  function save(next = plan) {
    const key = id ?? newEntryId();
    onAnswer(`${unit.id}:p-${key}`, JSON.stringify({ ...next, updated: today() }));
    setId(key);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }
  function update(change: Partial<Plan>) {
    setPlan({ ...plan, ...change });
  }
  const steps = ["1 · Audiencia", "2 · Estructura y tiempos", "3 · Día de la presentación"];
  const phases = [
    Math.round(openingMinutes * 60),
    ...plan.points.map(({ minutes }) => Math.max(10, Math.round(minutes * 60))),
    Math.round(closingMinutes * 60),
  ];

  return (
    <div className="space-y-5">
      <Intro sections={data.guide} />
      <section className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[12rem] flex-1 space-y-1.5">
            <Label htmlFor="plan-nombre" className="text-slate-200">
              Mi presentación
            </Label>
            <Input
              id="plan-nombre"
              className={fieldClass}
              placeholder="Ejemplo: Resultados del trimestre ante dirección"
              value={plan.name}
              onChange={(event) => update({ name: event.target.value })}
            />
          </div>
          <div className="w-28 space-y-1.5">
            <Label htmlFor="plan-minutos" className="text-slate-200">
              Minutos
            </Label>
            <Input
              id="plan-minutos"
              type="number"
              min={1}
              max={120}
              className={fieldClass}
              value={plan.available}
              onChange={(event) => update({ available: Number(event.target.value) })}
            />
          </div>
          {plans.length > 0 && (
            <div className="space-y-1.5">
              <Label htmlFor="plan-abrir" className="text-slate-200">
                Abrir un plan guardado
              </Label>
              <select
                id="plan-abrir"
                className={`h-10 rounded-md border px-3 ${fieldClass}`}
                value={id ?? ""}
                onChange={(event) => {
                  const chosen = plans.find((item) => item.id === event.target.value);
                  if (chosen) {
                    const { id: chosenId, ...rest } = chosen;
                    setId(chosenId);
                    setPlan({ ...blank(), ...rest });
                  } else {
                    setId(undefined);
                    setPlan(blank());
                  }
                  setStep(0);
                }}
              >
                <option value="">Plan nuevo</option>
                {plans.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name || "Sin nombre"} · {item.updated}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pasos del plan">
          {steps.map((name, index) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={step === index}
              className={`${chip} ${step === index ? chipOn : chipOff}`}
              onClick={() => setStep(index)}
            >
              {name}
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-4" role="tabpanel">
            {data.audience.map((question, index) => (
              <div key={question} className="space-y-1.5">
                <Label htmlFor={`plan-aud-${index}`} className="text-slate-200">
                  {question}
                </Label>
                <Textarea
                  id={`plan-aud-${index}`}
                  className={`${fieldClass} min-h-16`}
                  value={plan.audience[index] ?? ""}
                  onChange={(event) => {
                    const audience = [...plan.audience];
                    audience[index] = event.target.value;
                    update({ audience });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4" role="tabpanel">
            <div className="space-y-1.5">
              <Label htmlFor="plan-proposito" className="text-slate-200">
                Mi propósito en una frase: qué quiero que piensen, sientan o hagan
              </Label>
              <Input
                id="plan-proposito"
                className={fieldClass}
                value={plan.purpose}
                onChange={(e) => update({ purpose: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="plan-apertura" className="text-slate-200">
                Mi primer minuto (abre con uno de los cinco recursos)
              </Label>
              <Textarea
                id="plan-apertura"
                className={fieldClass}
                value={plan.opening}
                onChange={(e) => update({ opening: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-200">Mis puntos y sus minutos</p>
              {plan.points.map((point, index) => (
                <div key={index} className="flex flex-wrap items-center gap-2">
                  <span className="w-6 text-amber-200">{index + 1}.</span>
                  <Input
                    aria-label={`Punto ${index + 1}`}
                    className={`${fieldClass} min-w-[12rem] flex-1`}
                    value={point.text}
                    onChange={(event) => {
                      const points = [...plan.points];
                      points[index] = { ...point, text: event.target.value };
                      update({ points });
                    }}
                  />
                  <Input
                    aria-label={`Minutos del punto ${index + 1}`}
                    type="number"
                    min={0.5}
                    step={0.5}
                    className={`${fieldClass} w-24`}
                    value={point.minutes}
                    onChange={(event) => {
                      const points = [...plan.points];
                      points[index] = { ...point, minutes: Number(event.target.value) };
                      update({ points });
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-slate-300"
                    aria-label={`Quitar el punto ${index + 1}`}
                    disabled={plan.points.length <= 1}
                    onClick={() =>
                      update({ points: plan.points.filter((_, position) => position !== index) })
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              ))}
              {plan.points.length < 5 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => update({ points: [...plan.points, { text: "", minutes: 1 }] })}
                >
                  Agregar un punto
                </Button>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="plan-cierre" className="text-slate-200">
                Mi último minuto: lo que quiero que recuerden o hagan
              </Label>
              <Textarea
                id="plan-cierre"
                className={fieldClass}
                value={plan.closing}
                onChange={(e) => update({ closing: e.target.value })}
              />
            </div>
            <p
              className={`rounded-xl px-4 py-3 text-sm ${timing.over ? "bg-rose-500/15 text-rose-100" : "bg-emerald-400/10 text-emerald-100"}`}
              role="status"
            >
              Planeado: <b>{timing.used} min</b> de {plan.available} min disponibles.{" "}
              {timing.over
                ? `Te pasas del tiempo con margen (${timing.target} min). Recorta ${Math.abs(timing.left)} min.`
                : `Te quedan ${timing.left} min de colchón para preguntas o imprevistos.`}{" "}
              Incluye apertura y cierre.
            </p>
            <Button type="button" variant="outline" onClick={() => setRehearse(!rehearse)}>
              <Play aria-hidden="true" /> {rehearse ? "Cerrar el ensayo" : "Ensayar por secciones"}
            </Button>
            {rehearse && (
              <div className="space-y-3 rounded-xl border border-slate-600 p-4">
                <Timer
                  phases={phases}
                  labels={[
                    "Apertura",
                    ...plan.points.map((point, index) => point.text || `Punto ${index + 1}`),
                    "Cierre",
                  ]}
                />
                <RecordToggle
                  id={`plan-${id ?? "nuevo"}`}
                  goal={[Math.round(timing.used * 60 * 0.8), Math.round(timing.used * 60) + 20]}
                  preview={preview}
                  accountId={accountId}
                  onDraftChange={onDraftChange}
                />
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4 lg:grid-cols-2" role="tabpanel">
            {data.checklist.map((group) => (
              <fieldset
                key={group.title}
                className="space-y-2 rounded-xl border border-slate-700 p-3"
              >
                <legend className="px-1 font-semibold text-amber-200">{group.title}</legend>
                {group.items.map((item) => {
                  const key = `${group.title}:${item}`;
                  const on = plan.checks.includes(key);
                  return (
                    <label key={item} className="flex items-start gap-2 text-slate-100">
                      <input
                        type="checkbox"
                        className="mt-1 size-4 accent-amber-300"
                        checked={on}
                        onChange={() => {
                          const checks = on
                            ? plan.checks.filter((value) => value !== key)
                            : [...plan.checks, key];
                          const next = { ...plan, checks };
                          setPlan(next);
                          if (id) save(next);
                        }}
                      />
                      <span>{item}</span>
                    </label>
                  );
                })}
              </fieldset>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={() => save()} disabled={!plan.name.trim()}>
            {saved ? <Check aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
            {saved ? "¡Guardado!" : id ? "Guardar cambios" : "Guardar plan"}
          </Button>
          {id && (
            <Button
              type="button"
              variant="ghost"
              className="text-slate-300"
              onClick={() => {
                onAnswer(`${unit.id}:p-${id}`, "");
                setId(undefined);
                setPlan(blank());
              }}
            >
              <Trash2 aria-hidden="true" /> Borrar este plan
            </Button>
          )}
          {!plan.name.trim() && (
            <span className="text-xs text-slate-400">Ponle nombre para guardarlo.</span>
          )}
        </div>
      </section>
      <Guide sections={data.guide.filter(({ title }) => title)} />
    </div>
  );
}
