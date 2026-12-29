import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Headphones,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  ShieldCheck,
  Square,
  UsersRound,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpaceHeader } from "./TrainingSpaces";
import { SimulatorReportCard } from "./SimulatorReport";
import { previewCourseOptions, type PreviewCourseSlug } from "@/lib/campus-preview-courses";
import { CoachAudioError, prepareTurnAudio } from "@/lib/coach-audio";
import type {
  Exchange,
  SimulatorHistoryItem,
  SimulatorReport,
  SimulatorStatus,
} from "@/lib/simulator";
import {
  scenariosFor,
  simulatorAnswerMaxSeconds,
  simulatorMonthlyLimit,
  type SimulatorScenario,
} from "@/lib/simulator-scenarios";
import {
  finishConversation,
  loadSimulator,
  sendAnswer,
  startConversation,
} from "@/lib/simulator-client";

const shell = "mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-10";
const primary =
  "min-h-11 rounded-full bg-amber-300 px-5 font-semibold text-slate-950 hover:bg-amber-200 disabled:opacity-50";
const secondary =
  "min-h-11 rounded-full border border-slate-600 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white";

type Line = { who: "persona" | "student"; text: string };
type Talk = {
  scenario: SimulatorScenario;
  session: string;
  lines: Line[];
  history: Exchange[];
  persona: string;
  personaSig: string;
  audio?: string;
  done: boolean;
};

export default function SimulatorSpace({
  course,
  preview,
  onDraftChange,
}: {
  course: PreviewCourseSlug;
  preview: boolean;
  onDraftChange?: (active: boolean) => void;
}) {
  const scenarios = scenariosFor(course);
  const courseLabel = previewCourseOptions.find(({ slug }) => slug === course)?.label ?? "";
  const [status, setStatus] = useState<SimulatorStatus | null>(null);
  const [history, setHistory] = useState<SimulatorHistoryItem[]>([]);
  const [loadError, setLoadError] = useState("");
  const [consent, setConsent] = useState(false);
  const [talk, setTalk] = useState<Talk | null>(null);
  const [report, setReport] = useState<SimulatorReport | null>(null);
  const [busy, setBusy] = useState<"" | "start" | "send" | "report">("");
  const [error, setError] = useState("");

  function refresh() {
    void loadSimulator()
      .then((data) => {
        setStatus(data.status);
        setHistory(data.history);
        setLoadError("");
      })
      .catch((reason: unknown) =>
        setLoadError(reason instanceof Error ? reason.message : "No se pudo cargar el simulador."),
      );
  }
  useEffect(refresh, []);
  useEffect(() => {
    onDraftChange?.(!!talk && !report);
    return () => onDraftChange?.(false);
  }, [talk, report, onDraftChange]);

  const left = status ? Math.max(0, status.monthly_limit - status.used) : null;

  async function start(scenario: SimulatorScenario) {
    setError("");
    setReport(null);
    setBusy("start");
    try {
      const result = await startConversation({ action: "start", scenario: scenario.id, course });
      setTalk({
        scenario,
        session: result.session,
        lines: [{ who: "persona", text: result.persona }],
        history: [],
        persona: result.persona,
        personaSig: result.personaSig,
        audio: result.audio,
        done: false,
      });
      refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo empezar.");
    } finally {
      setBusy("");
    }
  }

  async function answer(take: Blob) {
    if (!talk) return;
    setError("");
    setBusy("send");
    try {
      const prepared = await prepareTurnAudio(take, simulatorAnswerMaxSeconds);
      const result = await sendAnswer({
        action: "turn",
        session: talk.session,
        scenario: talk.scenario.id,
        course,
        history: talk.history,
        persona: talk.persona,
        personaSig: talk.personaSig,
        wavBase64: prepared.wavBase64,
        durationSeconds: Math.min(prepared.durationSeconds, simulatorAnswerMaxSeconds + 5),
      });
      const next: Talk = {
        ...talk,
        lines: [
          ...talk.lines,
          { who: "student", text: result.transcript },
          { who: "persona", text: result.reply },
        ],
        history: [
          ...talk.history,
          { persona: talk.persona, answer: result.transcript, sig: result.exchangeSig },
        ],
        persona: result.reply,
        personaSig: result.replySig,
        audio: result.audio,
        done: result.done,
      };
      setTalk(next);
      return true;
    } catch (reason) {
      setError(
        reason instanceof CoachAudioError || reason instanceof Error
          ? reason.message
          : "No se pudo enviar tu respuesta.",
      );
      return false;
    } finally {
      setBusy("");
    }
  }

  async function finish() {
    if (!talk || !talk.history.length) return;
    setError("");
    setBusy("report");
    try {
      const result = await finishConversation({
        action: "finish",
        session: talk.session,
        scenario: talk.scenario.id,
        course,
        history: talk.history,
      });
      setReport(result.report);
      refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo preparar tu reporte.");
    } finally {
      setBusy("");
    }
  }

  function leave() {
    if (
      talk &&
      !report &&
      talk.history.length > 0 &&
      !window.confirm(
        "Si sales ahora, esta conversación cuenta como una de tus simulaciones del mes y no tendrá reporte. ¿Salir?",
      )
    )
      return;
    setTalk(null);
    setReport(null);
    setError("");
  }

  return (
    <section aria-labelledby="simulador-titulo" className={shell}>
      {!talk && (
        <SpaceHeader
          eyebrow={`Simulador de Conversaciones · ${courseLabel}`}
          title="Practica con alguien que te responde"
          icon={<UsersRound aria-hidden="true" className="size-6" />}
        >
          <p id="simulador-titulo">
            Elige una situación real de tu curso. El simulador hace el papel de la otra persona,
            escucha lo que dices y te responde con su voz. Al final recibes un reporte con lo que
            funcionó, lo que puedes mejorar y un reto para tu siguiente práctica.
          </p>
        </SpaceHeader>
      )}

      {loadError && (
        <p
          role="alert"
          className="rounded-2xl border border-amber-300/40 bg-amber-300/10 p-4 text-amber-100"
        >
          {loadError}
        </p>
      )}

      {report && talk ? (
        <div className="campus-rise space-y-5 rounded-3xl border border-slate-700 bg-slate-950/80 p-5 sm:p-8">
          <SimulatorReportCard report={report} />
          <p className="text-sm text-slate-400">
            Tu reporte quedó guardado en tu cuenta y tu instructor también lo puede ver para
            acompañarte en clase.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className={primary}
              onClick={() => void start(talk.scenario)}
              disabled={left === 0 || !!busy}
            >
              <RotateCcw /> Repetir esta situación
            </Button>
            <Button variant="outline" className={secondary} onClick={leave}>
              <ArrowLeft /> Elegir otra situación
            </Button>
          </div>
        </div>
      ) : talk ? (
        <Conversation talk={talk} busy={busy} onAnswer={answer} onFinish={finish} onLeave={leave} />
      ) : (
        <>
          <div className="campus-rise flex flex-wrap items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
            <span className="rounded-full bg-amber-300/15 px-3 py-1 text-sm font-semibold text-amber-200">
              {left === null
                ? `${simulatorMonthlyLimit} simulaciones al mes`
                : `Te ${left === 1 ? "queda" : "quedan"} ${left} de ${status?.monthly_limit} este mes`}
            </span>
            <span className="text-sm text-slate-400">
              Se renuevan el día 1. Cada conversación tiene de 2 a 4 respuestas tuyas.
              {preview && " Vista de administrador: usa tus simulaciones de administrador."}
            </span>
          </div>
          <label className="campus-rise flex items-start gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.currentTarget.checked)}
              className="mt-0.5 size-5 shrink-0 accent-amber-300"
            />
            <span>
              <ShieldCheck aria-hidden="true" className="mr-1 inline size-4 text-amber-200" />
              Autorizo que mis respuestas de voz se envíen para esta conversación. No se guarda el
              audio ni la transcripción: solo el reporte final, que queda en mi cuenta y que también
              ve mi instructor.
            </span>
          </label>
          <ul className="grid gap-4 md:grid-cols-2">
            {scenarios.map((scenario) => (
              <li
                key={scenario.id}
                className="campus-rise flex flex-col rounded-3xl border border-slate-700 bg-slate-950/80 p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/90">
                  Con: {scenario.role}
                </p>
                <h3 className="font-editorial mt-1 text-2xl text-white">{scenario.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-300">{scenario.brief}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                  {scenario.tips.map((tip) => (
                    <li key={tip} className="flex gap-2">
                      <span aria-hidden="true" className="text-amber-200">
                        ·
                      </span>
                      {tip}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-5">
                  <Button
                    className={primary}
                    disabled={!consent || left === 0 || !!busy}
                    onClick={() => void start(scenario)}
                  >
                    {busy === "start" ? <Loader2 className="animate-spin" /> : <Mic />}
                    Empezar conversación
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {left === 0 && (
            <p className="text-sm text-amber-100">
              Ya usaste tus simulaciones de este mes. Mientras se renuevan, practica las mismas
              situaciones con el cronómetro y la grabadora del Laboratorio de Retórica.
            </p>
          )}
          {history.length > 0 && (
            <section aria-labelledby="simulador-historial" className="space-y-3">
              <h3 id="simulador-historial" className="font-editorial text-2xl text-white">
                Tus reportes
              </h3>
              <ul className="space-y-3">
                {history.map((item) => (
                  <li key={item.id}>
                    <details className="group rounded-2xl border border-slate-700 bg-slate-950/70 p-4 open:bg-slate-950">
                      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-white">{item.report.title}</span>
                        <span className="text-sm text-slate-400">
                          {new Date(item.completed_at).toLocaleDateString("es-MX", {
                            day: "numeric",
                            month: "long",
                          })}{" "}
                          ·{" "}
                          <span className="text-amber-200">
                            {item.report.average.toFixed(1)} / 5
                          </span>
                        </span>
                      </summary>
                      <div className="mt-4">
                        <SimulatorReportCard report={item.report} />
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-300/40 bg-rose-400/10 p-4 text-rose-100"
        >
          {error}
        </p>
      )}
    </section>
  );
}

function Conversation({
  talk,
  busy,
  onAnswer,
  onFinish,
  onLeave,
}: {
  talk: Talk;
  busy: string;
  onAnswer: (take: Blob) => Promise<boolean | undefined>;
  onFinish: () => void;
  onLeave: () => void;
}) {
  const player = useRef<HTMLAudioElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [take, setTake] = useState<Blob | null>(null);
  const [takeUrl, setTakeUrl] = useState("");
  const [micError, setMicError] = useState("");
  const answered = talk.history.length;

  // Each new line of the persona is played as soon as it arrives (the browser may ask for a tap).
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    if (talk.audio && player.current) {
      player.current.src = talk.audio;
      void player.current.play().catch(() => undefined);
    }
  }, [talk.audio, talk.lines.length]);
  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value + 1 >= simulatorAnswerMaxSeconds) recorder.current?.stop();
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);
  useEffect(() => () => stream.current?.getTracks().forEach((track) => track.stop()), []);
  useEffect(() => () => void (takeUrl && URL.revokeObjectURL(takeUrl)), [takeUrl]);

  async function record() {
    setMicError("");
    player.current?.pause();
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = media;
      const chunks: Blob[] = [];
      const next = new MediaRecorder(media);
      next.ondataavailable = (event) => event.data.size && chunks.push(event.data);
      next.onstop = () => {
        media.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const blob = new Blob(chunks, { type: next.mimeType });
        setTake(blob);
        setTakeUrl(URL.createObjectURL(blob));
      };
      setTake(null);
      setTakeUrl("");
      setSeconds(0);
      next.start();
      recorder.current = next;
      setRecording(true);
    } catch {
      setMicError("No pudimos usar tu micrófono. Revisa los permisos del navegador.");
    }
  }

  async function send() {
    if (!take) return;
    if (await onAnswer(take)) {
      setTake(null);
      setTakeUrl("");
    }
  }

  return (
    <div className="campus-rise space-y-4 rounded-3xl border border-slate-700 bg-slate-950/80 p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/90">
            {talk.scenario.title}
          </p>
          <p className="text-sm text-slate-400">
            Respuesta {Math.min(answered + 1, talk.scenario.turns)} de {talk.scenario.turns}
          </p>
        </div>
        <Button variant="outline" className={secondary} onClick={onLeave} disabled={!!busy}>
          <ArrowLeft /> Salir
        </Button>
      </div>
      <ol className="space-y-3" aria-live="polite">
        {talk.lines.map((line, index) => (
          <li
            key={index}
            className={`flex ${line.who === "student" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                line.who === "student"
                  ? "rounded-br-md bg-amber-300/15 text-amber-50 ring-1 ring-amber-200/30"
                  : "rounded-bl-md bg-slate-800 text-slate-100"
              }`}
            >
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                {line.who === "student" ? "Tú" : talk.scenario.role}
              </p>
              {line.text}
            </div>
          </li>
        ))}
        {busy === "send" && (
          <li className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" /> Escuchando tu respuesta…
          </li>
        )}
      </ol>
      <div ref={end} />
      <audio ref={player} className="hidden" />
      <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4">
        {talk.audio && (
          <Button
            variant="outline"
            className={secondary}
            onClick={() => {
              if (!player.current) return;
              player.current.currentTime = 0;
              void player.current.play();
            }}
          >
            <Volume2 /> Escuchar de nuevo
          </Button>
        )}
        {!talk.audio && (
          <span className="flex items-center gap-2 text-sm text-slate-400">
            <Headphones aria-hidden="true" className="size-4" /> La voz no está disponible: lee la
            intervención.
          </span>
        )}
      </div>
      {talk.done ? (
        <div className="space-y-3 rounded-2xl border border-amber-200/40 bg-amber-300/10 p-4">
          <p className="text-[15px] text-white">
            La conversación terminó. Tu reporte toma unos segundos.
          </p>
          <Button className={primary} onClick={onFinish} disabled={!!busy}>
            {busy === "report" ? <Loader2 className="animate-spin" /> : null}
            {busy === "report" ? "Preparando tu reporte…" : "Ver mi reporte"}
          </Button>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
          {recording ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-2 font-semibold text-rose-200">
                <span className="size-2.5 animate-pulse rounded-full bg-rose-400" /> Grabando{" "}
                {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
              </span>
              <Button className={primary} onClick={() => recorder.current?.stop()}>
                <Square /> Terminar respuesta
              </Button>
            </div>
          ) : take ? (
            <div className="flex flex-wrap items-center gap-3">
              <audio controls src={takeUrl} className="h-10 max-w-full" />
              <Button className={primary} onClick={() => void send()} disabled={!!busy}>
                {busy === "send" ? <Loader2 className="animate-spin" /> : <Send />}
                Enviar respuesta
              </Button>
              <Button
                variant="outline"
                className={secondary}
                onClick={() => void record()}
                disabled={!!busy}
              >
                <RotateCcw /> Grabar de nuevo
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button className={primary} onClick={() => void record()} disabled={!!busy}>
                <Mic /> Grabar mi respuesta
              </Button>
              <span className="text-sm text-slate-400">
                Responde en voz alta, como si la persona estuviera frente a ti. Hasta 2 minutos.
              </span>
            </div>
          )}
          {micError && (
            <p role="alert" className="text-sm text-rose-200">
              {micError}
            </p>
          )}
        </div>
      )}
      {!talk.done && answered > 0 && (
        <button
          type="button"
          onClick={onFinish}
          disabled={!!busy}
          className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline disabled:opacity-50"
        >
          Terminar aquí y ver mi reporte
        </button>
      )}
    </div>
  );
}
