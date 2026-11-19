import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Camera,
  CheckCircle2,
  CircleStop,
  Download,
  Sparkles,
  Timer,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  maxRecordingBytes,
  maxRecordingSeconds,
  nativeRecordingType,
  recordingExtension,
  usesNativeVideoCamera,
} from "@/lib/campus-native-recording";
import { practiceRequest } from "@/lib/campus-practice-client";
import { rubric, type DrawnQuestion, type PracticeAttempt } from "@/lib/campus-practice";
import { supabase } from "@/integrations/supabase/client";

const categories = { certamen: "Certamen de belleza", criterio: "Pensamiento crítico" };
const levels = ["Inicial", "Intermedia", "Avanzada"];
const limit = maxRecordingSeconds;
const mimeCandidates = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];

function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function PracticeStudio({
  lesson,
  preview = false,
  onDraftChange,
  onSubmitted,
}: {
  lesson: number;
  preview?: boolean;
  onDraftChange: (locked: boolean) => void;
  onSubmitted: (lesson: number) => void;
}) {
  const [category, setCategory] = useState<DrawnQuestion["category"]>("certamen");
  const [difficulty, setDifficulty] = useState(1);
  const [question, setQuestion] = useState<DrawnQuestion>();
  const [history, setHistory] = useState<PracticeAttempt[]>([]);
  const [clip, setClip] = useState<{ blob: Blob; seconds: number; url: string }>();
  const [mobileCamera, setMobileCamera] = useState(false);
  const [lastDelivered, setLastDelivered] = useState<Blob>();
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [seconds, setSeconds] = useState(0);
  const videoPreview = useRef<HTMLVideoElement>(null);
  const captureInput = useRef<HTMLInputElement>(null);
  const media = useRef<MediaStream>(null);
  const recorder = useRef<MediaRecorder>(null);
  const mounted = useRef(false);
  const started = useRef(0);

  const hasDraft = recording || !!clip || busy;
  useEffect(() => {
    onDraftChange(hasDraft);
    if (!hasDraft) return;
    function guard(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", guard);
    return () => {
      onDraftChange(false);
      window.removeEventListener("beforeunload", guard);
    };
  }, [hasDraft, onDraftChange]);

  useEffect(() => {
    if (preview) return;
    mounted.current = true;
    setMobileCamera(usesNativeVideoCamera(navigator.userAgent, navigator.maxTouchPoints));
    void practiceRequest<PracticeAttempt[]>(undefined, lesson)
      .then((attempts) => {
        if (!mounted.current) return;
        setHistory(attempts);
        setReady(true);
      })
      .catch(() => {
        if (mounted.current)
          setMessage("No se pudo cargar tu historial. Recarga para volver a intentarlo.");
      });
    return () => {
      mounted.current = false;
      const current = recorder.current;
      if (current) {
        current.onstop = null;
        if (current.state !== "inactive") current.stop();
      }
      media.current?.getTracks().forEach((track) => track.stop());
    };
  }, [lesson, preview]);

  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip.url);
    },
    [clip],
  );

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      const elapsed = Math.min(limit, Math.floor((performance.now() - started.current) / 1000));
      setSeconds(elapsed);
      if (elapsed >= limit && recorder.current?.state === "recording") recorder.current.stop();
    }, 200);
    return () => window.clearInterval(timer);
  }, [recording]);

  async function reveal() {
    if (preview) {
      setQuestion({
        id: "preview",
        category,
        difficulty,
        prompt:
          category === "certamen"
            ? "¿Qué idea te gustaría que el jurado recordara de ti?"
            : "¿Cómo explicarías una idea difícil en un minuto?",
      });
      setSeconds(0);
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const result = await practiceRequest<DrawnQuestion | null>({
        action: "draw",
        lesson,
        category,
        difficulty,
      });
      if (result) {
        setQuestion(result);
        setSeconds(0);
      } else {
        setMessage(
          "Ya viste todas las preguntas de esta categoría y dificultad. Elige otra combinación o retoma una pregunta pendiente.",
        );
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo revelar la pregunta.");
    } finally {
      setBusy(false);
    }
  }

  function openNativeCamera() {
    if (preview || !captureInput.current) return;
    captureInput.current.value = "";
    setMessage("");
    captureInput.current.click();
  }

  async function acceptNativeVideo(file: File) {
    if (preview) return;
    setMessage("");
    const contentType = nativeRecordingType(file.type, file.name);
    if (!contentType || !file.size) {
      setMessage("Elige una grabación en MOV, MP4 o WebM con imagen y voz.");
      return;
    }
    const blob =
      file.type === contentType ? file : new File([file], file.name, { type: contentType });
    const url = URL.createObjectURL(blob);
    const player = document.createElement("video");
    player.preload = "metadata";
    setBusy(true);
    try {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(
          () => reject(new Error("No se pudo leer la duración del video.")),
          12000,
        );
        player.onloadedmetadata = () => {
          window.clearTimeout(timer);
          resolve();
        };
        player.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error("No se pudo abrir el video en este navegador."));
        };
        player.src = url;
      });
      if (!mounted.current) {
        URL.revokeObjectURL(url);
        return;
      }
      if (!player.videoWidth || !Number.isFinite(player.duration) || player.duration <= 0) {
        throw new Error("No se pudo validar la duración y la imagen de la grabación.");
      }
      const duration = Math.max(1, Math.ceil(player.duration));
      setSeconds(duration);
      setClip({ blob, seconds: duration, url });
    } catch (error) {
      URL.revokeObjectURL(url);
      if (mounted.current)
        setMessage(error instanceof Error ? error.message : "No se pudo preparar el video.");
    } finally {
      player.onloadedmetadata = null;
      player.onerror = null;
      player.removeAttribute("src");
      player.load();
      if (mounted.current) setBusy(false);
    }
  }

  async function saveLocalVideo(blob: Blob, downloadOnly = false) {
    const name = `Academia-Fernando-Zea-clase-${lesson}.${recordingExtension(blob.type)}`;
    const file = blob instanceof File ? blob : new File([blob], name, { type: blob.type });
    const files = [file];
    setMessage("");
    try {
      if (!downloadOnly && navigator.canShare?.({ files }) && navigator.share) {
        await navigator.share({ files });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    const objectUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    setMessage(
      "Si tu teléfono guarda el archivo en Descargas, ábrelo desde Archivos para añadirlo a Fotos o Galería.",
    );
  }

  async function start() {
    if (preview) return;
    const mimeType =
      typeof MediaRecorder !== "undefined"
        ? mimeCandidates.find((mime) => MediaRecorder.isTypeSupported(mime))
        : undefined;
    if (!mimeType || !navigator.mediaDevices?.getUserMedia) {
      setMessage("Tu navegador necesita admitir cámara, micrófono y grabación en HTTPS.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 960 }, height: { ideal: 540 } },
        audio: true,
      });
      if (!mounted.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      media.current = stream;
      if (
        !stream.getVideoTracks().some((track) => track.readyState === "live") ||
        !stream.getAudioTracks().some((track) => track.readyState === "live")
      ) {
        throw new Error("Se necesitan cámara y micrófono activos.");
      }
      if (videoPreview.current) {
        videoPreview.current.srcObject = stream;
        void videoPreview.current.play().catch(() => {});
      }
      const capture = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 1000000,
        audioBitsPerSecond: 64000,
      });
      recorder.current = capture;
      const chunks: Blob[] = [];
      capture.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      capture.onerror = () => {
        capture.onstop = null;
        if (capture.state !== "inactive") capture.stop();
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        setMessage(
          "Se interrumpió la grabación. Puedes volver a intentarlo con la misma pregunta.",
        );
      };
      capture.onstop = () => {
        const elapsed = Math.max(
          1,
          Math.min(limit, Math.round((performance.now() - started.current) / 1000)),
        );
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        setSeconds(elapsed);
        const blob = new Blob(chunks, { type: mimeType.split(";")[0] });
        if (blob.size) setClip({ blob, seconds: elapsed, url: URL.createObjectURL(blob) });
        else setMessage("No se obtuvieron datos de cámara y micrófono. Intenta grabar de nuevo.");
      };
      capture.start(1000);
      started.current = performance.now();
      setSeconds(0);
      setRecording(true);
    } catch {
      media.current?.getTracks().forEach((track) => track.stop());
      setMessage("Activa la cámara y el micrófono en tu navegador y vuelve a intentarlo.");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (preview || !question || !clip || clip.seconds > limit || clip.blob.size > maxRecordingBytes)
      return;
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.storage
        .from("academy-recordings")
        .upload(question.id, clip.blob, {
          contentType: clip.blob.type,
          upsert: false,
        });
      try {
        await practiceRequest({ action: "submit", attempt: question.id, seconds: clip.seconds });
      } catch (failure) {
        if (error) {
          if ("statusCode" in error && String(error.statusCode) === "413") {
            throw new Error(
              "El servidor rechazó el tamaño del video. Guarda la copia y vuelve a grabar en menor resolución o desde el campus.",
            );
          }
          throw new Error("No se pudo subir el video. Tu grabación sigue lista para reintentar.");
        }
        throw failure;
      }
      setHistory((previous) => [
        {
          ...question,
          lesson,
          submitted_at: new Date().toISOString(),
          duration_seconds: clip.seconds,
          scores: null,
          feedback: null,
          full_name: "",
          student_id: "",
        },
        ...previous.filter(({ id }) => id !== question.id),
      ]);
      setLastDelivered(clip.blob);
      setClip(undefined);
      setQuestion(undefined);
      setMessage("Grabación entregada. Tu instructor podrá revisarla desde su panel.");
      onSubmitted(lesson);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo entregar el video.");
    } finally {
      setBusy(false);
    }
  }

  const clipLimitMessage =
    clip &&
    (clip.seconds > limit
      ? "La grabación supera los tres minutos. Puedes guardar la copia y hacer una toma más corta para entregar."
      : clip.blob.size > maxRecordingBytes
        ? "El video supera 150 MB. Puedes guardar una copia y volver a grabar en menor resolución o desde el campus."
        : "");

  return (
    <section
      aria-labelledby="practice-title"
      className="space-y-6 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-5 py-8 sm:px-12 sm:py-11"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-cyan-200">
        <span className="inline-flex items-center gap-2">
          <AudioLines size={16} /> Práctica oral · Clase {lesson}
        </span>
        <span className="rounded-full border border-cyan-200/30 px-3 py-1">
          {history.some((item) => item.submitted_at) ? "Entrega registrada" : "Entrega obligatoria"}
        </span>
      </div>
      {mobileCamera && !preview && (
        <input
          ref={captureInput}
          type="file"
          accept="video/*"
          capture="user"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void acceptNativeVideo(file);
          }}
        />
      )}
      {!question ? (
        <div className="space-y-5 motion-safe:animate-in motion-safe:fade-in">
          <h2 id="practice-title" className="font-display text-3xl sm:text-5xl">
            Tu turno de hablar
          </h2>
          <p className="max-w-2xl text-slate-200">
            Elige una categoría y un nivel. Verás una sola pregunta. Graba tu respuesta con cámara y
            micrófono para completar la clase.
          </p>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium text-cyan-100">Categoría</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(Object.entries(categories) as [DrawnQuestion["category"], string][]).map(
                ([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={category === id}
                    onClick={() => setCategory(id)}
                    className="rounded-xl border border-slate-400 bg-slate-950/70 p-4 text-left text-white transition-colors aria-pressed:border-cyan-200 aria-pressed:bg-cyan-200 aria-pressed:text-slate-950"
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium text-cyan-100">Dificultad</legend>
            <div className="grid grid-cols-3 gap-2">
              {levels.map((label, index) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={difficulty === index + 1}
                  onClick={() => setDifficulty(index + 1)}
                  className="rounded-lg border border-slate-400 bg-slate-950/70 px-1 py-2.5 text-sm text-white transition-colors aria-pressed:border-cyan-200 aria-pressed:bg-cyan-200 aria-pressed:text-slate-950"
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <Button
            className="bg-cyan-200 text-slate-950 hover:bg-cyan-100"
            disabled={busy || (!preview && !ready)}
            onClick={() => void reveal()}
          >
            <Sparkles /> Revelar pregunta <ArrowRight />
          </Button>
        </div>
      ) : (
        <div className="space-y-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2">
          <p className="text-sm text-cyan-100">
            {categories[question.category]} · {levels[question.difficulty - 1]}
          </p>
          <h2
            id="practice-title"
            className="text-balance font-display text-3xl leading-snug sm:text-5xl"
          >
            {question.prompt}
          </h2>
          <div className="flex items-center gap-3 rounded-xl border border-slate-600 bg-slate-950/70 px-4 py-3">
            <Timer
              size={21}
              className={recording ? "text-rose-300 motion-safe:animate-pulse" : "text-cyan-200"}
            />
            <time
              aria-label="Duración de la grabación"
              className="font-mono text-2xl tabular-nums text-white"
            >
              {clock(seconds)}
            </time>
            <span className="text-sm text-slate-200">
              {recording ? "Grabando" : "Objetivo: 60–90 segundos"}
            </span>
          </div>
          {recording && (
            <progress
              aria-label="Progreso hacia el límite de tres minutos"
              value={seconds}
              max={limit}
              className="block h-2 w-full max-w-2xl accent-rose-300"
            />
          )}
          <video
            ref={videoPreview}
            hidden={!recording}
            muted
            playsInline
            autoPlay
            className="aspect-video w-full max-w-2xl rounded-xl bg-black object-contain"
          />
          {clipLimitMessage && (
            <p role="alert" className="text-sm text-amber-200">
              {clipLimitMessage}
            </p>
          )}
          {clip && (
            <video
              controls
              playsInline
              src={clip.url}
              className="aspect-video w-full max-w-2xl rounded-xl bg-black"
            />
          )}
          <div className="flex flex-wrap gap-2">
            {recording ? (
              <Button
                onClick={() => {
                  if (recorder.current?.state === "recording") recorder.current.stop();
                }}
                className="bg-rose-300 text-slate-950 hover:bg-rose-200"
              >
                <CircleStop /> Detener
              </Button>
            ) : clip ? (
              <>
                <Button
                  disabled={busy || !!clipLimitMessage}
                  className="bg-cyan-200 text-slate-950 hover:bg-cyan-100"
                  onClick={() => void submit()}
                >
                  <Upload /> {busy ? "Entregando…" : "Entregar grabación"}
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  className="bg-slate-900 text-white"
                  onClick={() => void saveLocalVideo(clip.blob)}
                >
                  <Download /> {mobileCamera ? "Guardar en el teléfono" : "Guardar copia"}
                </Button>

                <Button
                  variant="outline"
                  disabled={busy}
                  className="bg-slate-900 text-white"
                  onClick={() => {
                    setClip(undefined);
                    setSeconds(0);
                  }}
                >
                  Volver a grabar
                </Button>
              </>
            ) : (
              <>
                <Button
                  disabled={busy || preview}
                  className="bg-cyan-200 text-slate-950 hover:bg-cyan-100"
                  onClick={() => (mobileCamera ? openNativeCamera() : void start())}
                >
                  <Camera /> Empezar a grabar
                </Button>
                {mobileCamera && !preview && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    className="bg-slate-900 text-white"
                    onClick={() => void start()}
                  >
                    Grabar en el campus
                  </Button>
                )}
                <Button
                  variant="outline"
                  disabled={busy}
                  className="bg-slate-900 text-white"
                  onClick={() => {
                    if (!preview)
                      setHistory((current) =>
                        current.some(({ id }) => id === question.id)
                          ? current
                          : [
                              {
                                ...question,
                                lesson,
                                submitted_at: null,
                                duration_seconds: null,
                                scores: null,
                                feedback: null,
                                full_name: "",
                                student_id: "",
                              },
                              ...current,
                            ],
                      );
                    setQuestion(undefined);
                  }}
                >
                  Elegir otra pregunta
                </Button>
              </>
            )}
          </div>
          {mobileCamera && clip && (
            <button
              type="button"
              className="text-sm text-slate-200 underline underline-offset-4"
              disabled={busy}
              onClick={() => void saveLocalVideo(clip.blob, true)}
            >
              Descargar archivo
            </button>
          )}
          {preview && (
            <p className="text-sm text-slate-300">
              Pregunta de ejemplo. La cámara y las entregas están desactivadas en esta vista.
            </p>
          )}
          {!preview && !recording && !clip && (
            <p className="text-sm text-slate-300">
              {mobileCamera
                ? "Permite el acceso a la cámara y al micrófono si el teléfono lo solicita. Al volver, revisa el video y usa Guardar en el teléfono para conservar una copia en Fotos o Galería."
                : "Tu instructor tendrá acceso a la grabación que entregues. El límite de grabación es de tres minutos."}
            </p>
          )}
        </div>
      )}
      {!question && lastDelivered && (
        <Button
          variant="outline"
          className="bg-slate-900 text-white"
          onClick={() => void saveLocalVideo(lastDelivered)}
        >
          <Download /> Guardar copia de la última entrega
        </Button>
      )}
      {message && (
        <p role="status" className="rounded-lg border border-cyan-200/30 p-3 text-sm text-cyan-100">
          {message}
        </p>
      )}
      {!question && history.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-white">Tus prácticas</h3>
          {history.map((attempt) => (
            <article
              key={attempt.id}
              className="space-y-2 rounded-xl border border-slate-600 bg-slate-950/50 p-4"
            >
              <p>{attempt.prompt}</p>
              {attempt.submitted_at ? (
                <p className="inline-flex items-center gap-2 text-sm text-cyan-200">
                  <CheckCircle2 size={16} /> Entregada · {clock(attempt.duration_seconds ?? 0)}
                </p>
              ) : (
                <Button
                  variant="outline"
                  disabled={busy}
                  className="bg-slate-900 text-white"
                  onClick={() => {
                    setQuestion(attempt);
                    setSeconds(0);
                    setMessage("");
                  }}
                >
                  Retomar grabación
                </Button>
              )}
              {attempt.scores && (
                <ul className="grid gap-1 text-sm text-slate-200 sm:grid-cols-2">
                  {rubric.map((criterion, index) => (
                    <li key={criterion}>
                      {criterion} · {attempt.scores![index]}/5
                    </li>
                  ))}
                </ul>
              )}
              {attempt.feedback && <p className="text-sm text-slate-200">{attempt.feedback}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
