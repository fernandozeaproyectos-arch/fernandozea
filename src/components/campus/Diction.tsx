import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReadingText } from "./ReadingText";
import type { CourseUnit } from "./types";
import {
  annexSections,
  diction,
  ROUNDS,
  twisterTiming,
  type AnnexSection,
  type DictionSound,
  type WarmupStep,
} from "./annex-tools";

const card = "rounded-2xl border border-slate-600/80 bg-slate-950/70 p-4 sm:p-6";
const chip =
  "rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300";
const chipOn = "border-amber-300 bg-amber-300 text-slate-950";
const chipOff = "border-slate-600 bg-slate-900 text-slate-200 hover:border-sky-300";

type Mastered = Record<string, { rating: number; date: string }>;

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
    // A convenience only.
  }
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

type Props = { unit: CourseUnit; accountId: string; recorder: ReactNode };

/** Anexo J: warm-up, tongue twisters by sound in three levels and three rounds, and word pairs. */
export function DictionTool({ unit, accountId, recorder }: Props) {
  const data = useMemo(() => diction(annexSections(unit)), [unit]);
  const [soundIndex, setSoundIndex] = useState(0);
  const sound = data.sounds[soundIndex] ?? data.sounds[0];
  const key = `diccion:${accountId}:${unit.id}`;
  const [mastered, setMastered] = useState<Mastered>({});
  useEffect(() => setMastered(readLocal(key, {})), [key]);

  function master(id: string, rating: number) {
    const next = { ...mastered, [id]: { rating, date: new Date().toLocaleDateString("en-CA") } };
    setMastered(next);
    writeLocal(key, next);
  }

  if (!sound) return null;
  return (
    <div className="space-y-5">
      {data.guide
        .find(({ title }) => !title)
        ?.paragraphs.slice(0, 1)
        .map((text) => (
          <p key={text} className="text-lg text-slate-100 sm:text-xl">
            <ReadingText text={text} />
          </p>
        ))}
      {data.warmup.length > 0 && <Warmup steps={data.warmup} />}

      <section className={`${card} space-y-4`} aria-label="Trabalenguas por sonido">
        <h3 className="font-display text-xl text-amber-200">Elige el sonido que vas a entrenar</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sonido">
          {data.sounds.map((item, index) => {
            const done = item.twisters.filter(({ level }) => mastered[`${item.name}:${level}`]);
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={index === soundIndex}
                className={`${chip} ${index === soundIndex ? chipOn : chipOff}`}
                onClick={() => setSoundIndex(index)}
              >
                {item.name}
                {done.length > 0 && (
                  <span className="ml-1.5 font-normal">
                    · {done.length}/{item.twisters.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <SoundCard sound={sound} />
        <TwisterTrainer key={sound.name} sound={sound} mastered={mastered} onMaster={master} />
        {sound.pairs.length > 0 && (
          <div className="space-y-3 rounded-xl border border-slate-700 p-4">
            <p className="font-semibold text-sky-200">Pares de palabras</p>
            {sound.pairsTip && <p className="text-slate-200">{sound.pairsTip}</p>}
            <ul className="flex flex-wrap gap-2">
              {sound.pairs.map(([first, second]) => (
                <li
                  key={first}
                  className="rounded-xl border border-slate-600 bg-slate-900 px-4 py-2 text-lg text-slate-50"
                >
                  {first} <span className="text-slate-500">/</span> {second}
                </li>
              ))}
            </ul>
          </div>
        )}
        {recorder}
      </section>

      <Guide sections={data.guide} />
    </div>
  );
}

function SoundCard({ sound }: { sound: DictionSound }) {
  const rows: [string, string][] = [
    ["Para quién", sound.forWhom],
    ["Cómo se articula", sound.how],
    ["Error frecuente", sound.mistake],
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {rows
        .filter(([, text]) => text)
        .map(([label, text]) => (
          <div key={label} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
            <dt className="text-sm font-semibold uppercase tracking-[0.08em] text-amber-200">
              {label}
            </dt>
            <dd className="mt-1 text-slate-100">{text}</dd>
          </div>
        ))}
    </dl>
  );
}

type Phase = "idle" | "count" | "run" | "ask" | "rate" | "done";

function TwisterTrainer({
  sound,
  mastered,
  onMaster,
}: {
  sound: DictionSound;
  mastered: Mastered;
  onMaster: (id: string, rating: number) => void;
}) {
  const [levelIndex, setLevelIndex] = useState(0);
  const twister = sound.twisters[levelIndex] ?? sound.twisters[0];
  const id = `${sound.name}:${twister.level}`;
  const [round, setRound] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(3);
  const [word, setWord] = useState(-1);
  const timing = useMemo(() => twisterTiming(twister.text, ROUNDS[round].rate), [twister, round]);

  function chooseLevel(index: number) {
    setLevelIndex(index);
    setRound(0);
    setUnlocked(0);
    setPhase("idle");
    setWord(-1);
  }

  function startRound(index: number) {
    setRound(index);
    setWord(-1);
    setCount(3);
    setPhase("count");
  }

  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      beep(true);
      setPhase("run");
      return;
    }
    beep();
    const timer = window.setTimeout(() => setCount(count - 1), 700);
    return () => window.clearTimeout(timer);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== "run") return;
    let index = 0;
    let timer = 0;
    const next = () => {
      if (index >= timing.length) {
        setWord(timing.length);
        setPhase("ask");
        return;
      }
      setWord(index);
      timer = window.setTimeout(next, timing[index].seconds * 1000);
      index += 1;
    };
    next();
    return () => window.clearTimeout(timer);
  }, [phase, timing]);

  function clean(yes: boolean) {
    if (!yes) {
      setPhase("idle");
      setWord(-1);
      return;
    }
    if (round < ROUNDS.length - 1) {
      setUnlocked(Math.max(unlocked, round + 1));
      setPhase("idle");
      setWord(-1);
      setRound(round + 1);
    } else setPhase("rate");
  }

  const seconds = timing.reduce((total, { seconds: value }) => total + value, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Nivel del trabalenguas">
        {sound.twisters.map((item, index) => (
          <button
            key={item.level}
            type="button"
            aria-pressed={index === levelIndex}
            className={`${chip} ${index === levelIndex ? chipOn : chipOff}`}
            onClick={() => chooseLevel(index)}
          >
            Nivel {item.level}
            {mastered[`${sound.name}:${item.level}`] && (
              <Check aria-label="dominado" className="ml-1 inline size-4" />
            )}
          </button>
        ))}
      </div>

      <div className="relative rounded-2xl border border-amber-300/40 bg-gradient-to-br from-slate-900 to-slate-950 p-5 sm:p-7">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-200">
          Vuelta {round + 1} · {ROUNDS[round].name} · unos {Math.round(seconds)} segundos
        </p>
        <p className="mt-3 font-display text-2xl leading-relaxed sm:text-3xl" aria-live="off">
          {timing.map(({ word: text }, index) => (
            <span
              key={index}
              className={
                index === word
                  ? "rounded bg-amber-300 px-1 text-slate-950"
                  : word > index
                    ? "text-slate-400"
                    : "text-slate-50"
              }
            >
              {text}{" "}
            </span>
          ))}
        </p>
        {phase === "count" && (
          <div className="absolute inset-0 grid place-items-center rounded-2xl bg-slate-950/80">
            <span className="font-display text-7xl tabular-nums text-amber-200">{count}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Vueltas">
        {ROUNDS.map((item, index) => (
          <Button
            key={item.name}
            type="button"
            variant={index === round ? "default" : "outline"}
            disabled={index > unlocked || phase === "count" || phase === "run"}
            onClick={() => startRound(index)}
            className={index === round ? undefined : "text-slate-100"}
          >
            <Play aria-hidden="true" /> Vuelta {index + 1} · {item.name}
          </Button>
        ))}
      </div>
      {phase === "idle" && unlocked === 0 && round === 0 && (
        <p className="text-sm text-slate-300">
          La vuelta normal se abre cuando la lenta te salga limpia, y la rápida cuando la normal te
          salga limpia.
        </p>
      )}

      {phase === "ask" && (
        <div className="space-y-3 rounded-xl border border-sky-300/40 p-4" role="group">
          <p className="font-semibold text-sky-200">
            ¿Te salió limpio? ¿Dijiste todas las sílabas sin trabarte?
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => clean(true)}>
              <Check aria-hidden="true" /> Sí, salió limpio
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => clean(false)}
              className="text-slate-100"
            >
              <RotateCcw aria-hidden="true" /> No, lo repito
            </Button>
          </div>
        </div>
      )}

      {phase === "rate" && (
        <div className="space-y-3 rounded-xl border border-emerald-300/40 p-4">
          <p className="font-semibold text-emerald-200">
            ¡Vuelta rápida lograda! Califica tu claridad del 1 al 5.
          </p>
          <div className="flex gap-2" role="radiogroup" aria-label="Claridad">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={false}
                className={`${chip} ${chipOff} min-w-11`}
                onClick={() => {
                  onMaster(id, value);
                  setPhase("done");
                }}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === "done" && (
        <div className="space-y-2 rounded-xl border border-emerald-300/40 p-4">
          <p className="font-semibold text-emerald-200">Trabalenguas dominado.</p>
          <p className="text-slate-200">
            {levelIndex < sound.twisters.length - 1
              ? "Pasa al siguiente nivel o repite este mañana para fijarlo."
              : "Dominaste los tres niveles de este sonido. Repasa uno al día y prueba otro sonido."}
          </p>
          {levelIndex < sound.twisters.length - 1 && (
            <Button type="button" onClick={() => chooseLevel(levelIndex + 1)}>
              <SkipForward aria-hidden="true" /> Siguiente nivel
            </Button>
          )}
        </div>
      )}

      {mastered[id] && phase !== "done" && (
        <p className="text-sm text-emerald-300">
          Ya lo dominaste (claridad {mastered[id].rating} de 5, el {mastered[id].date}).
        </p>
      )}
    </div>
  );
}

function Warmup({ steps }: { steps: WarmupStep[] }) {
  const [index, setIndex] = useState(-1);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const step = steps[index];
  const tick = useRef(0);

  useEffect(() => {
    if (!running || !step) return;
    tick.current = window.setInterval(() => setLeft((value) => value - 1), 1000);
    return () => window.clearInterval(tick.current);
  }, [running, step]);

  useEffect(() => {
    if (!running || left > 0) return;
    beep(true);
    if (index < steps.length - 1) {
      setIndex(index + 1);
      setLeft(steps[index + 1].seconds);
    } else {
      setRunning(false);
      setIndex(steps.length);
    }
  }, [left, running, index, steps]);

  function start() {
    setIndex(0);
    setLeft(steps[0].seconds);
    setRunning(true);
    beep();
  }

  const total = steps.reduce((sum, item) => sum + item.seconds, 0);
  const finished = index >= steps.length;

  return (
    <section className={`${card} space-y-4`} aria-label="Calentamiento">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl text-amber-200">
          Calentamiento · {Math.round(total / 60)} minutos
        </h3>
        <div className="flex flex-wrap gap-2">
          {index < 0 || finished ? (
            <Button type="button" onClick={start}>
              <Play aria-hidden="true" />
              {finished ? "Repetir calentamiento" : "Empezar calentamiento"}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRunning(!running)}
                className="text-slate-100"
              >
                {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                {running ? "Pausa" : "Seguir"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLeft(0)}
                className="text-slate-100"
              >
                <SkipForward aria-hidden="true" /> Siguiente ejercicio
              </Button>
            </>
          )}
        </div>
      </div>
      {step ? (
        <div className="campus-rise rounded-2xl border border-amber-300/40 bg-gradient-to-br from-slate-900 to-slate-950 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-200">
            Ejercicio {index + 1} de {steps.length} · quedan {left} s
          </p>
          <p className="mt-2 font-display text-2xl text-slate-50">{step.name}</p>
          <p className="mt-2 text-lg text-slate-100">{step.text}</p>
        </div>
      ) : finished ? (
        <p className="text-emerald-300">Listo: tu boca ya está preparada para los trabalenguas.</p>
      ) : (
        <ol className="grid gap-2 sm:grid-cols-2">
          {steps.map((item, position) => (
            <li key={item.name} className="rounded-xl border border-slate-700 p-3 text-slate-100">
              <span className="font-semibold text-sky-200">
                {position + 1}. {item.name} ({item.seconds} s)
              </span>
              <span className="mt-1 block text-sm text-slate-300">{item.text}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Guide({ sections }: { sections: AnnexSection[] }) {
  const parts = sections.filter(({ title }) => title);
  if (!parts.length) return null;
  return (
    <section className={`${card} space-y-5 text-base text-slate-100`}>
      {parts.map((section) => (
        <div key={section.title} className="space-y-2">
          <h3 className="font-display text-lg text-amber-200">{section.title}</h3>
          {section.paragraphs.map((text, index) => (
            <p key={index} className={text.startsWith("•") ? "pl-4" : undefined}>
              <ReadingText text={text} />
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}
