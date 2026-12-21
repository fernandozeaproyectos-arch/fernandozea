import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  Camera,
  CameraOff,
  Circle,
  Download,
  Maximize,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReadingText } from "./ReadingText";
import type { CourseUnit } from "./types";
import {
  annexSections,
  scriptSeconds,
  teleprompter,
  tokenSeconds,
  type AnnexSection,
  type PromptScript,
} from "./annex-tools";

const card = "rounded-2xl border border-slate-600/80 bg-slate-950/70 p-4 sm:p-6";
const chip =
  "rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300";
const chipOn = "border-amber-300 bg-amber-300 text-slate-950";
const chipOff = "border-slate-600 bg-slate-900 text-slate-200 hover:border-sky-300";

const MIN_WPM = 60;
const MAX_WPM = 200;
const SIZES = [
  { label: "Chica", className: "text-xl leading-[1.7] sm:text-3xl" },
  { label: "Mediana", className: "text-2xl leading-[1.7] sm:text-4xl" },
  { label: "Grande", className: "text-3xl leading-[1.65] sm:text-5xl" },
];
const mimeCandidates = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];

const seconds = (value: number) => {
  const whole = Math.round(value);
  return whole < 60 ? `${whole} s` : `${Math.floor(whole / 60)} min ${whole % 60} s`;
};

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

type Props = { unit: CourseUnit; accountId: string };

/** Anexo I: short scripts in four levels, read on a scrolling prompter with adjustable speed. */
export function TeleprompterTool({ unit, accountId }: Props) {
  const data = useMemo(() => teleprompter(annexSections(unit)), [unit]);
  const [levelIndex, setLevelIndex] = useState(0);
  const level = data.levels[levelIndex] ?? data.levels[0];
  const [scriptIndex, setScriptIndex] = useState(0);
  const script = level?.scripts[scriptIndex] ?? level?.scripts[0];
  const doneKey = `teleprompter:${accountId}:${unit.id}`;
  const [done, setDone] = useState<Record<string, number>>({});
  useEffect(() => setDone(readLocal(doneKey, {})), [doneKey]);

  function finished(title: string, wpm: number) {
    const next = { ...done, [title]: Math.max(done[title] ?? 0, wpm) };
    setDone(next);
    writeLocal(doneKey, next);
  }

  if (!level || !script) return null;
  return (
    <div className="space-y-5">
      <Intro sections={data.guide} />
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Nivel">
          {data.levels.map((item, index) => (
            <button
              key={item.number}
              type="button"
              aria-pressed={index === levelIndex}
              className={`${chip} ${index === levelIndex ? chipOn : chipOff}`}
              onClick={() => {
                setLevelIndex(index);
                setScriptIndex(0);
              }}
            >
              Nivel {item.number} · {item.name}
            </button>
          ))}
        </div>
        <p className="text-slate-200">
          {level.description} Velocidad sugerida:{" "}
          <b className="text-amber-200">{level.wpm} palabras por minuto</b>.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {level.scripts.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={index === scriptIndex}
              onClick={() => setScriptIndex(index)}
              className={`rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                index === scriptIndex
                  ? "border-amber-300 bg-amber-300/10"
                  : "border-slate-700 bg-slate-900/60 hover:border-sky-300"
              }`}
            >
              <span className="block font-semibold text-slate-50">{item.title}</span>
              <span className="mt-1 block text-sm text-slate-300">
                {item.words} palabras · {seconds(scriptSeconds(item, level.wpm))} a {level.wpm} ppm
                {done[item.title] ? (
                  <span className="text-emerald-300"> · Leído a {done[item.title]} ppm</span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </div>
      <Prompter
        key={`${level.number}:${script.title}`}
        script={script}
        suggested={level.wpm}
        onFinish={(wpm) => finished(script.title, wpm)}
      />
      <Guide sections={data.guide} />
    </div>
  );
}

function Intro({ sections }: { sections: AnnexSection[] }) {
  const first = sections.find(({ title }) => !title);
  if (!first) return null;
  return (
    <div className="space-y-2 text-lg text-slate-100 sm:text-xl">
      {first.paragraphs.slice(0, 1).map((text, index) => (
        <p key={index}>
          <ReadingText text={text} />
        </p>
      ))}
    </div>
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

type State = "ready" | "countdown" | "run" | "pause" | "done";

function Prompter({
  script,
  suggested,
  onFinish,
}: {
  script: PromptScript;
  suggested: number;
  onFinish: (wpm: number) => void;
}) {
  const tokens = useMemo(() => script.paragraphs.flat(), [script]);
  const starts = useMemo(() => {
    const list: number[] = [];
    let index = 0;
    for (const paragraph of script.paragraphs) {
      list.push(index);
      index += paragraph.length;
    }
    return list;
  }, [script]);
  const [wpm, setWpm] = useState(suggested);
  const [size, setSize] = useState(1);
  const [state, setState] = useState<State>("ready");
  const [count, setCount] = useState(3);
  const [current, setCurrent] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tokenRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const position = useRef(0); // token index with fraction
  const scroll = useRef(0);
  const clock = useRef(0);
  const speed = useRef(wpm);
  speed.current = wpm;
  const slowest = useRef(wpm);

  // Camera and recording stay on this device: nothing is uploaded.
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const [camera, setCamera] = useState(false);
  const [record, setRecord] = useState(false);
  const [clip, setClip] = useState<{ url: string; type: string }>();
  const [message, setMessage] = useState("");

  const total = scriptSeconds(script, wpm);

  useEffect(
    () => () => {
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((item) => item.stop());
    },
    [],
  );
  useEffect(() => () => void (clip && URL.revokeObjectURL(clip.url)), [clip]);

  // Place the reading line on the current token.
  function place(immediate = false) {
    const box = frame.current;
    const index = Math.min(Math.floor(position.current), tokens.length - 1);
    const node = tokenRefs.current[index];
    if (!box || !node || !track.current) return;
    const line = box.clientHeight * 0.36;
    const target = Math.max(0, node.offsetTop + node.offsetHeight / 2 - line);
    scroll.current = immediate ? target : scroll.current + (target - scroll.current) * 0.12;
    track.current.style.transform = `translateY(${-scroll.current}px)`;
  }

  useEffect(() => {
    place(true);
    // Re-place when the font size or the frame changes.
    const observer = new ResizeObserver(() => place(true));
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  useEffect(() => {
    if (state !== "countdown") return;
    if (count === 0) {
      setState("run");
      return;
    }
    const timer = window.setTimeout(() => setCount(count - 1), 800);
    return () => window.clearTimeout(timer);
  }, [state, count]);

  useEffect(() => {
    if (state !== "run") return;
    let last = performance.now();
    let id = 0;
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      clock.current += dt;
      slowest.current = Math.min(slowest.current, speed.current);
      let budget = dt;
      while (budget > 0 && position.current < tokens.length) {
        const index = Math.floor(position.current);
        const cost = tokenSeconds(tokens[index], speed.current);
        const left = (1 - (position.current - index)) * cost;
        if (budget >= left) {
          budget -= left;
          position.current = index + 1;
        } else {
          position.current += budget / cost;
          budget = 0;
        }
      }
      place();
      setCurrent(Math.floor(position.current));
      setElapsed(clock.current);
      if (position.current >= tokens.length) {
        setState("done");
        stopRecording();
        onFinish(Math.round(slowest.current));
        return;
      }
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, tokens]);

  function onKey(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select")) return;
    if (event.key === " " && !target.closest("button")) {
      event.preventDefault();
      toggle();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      changeSpeed(5);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      changeSpeed(-5);
    }
  }

  function changeSpeed(delta: number) {
    setWpm((value) => Math.min(MAX_WPM, Math.max(MIN_WPM, value + delta)));
  }

  function reset() {
    stopRecording();
    position.current = 0;
    clock.current = 0;
    slowest.current = speed.current;
    setCurrent(0);
    setElapsed(0);
    setCount(3);
    setState("ready");
    place(true);
  }

  function begin() {
    if (state === "done") {
      position.current = 0;
      clock.current = 0;
      setCurrent(0);
      setElapsed(0);
      place(true);
    }
    slowest.current = speed.current;
    if (record && stream.current) startRecording();
    setCount(3);
    setState("countdown");
    frame.current?.parentElement?.focus({ preventScroll: true });
  }

  function toggle() {
    if (state === "run") setState("pause");
    else if (state === "pause") setState("run");
    else if (state === "ready" || state === "done") begin();
  }

  async function toggleCamera() {
    if (camera) {
      stopRecording();
      stream.current?.getTracks().forEach((item) => item.stop());
      stream.current = null;
      setCamera(false);
      setRecord(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("Tu navegador no permite usar la cámara aquí. Prueba en Chrome, Edge o Safari.");
      return;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: true,
      });
      stream.current = media;
      if (video.current) {
        video.current.srcObject = media;
        void video.current.play().catch(() => {});
      }
      setCamera(true);
      setMessage("");
    } catch {
      setMessage("No se pudo abrir la cámara. Revisa que el navegador tenga permiso.");
    }
  }

  function startRecording() {
    const media = stream.current;
    const mimeType =
      typeof MediaRecorder !== "undefined"
        ? mimeCandidates.find((mime) => MediaRecorder.isTypeSupported(mime))
        : undefined;
    if (!media || !mimeType) {
      setMessage("Tu navegador no permite grabar video aquí.");
      return;
    }
    if (clip) URL.revokeObjectURL(clip.url);
    setClip(undefined);
    const capture = new MediaRecorder(media, { mimeType, videoBitsPerSecond: 1500000 });
    const chunks: Blob[] = [];
    capture.ondataavailable = ({ data }) => {
      if (data.size) chunks.push(data);
    };
    capture.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType.split(";")[0] });
      if (blob.size) setClip({ url: URL.createObjectURL(blob), type: blob.type });
    };
    capture.start(500);
    recorder.current = capture;
  }

  function stopRecording() {
    if (recorder.current?.state === "recording") recorder.current.stop();
    recorder.current = null;
  }

  function expand() {
    const box = frame.current?.parentElement;
    if (!box) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void box.requestFullscreen?.().catch(() => {});
  }

  const recording = recorder.current?.state === "recording";
  const progress = tokens.length ? Math.min(1, current / tokens.length) : 0;

  return (
    <section
      className={`${card} space-y-4`}
      aria-label={`Teleprompter: ${script.title}`}
      onKeyDown={onKey}
    >
      <div
        tabIndex={-1}
        onClick={() => state !== "countdown" && toggle()}
        title="Toca el texto para pausar o continuar"
        className="group relative cursor-pointer outline-none overflow-hidden rounded-xl border border-slate-700 bg-black [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
      >
        <video
          ref={video}
          muted
          playsInline
          aria-hidden="true"
          className={`absolute inset-0 size-full -scale-x-100 object-cover transition-opacity ${
            camera ? "opacity-40" : "opacity-0"
          }`}
        />
        <div
          ref={frame}
          className="relative h-[60vh] max-h-[34rem] min-h-[18rem] overflow-hidden group-[:fullscreen]:h-screen group-[:fullscreen]:max-h-none"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[36%] z-10 -translate-y-1/2 border-y border-amber-300/50 bg-amber-300/10"
            style={{ height: "1.9em" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-black to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-black to-transparent"
          />
          <div
            ref={track}
            className={`relative mx-auto max-w-4xl px-6 pb-[70vh] pt-[30%] font-semibold text-white will-change-transform sm:px-10 ${SIZES[size].className}`}
            style={{ textShadow: "0 2px 6px rgb(0 0 0 / 0.8)" }}
          >
            {script.paragraphs.map((paragraph, number) => (
              <p key={number} className="mb-[0.9em]">
                {paragraph.map((token, offset) => {
                  const index = starts[number] + offset;
                  const read = index < current;
                  const base = read ? "opacity-45" : "";
                  if (token.kind !== "word")
                    return (
                      <span
                        key={offset}
                        ref={(node) => void (tokenRefs.current[index] = node)}
                        className={`mx-1 text-sky-300 ${base}`}
                        title={token.kind === "long" ? "Pausa larga" : "Pausa breve"}
                      >
                        {token.kind === "long" ? "//" : "/"}{" "}
                      </span>
                    );
                  return (
                    <span
                      key={offset}
                      ref={(node) => void (tokenRefs.current[index] = node)}
                      className={`${token.emphasis ? "text-amber-300 underline decoration-amber-300/60 underline-offset-8" : ""} ${base}`}
                    >
                      {token.text}{" "}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
          {state === "countdown" && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-black/60">
              <span className="font-display text-8xl text-amber-200 tabular-nums">
                {count || "¡Ya!"}
              </span>
            </div>
          )}
          {state === "done" && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-black/75 p-6 text-center">
              <div className="space-y-2">
                <p className="font-display text-3xl text-amber-200">¡Terminaste!</p>
                <p className="text-lg text-slate-100">
                  Tiempo: {seconds(elapsed)} · Velocidad final: {wpm} palabras por minuto
                </p>
                <p className="text-slate-300">
                  {wpm < suggested
                    ? `Cuando lo leas sin tropiezos, sube a ${suggested} ppm, la velocidad sugerida del nivel.`
                    : "Prueba el siguiente texto o sube la velocidad diez palabras."}
                </p>
              </div>
            </div>
          )}
          {recording && (
            <span className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-sm font-semibold text-white">
              <Circle aria-hidden="true" className="size-3 fill-current" /> Grabando
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-slate-800">
          <div className="h-full bg-amber-300" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={toggle} disabled={state === "countdown"}>
          {state === "run" ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {state === "run"
            ? "Pausar"
            : state === "pause"
              ? "Continuar"
              : state === "done"
                ? "Leer otra vez"
                : "Iniciar"}
        </Button>
        <Button type="button" variant="outline" onClick={reset} className="text-slate-100">
          <RotateCcw aria-hidden="true" /> Reiniciar
        </Button>
        <Button type="button" variant="outline" onClick={expand} className="text-slate-100">
          <Maximize aria-hidden="true" /> Pantalla completa
        </Button>
        <span className="ml-auto text-sm tabular-nums text-slate-300">
          {seconds(elapsed)} de {seconds(total)} aprox.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor={`velocidad-${script.title}`} className="block font-semibold text-sky-200">
            Velocidad: <span className="tabular-nums text-amber-200">{wpm}</span> palabras por
            minuto
          </label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Más lento"
              onClick={() => changeSpeed(-5)}
              className="text-slate-100"
            >
              <Minus aria-hidden="true" />
            </Button>
            <input
              id={`velocidad-${script.title}`}
              type="range"
              min={MIN_WPM}
              max={MAX_WPM}
              step={5}
              value={wpm}
              onChange={(event) => setWpm(Number(event.target.value))}
              className="w-full accent-amber-300"
            />
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Más rápido"
              onClick={() => changeSpeed(5)}
              className="text-slate-100"
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
          <p className="text-sm text-slate-400">
            Sugerida: {suggested} ppm.{" "}
            {wpm !== suggested && (
              <button
                type="button"
                className="text-sky-300 underline underline-offset-2"
                onClick={() => setWpm(suggested)}
              >
                Volver a la sugerida
              </button>
            )}{" "}
            <span className="hidden sm:inline">
              Atajos: barra espaciadora para pausar, flechas arriba y abajo para la velocidad.
            </span>
          </p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-sky-200">Tamaño del texto</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tamaño del texto">
            {SIZES.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-pressed={index === size}
                className={`${chip} ${index === size ? chipOn : chipOff}`}
                onClick={() => setSize(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-700 p-4">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void toggleCamera()}
            className="text-slate-100"
          >
            {camera ? <CameraOff aria-hidden="true" /> : <Camera aria-hidden="true" />}
            {camera ? "Apagar mi cámara" : "Verme en la cámara"}
          </Button>
          {camera && (
            <label className="inline-flex items-center gap-2 text-slate-100">
              <input
                type="checkbox"
                checked={record}
                onChange={(event) => setRecord(event.target.checked)}
                disabled={state === "run" || state === "countdown"}
                className="size-4 accent-rose-400"
              />
              Grabar la próxima lectura
            </label>
          )}
        </div>
        <p className="text-sm text-slate-400">
          Tu imagen aparece detrás del texto para que practiques la mirada a la cámara. La grabación
          se queda en tu dispositivo: no se sube al campus.
        </p>
        {message && <p className="text-sm text-amber-200">{message}</p>}
        {clip && (
          <div className="space-y-2">
            <video src={clip.url} controls playsInline className="w-full max-w-xl rounded-lg" />
            <a
              href={clip.url}
              download={`teleprompter-${script.title.toLowerCase().replace(/\s+/g, "-")}.${clip.type.includes("mp4") ? "mp4" : "webm"}`}
              className="inline-flex items-center gap-2 text-sky-300 underline underline-offset-2"
            >
              <Download aria-hidden="true" className="size-4" /> Descargar mi toma
            </a>
            <p className="text-sm text-slate-300">
              Al revisarla, pregúntate: ¿se nota que estoy leyendo? ¿Respeté las pausas? ¿Destaqué
              las palabras resaltadas?
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
