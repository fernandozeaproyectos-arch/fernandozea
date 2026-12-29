import { guidedRecording } from "@/lib/campus-guided-recordings";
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
import type { ClassAssignment, GuidedRecording } from "./types";
import { Button } from "@/components/ui/button";
import {
  clock,
  maxRecordingBytes,
  maxRecordingSeconds,
  nativeRecordingType,
  recordingExtension,
  usesNativeVideoCamera,
} from "@/lib/campus-native-recording";
import { practiceRequest } from "@/lib/campus-practice-client";
import { rubric, type DrawnQuestion, type PracticeAttempt } from "@/lib/campus-practice";
import { supabase } from "@/integrations/supabase/client";
import { FinalDictamen } from "./FinalDictamen";
import { FinalExamPanel, prepareDictamen, sampleDictamen } from "./FinalExamPanel";
import { CoachPanel } from "./CoachPanel";
import type { PracticeCategory } from "@/lib/campus-course-identity";

const categoryLabels: Record<PracticeCategory, string> = {
  certamen: "Certamen de belleza",
  criterio: "Pensamiento crítico",
};
const defaultCategories: PracticeCategory[] = ["certamen", "criterio"];
const levels = ["Inicial", "Intermedia", "Avanzada"];
const mimeCandidates = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];

type Clip = { blob: Blob; seconds: number; url: string };

/** "50 a 70 segundos" or "1 min 40 s a 2 min 10 s". */
function span(low: number, high: number) {
  if (high <= 90) return `${low} a ${high} segundos`;
  const part = (value: number) => {
    const minutes = Math.floor(value / 60);
    const rest = value % 60;
    if (!minutes) return `${rest} s`;
    return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
  };
  return `${part(low)} a ${part(high)}`;
}

export function PracticeStudio({
  lesson,
  preview = false,
  onDraftChange,
  onSubmitted,
  guided,
  draftScope,
  activity,
  accountId,
  localPractice = false,
  categories = defaultCategories,
  assignment,
}: {
  lesson: number;
  preview?: boolean;
  onDraftChange: (locked: boolean) => void;
  onSubmitted?: (lesson: number) => void;
  guided?: GuidedRecording;
  draftScope?: string;
  accountId?: string;
  localPractice?: boolean;
  activity?: { id: string; title: string };
  /** Question-bank categories this course offers; the pageant one belongs to its own course. */
  categories?: PracticeCategory[];
  /** This class's assignment: the recording the student hands in for the class. */
  assignment?: ClassAssignment;
}) {
  const [category, setCategory] = useState<DrawnQuestion["category"]>(categories[0] ?? "criterio");
  const [difficulty, setDifficulty] = useState(1);
  const [question, setQuestion] = useState<DrawnQuestion>();
  const [freePractice, setFreePractice] = useState(false);
  const lessonLabel = String(lesson).padStart(2, "0");
  const assignmentId = "entrega";
  // Class 12 is the final exam: one full take of 4 to 8 minutes with a reviewed dictamen.
  const examMode = lesson === 12 && !!assignment && assignment.maxSeconds > maxRecordingSeconds;
  const examRecording = examMode && question?.id === assignmentId;
  const limit = examRecording && assignment ? assignment.maxSeconds : maxRecordingSeconds;
  const [examRevision, setExamRevision] = useState(0);
  const [examPreparing, setExamPreparing] = useState(false);
  const [history, setHistory] = useState<PracticeAttempt[]>([]);
  const [take, setTake] = useState(0);
  const [clips, setClips] = useState<Record<number, Clip>>({});
  const [copies, setCopies] = useState<Record<number, boolean>>({});
  const [exported, setExported] = useState<Record<number, boolean>>({});
  const retainedUrls = useRef(new Set<string>());
  const clip = clips[take];

  function setClip(next?: Clip) {
    if (clip) {
      URL.revokeObjectURL(clip.url);
      retainedUrls.current.delete(clip.url);
    }
    if (next) retainedUrls.current.add(next.url);
    setClips((previous) => {
      const updated = { ...previous };
      if (next) updated[take] = next;
      else delete updated[take];
      return updated;
    });
    setCopies((previous) => ({ ...previous, [take]: false }));
    setExported((previous) => ({ ...previous, [take]: false }));
  }
  const [mobileCamera, setMobileCamera] = useState(false);
  const [loadingDrafts, setLoadingDrafts] = useState(!!draftScope);
  const [lastDelivered, setLastDelivered] = useState<Blob>();
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [seconds, setSeconds] = useState(0);
  const videoPreview = useRef<HTMLVideoElement>(null);
  const captureInput = useRef<HTMLInputElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);
  const media = useRef<MediaStream>(null);
  const recorder = useRef<MediaRecorder>(null);
  const mounted = useRef(false);
  const started = useRef(0);

  const hasDraft =
    recording ||
    Object.keys(clips).some((key) => !copies[Number(key)] && !exported[Number(key)]) ||
    busy;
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
    mounted.current = true;
    setMobileCamera(usesNativeVideoCamera(navigator.userAgent, navigator.maxTouchPoints));
    if (!localPractice && !preview)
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
  }, [lesson, preview, guided, localPractice]);

  useEffect(() => {
    const urls = retainedUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (!draftScope || !guided) return;
    let active = true;
    void Promise.all(
      guided.takes.map(async (_, index) => {
        const saved = await guidedRecording(`${draftScope}:${index}`);
        const reference = guided.referenceFrom;
        if (saved || !accountId || !reference || index !== guided.referenceTake) return saved;
        for (const activity of [reference.activity, ...(reference.alternatives ?? [])]) {
          const previous = await guidedRecording(
            `${accountId}:${reference.unit}:${activity}:${reference.take}`,
          );
          if (previous) return previous;
        }
        return undefined;
      }),
    )
      .then((saved) => {
        if (!active) return;
        const restored: Record<number, Clip> = {};
        const savedCopies: Record<number, boolean> = {};
        saved.forEach((take, index) => {
          if (!take) return;
          const url = URL.createObjectURL(take.blob);
          retainedUrls.current.add(url);
          restored[index] = { ...take, url };
          savedCopies[index] = true;
        });
        setClips(restored);
        setCopies(savedCopies);
      })
      .catch(() => {
        if (active)
          setMessage(
            "No se pudieron leer las tomas guardadas en este navegador. Puedes descargar una copia de tu próxima grabación.",
          );
      })
      .finally(() => {
        if (active) setLoadingDrafts(false);
      });
    return () => {
      active = false;
    };
  }, [accountId, draftScope, guided]);

  async function keepGuidedTake() {
    if (!draftScope || !clip) return;
    setBusy(true);
    setMessage("");
    try {
      await guidedRecording(`${draftScope}:${take}`, { blob: clip.blob, seconds: clip.seconds });
      setCopies((previous) => ({ ...previous, [take]: true }));
    } catch {
      setMessage(
        "No se pudo guardar en este navegador. Descarga una copia para conservar tu toma.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeGuidedTake() {
    if (!guided || !window.confirm(`¿Quitar «${guided.takes[take]}» de esta actividad?`)) return;
    setBusy(true);
    try {
      if (draftScope) await guidedRecording(`${draftScope}:${take}`, null);
      setClip(undefined);
      setMessage("");
    } catch {
      setMessage("No se pudo quitar la copia guardada en este navegador.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      const elapsed = Math.min(limit, Math.floor((performance.now() - started.current) / 1000));
      setSeconds(elapsed);
      if (elapsed >= limit && recorder.current?.state === "recording") recorder.current.stop();
    }, 200);
    return () => window.clearInterval(timer);
  }, [recording, limit]);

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
    if (!captureInput.current) return;
    captureInput.current.value = "";
    setMessage("");
    captureInput.current.click();
  }

  async function acceptNativeVideo(file: File) {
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
        function finishIfReadable() {
          if (!Number.isFinite(player.duration) || player.duration <= 0) return false;
          window.clearTimeout(timer);
          resolve();
          return true;
        }
        player.onloadedmetadata = () => {
          if (finishIfReadable()) return;
          // Some MediaRecorder WebM files only expose their duration after seeking to the end.
          if (contentType === "video/webm") {
            player.ondurationchange = finishIfReadable;
            player.onseeked = finishIfReadable;
            player.currentTime = Number.MAX_SAFE_INTEGER;
          }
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
      player.ondurationchange = null;
      player.onseeked = null;
      player.onerror = null;
      player.removeAttribute("src");
      player.load();
      if (mounted.current) setBusy(false);
    }
  }

  async function saveLocalVideo(blob: Blob, downloadOnly = false) {
    const version = guided ? `-${guided.takes[take].replaceAll(" ", "-")}` : "";
    const session = localPractice
      ? `continuo-semana-${lesson}-${activity?.id ?? "practica"}`
      : `clase-${lesson}`;
    const name = `Academia-de-Oratoria-Fernando-Zea-${session}${version}.${recordingExtension(blob.type)}`;
    const file = new File([blob], name, { type: blob.type });
    const files = [file];
    setMessage("");
    try {
      if (!downloadOnly && navigator.canShare?.({ files }) && navigator.share) {
        await navigator.share({ files });
        if (guided) setExported((previous) => ({ ...previous, [take]: true }));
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
    if (guided) setExported((previous) => ({ ...previous, [take]: true }));
    setMessage(
      "Si tu teléfono guarda el archivo en Descargas, ábrelo desde Archivos para añadirlo a Fotos o Galería.",
    );
  }

  async function start() {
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
        if (!mounted.current) return;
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
    if (preview || !clip || clip.seconds > limit || clip.blob.size > maxRecordingBytes) return;
    if (examRecording && assignment && clip.seconds < assignment.minSeconds - 15) return;
    setBusy(true);
    setMessage("");
    try {
      const attempt =
        guided && activity
          ? await practiceRequest<DrawnQuestion | null>({
              action: "guided",
              lesson,
              activity: activity.id,
              take,
            })
          : question?.id === assignmentId
            ? await practiceRequest<DrawnQuestion | null>({ action: "assignment", lesson })
            : question;
      if (!attempt) throw new Error("No se pudo iniciar la entrega. Intenta de nuevo.");
      if (!attempt.submitted_at) {
        const { error } = await supabase.storage
          .from("academy-recordings")
          .upload(attempt.id, clip.blob, { contentType: clip.blob.type, upsert: false });
        try {
          await practiceRequest({ action: "submit", attempt: attempt.id, seconds: clip.seconds });
        } catch (failure) {
          if (error) {
            if ("statusCode" in error && String(error.statusCode) === "413") {
              throw new Error(
                "El servidor rechazó el tamaño del video. Guarda una copia y vuelve a grabar en menor resolución.",
              );
            }
            throw new Error("No se pudo subir el video. Tu grabación sigue lista para reintentar.");
          }
          throw failure;
        }
      }
      setHistory((previous) => [
        {
          ...attempt,
          lesson,
          submitted_at: attempt.submitted_at ?? new Date().toISOString(),
          duration_seconds: attempt.submitted_at ? null : clip.seconds,
          scores: null,
          feedback: null,
          full_name: "",
          student_id: "",
        },
        ...previous.filter(({ id }) => id !== attempt.id),
      ]);
      onSubmitted?.(lesson);
      if (examRecording && !attempt.submitted_at) {
        // The Coach prepares the draft dictamen; the instructor approves it before the student sees it.
        const delivered = clip.blob;
        setExamPreparing(true);
        setExamRevision((value) => value + 1);
        void prepareDictamen(attempt.id, delivered)
          .catch((reason: Error) =>
            setMessage(
              `Tu examen quedó entregado. ${reason.message} Puedes reintentar el dictamen desde esta pantalla.`,
            ),
          )
          .finally(() => {
            setExamPreparing(false);
            setExamRevision((value) => value + 1);
          });
      }
      if (guided) {
        // A completed cloud delivery also makes it safe to leave this screen.
        setExported((previous) => ({ ...previous, [take]: true }));
      } else {
        setLastDelivered(clip.blob);
        setClip(undefined);
        setQuestion(undefined);
      }
      setMessage(
        attempt.submitted_at
          ? "Ya habías entregado esta actividad. Conserva el nuevo video como toma de práctica."
          : examRecording
            ? "Examen final entregado. El Coach Interactivo está preparando tu dictamen para que tu instructor lo revise y lo apruebe."
            : question?.id === assignmentId
              ? "Entrega recibida. Quedó registrada para tu diploma; analízala con el Coach Interactivo y llévala a tu próxima clase en vivo."
              : "Grabación entregada. Tu instructor podrá revisarla desde su panel.",
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo entregar el video.");
    } finally {
      setBusy(false);
    }
  }

  const clipLimitMessage =
    clip &&
    (clip.seconds > limit
      ? examRecording
        ? "Tu examen supera los ocho minutos. Guarda la copia y haz una toma más breve para entregar."
        : "La grabación supera los tres minutos. Puedes guardar la copia y hacer una toma más corta para entregar."
      : examRecording && assignment && clip.seconds < assignment.minSeconds - 15
        ? "Tu examen dura menos de cuatro minutos. Desarrolla tu exposición completa y vuelve a grabar."
        : clip.blob.size > maxRecordingBytes
          ? "El video supera 150 MB. Puedes guardar una copia y volver a grabar en menor resolución o desde el campus."
          : "");

  if (guided) {
    const [minimum, maximum] = guided.goal;
    const delivered =
      !!activity &&
      history.some(
        ({ prompt, submitted_at }) =>
          submitted_at && prompt === `${activity.title} · ${guided.takes[take]}`,
      );
    const elapsed = recording ? seconds : (clip?.seconds ?? 0);
    return (
      <section
        aria-label="Tomas de práctica"
        className="space-y-4 rounded-xl border border-slate-600 bg-slate-950/70 p-4 sm:p-6"
      >
        <p className="text-sm text-slate-300">
          {draftScope
            ? "Guarda tu toma en este navegador para revisarla al volver. También puedes descargar una copia."
            : "En esta vista, descarga una copia si quieres conservar la toma."}
        </p>
        {guided.takes.length > 1 && (
          <fieldset className="flex flex-wrap gap-2" disabled={recording || busy || loadingDrafts}>
            <legend className="mb-2 text-sm text-slate-300">
              Elige la toma que quieres revisar
            </legend>
            {guided.takes.map((label, index) => (
              <Button
                key={label}
                type="button"
                variant={take === index ? "default" : "outline"}
                aria-pressed={take === index}
                onClick={() => {
                  setTake(index);
                  setMessage("");
                }}
              >
                {label}
                {clips[index] ? " ✓" : ""}
              </Button>
            ))}
          </fieldset>
        )}
        <h3 className="font-display text-xl text-sky-100">{guided.takes[take]}</h3>
        {delivered && (
          <p className="text-sm font-medium text-cyan-200" role="status">
            Entrega registrada para esta versión.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <time aria-label="Tiempo de la toma" className="font-mono text-xl tabular-nums">
            {clock(elapsed)}
          </time>
          <span>Meta: {minimum === maximum ? minimum : `${minimum} a ${maximum}`} s</span>
          {recording && (
            <span role="status" className="font-semibold text-rose-300">
              ● Grabando
            </span>
          )}
          {elapsed >= minimum && <span className="text-cyan-200">Meta alcanzada</span>}
        </div>
        <video
          ref={videoPreview}
          hidden={!recording}
          muted
          playsInline
          autoPlay
          className="aspect-video w-full max-w-xl -scale-x-100 rounded-xl bg-black object-cover ring-2 ring-rose-400/70"
        />
        {clip && !recording && (
          <>
            <video
              key={clip.url}
              controls
              muted={guided.silentReview}
              playsInline
              src={clip.url}
              className="aspect-video w-full max-w-xl rounded-lg bg-black"
            />
            {guided.silentReview && (
              <p className="text-sm text-slate-300">
                El video se abre sin sonido para que observes tu expresión corporal.
              </p>
            )}
            <p className="text-sm text-sky-200" role="status">
              {copies[take]
                ? "Toma guardada en este navegador."
                : exported[take]
                  ? "Copia exportada a tu dispositivo."
                  : "Toma lista para revisar · pendiente de guardar."}
            </p>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          {recording ? (
            <Button
              className="campus-recording-ring h-12 rounded-full bg-white px-6 font-semibold text-slate-950 hover:bg-slate-100"
              onClick={() => recorder.current?.stop()}
            >
              <CircleStop /> Detener
            </Button>
          ) : (
            <>
              {guided.referenceTake !== take && (
                <Button
                  disabled={busy || loadingDrafts}
                  className="h-12 rounded-full bg-rose-500 px-6 font-semibold text-white shadow-lg shadow-rose-500/25 hover:bg-rose-400"
                  onClick={() => {
                    if (
                      !clip ||
                      window.confirm(
                        `¿Reemplazar «${guided.takes[take]}» si la nueva toma se graba correctamente?`,
                      )
                    )
                      void start();
                  }}
                >
                  <span aria-hidden="true" className="campus-rec-dot" />{" "}
                  {busy ? "Preparando…" : clip ? "Repetir esta toma" : "Grabar"}
                </Button>
              )}
              <Button
                variant="outline"
                disabled={busy || loadingDrafts}
                onClick={() => captureInput.current?.click()}
              >
                <Upload /> Cargar video
              </Button>
              <input
                ref={captureInput}
                type="file"
                accept="video/*,.mov,.webm,.mp4"
                hidden
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (
                    file &&
                    (!clip ||
                      window.confirm(`¿Reemplazar «${guided.takes[take]}» con este archivo?`))
                  )
                    void acceptNativeVideo(file);
                }}
              />
              {clip && (
                <>
                  {!localPractice && !preview && !delivered && guided.referenceTake !== take && (
                    <Button disabled={busy || !!clipLimitMessage} onClick={() => void submit()}>
                      <Upload /> Entregar esta toma
                    </Button>
                  )}
                  {draftScope && !copies[take] && (
                    <Button
                      variant="outline"
                      disabled={busy || !!clipLimitMessage}
                      onClick={() => void keepGuidedTake()}
                    >
                      Guardar en este navegador
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => void saveLocalVideo(clip.blob, true)}
                  >
                    <Download /> Descargar copia
                  </Button>
                  <Button variant="ghost" disabled={busy} onClick={() => void removeGuidedTake()}>
                    Quitar toma
                  </Button>
                </>
              )}
            </>
          )}
        </div>
        {guided.referenceTake === take && !clip && !loadingDrafts && (
          <p className="text-sm text-slate-300">
            Carga tu grabación anterior si la guardaste como archivo.
          </p>
        )}
        {clipLimitMessage && <p className="text-sm text-amber-200">{clipLimitMessage}</p>}
        {message && (
          <p role="status" className="text-sm text-sky-200">
            {message}
          </p>
        )}
      </section>
    );
  }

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
      {mobileCamera && (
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
      {lesson > 1 && !preview && (
        <input
          ref={uploadInput}
          type="file"
          accept="video/*,.mov,.webm,.mp4"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void acceptNativeVideo(file);
          }}
        />
      )}
      {!question && assignment && !freePractice ? (
        <div className="space-y-5 motion-safe:animate-in motion-safe:fade-in">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-cyan-100">
            {examMode ? "Tu examen final · Clase 12" : `Tu entrega de la clase ${lessonLabel}`}
          </p>
          <h2
            id="practice-title"
            className="max-w-3xl text-balance font-editorial text-[1.45rem] font-semibold leading-snug sm:text-[2rem]"
          >
            {assignment.prompt}
          </h2>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-xs sm:gap-3 sm:text-sm">
            <div className="rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2">
              <dt className="text-cyan-100">Duración</dt>
              <dd className="mt-0.5 whitespace-nowrap text-white">
                {span(assignment.minSeconds, assignment.maxSeconds)}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2">
              <dt className="text-cyan-100">Se observa especialmente</dt>
              <dd className="mt-0.5 text-white">{assignment.focus}</dd>
            </div>
          </dl>

          {examMode && (
            <p className="text-sm text-slate-300">
              Es tu examen final: una sola toma de principio a fin. Al entregarlo, el audio se envía
              una sola vez al Coach Interactivo para preparar tu dictamen; no se guardan ni el audio
              ni la transcripción. Tu instructor revisa el dictamen y lo aprueba antes de que lo
              recibas. No usa tus análisis mensuales del Coach.
            </p>
          )}
          {examMode && !preview && (
            <FinalExamPanel
              revision={examRevision}
              take={lastDelivered}
              preparing={examPreparing}
            />
          )}
          {examMode && preview && (
            <details className="rounded-2xl border border-slate-700 bg-slate-950/40 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-sky-100">
                Vista de estudiante: ver un ejemplo del dictamen aprobado
              </summary>
              <div className="mt-4">
                <FinalDictamen dictamen={sampleDictamen} approvedAt={new Date().toISOString()} />
              </div>
            </details>
          )}
          {history.some(
            (item) =>
              item.submitted_at && item.prompt.startsWith(`Entrega de la clase ${lessonLabel}`),
          ) ? (
            examMode ? null : (
              <p className="flex items-center gap-2 rounded-xl border border-emerald-300/50 bg-emerald-300/10 p-3 text-sm text-emerald-100">
                <CheckCircle2 size={18} /> Ya entregaste la práctica de esta clase. Puedes seguir
                practicando con preguntas al azar.
              </p>
            )
          ) : (
            <Button
              className="h-12 w-full rounded-full bg-cyan-200 px-6 text-base font-semibold text-slate-950 hover:bg-cyan-100 sm:w-auto"
              disabled={busy || (!preview && !ready)}
              onClick={() => {
                setQuestion({
                  id: assignmentId,
                  prompt: assignment.prompt,
                  category: categories[0] ?? "criterio",
                  difficulty: 1,
                });
                setSeconds(0);
              }}
            >
              <Camera /> {examMode ? "Empezar mi examen final" : "Empezar mi entrega"}{" "}
              <ArrowRight />
            </Button>
          )}
          <p className="max-w-2xl text-sm text-slate-300">
            Graba tu respuesta y entrégala. El Coach Interactivo la analiza al instante. En
            autodidacta, tu instructor evalúa tu avance en vivo en las clases 1, 6 y 12; en la
            mentoría en vivo, además revisa cada entrega y te envía un informe. Esta entrega cuenta
            para tu diploma.
          </p>
          <button
            type="button"
            className="block text-sm text-cyan-100 underline underline-offset-4"
            onClick={() => setFreePractice(true)}
          >
            Práctica libre (opcional): responder una pregunta al azar
          </button>
        </div>
      ) : !question ? (
        <div className="space-y-5 motion-safe:animate-in motion-safe:fade-in">
          {assignment && (
            <button
              type="button"
              className="text-sm text-cyan-100 underline underline-offset-4"
              onClick={() => setFreePractice(false)}
            >
              ← Volver a tu entrega de la clase {lessonLabel}
            </button>
          )}
          <h2
            id="practice-title"
            className="font-editorial text-[1.6rem] font-semibold leading-tight sm:text-[2.4rem]"
          >
            {assignment ? "Práctica libre" : "Tu turno de hablar"}
          </h2>
          <p className="max-w-2xl text-slate-200">
            {categories.length > 1 ? "Elige una categoría y un nivel." : "Elige un nivel."} Verás
            una sola pregunta. Graba tu respuesta con cámara y micrófono para completar la clase.
          </p>
          <fieldset className="space-y-2" hidden={categories.length < 2}>
            <legend className="mb-2 text-sm font-medium text-cyan-100">Categoría</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {categories
                .map((id) => [id, categoryLabels[id]] as const)
                .map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={category === id}
                    onClick={() => setCategory(id)}
                    className="rounded-xl border border-slate-400 bg-slate-950/70 p-4 text-left text-white transition-colors aria-pressed:border-cyan-200 aria-pressed:bg-cyan-200 aria-pressed:text-slate-950"
                  >
                    {label}
                  </button>
                ))}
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
            {question.id === assignmentId && assignment
              ? `Tu entrega de la clase ${lessonLabel} · ${span(assignment.minSeconds, assignment.maxSeconds)}`
              : `${categoryLabels[question.category]} · ${levels[question.difficulty - 1]}`}
          </p>
          <h2
            id="practice-title"
            className={`max-w-3xl text-balance transition-all duration-300 ${
              recording || clip
                ? "line-clamp-3 text-base leading-snug text-slate-200 sm:text-xl"
                : "font-editorial text-[1.45rem] font-semibold leading-snug sm:text-[2.2rem]"
            }`}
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
              {recording
                ? "Grabando"
                : question.id === assignmentId && assignment
                  ? `Objetivo: ${span(assignment.minSeconds, assignment.maxSeconds)}`
                  : "Objetivo: 60–90 segundos"}
            </span>
          </div>
          <div
            hidden={!recording}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-black ring-2 ring-rose-400/70"
          >
            <video
              ref={videoPreview}
              muted
              playsInline
              autoPlay
              className="aspect-video w-full -scale-x-100 object-cover"
            />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-white backdrop-blur">
              <span className="size-2 rounded-full bg-rose-500 motion-safe:animate-pulse" />
              REC {clock(seconds)}
            </span>
          </div>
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
              className="aspect-video w-full max-w-2xl rounded-2xl bg-black object-contain"
            />
          )}
          <div className="flex flex-wrap gap-2 max-sm:sticky max-sm:bottom-0 max-sm:z-20 max-sm:-mx-5 max-sm:border-t max-sm:border-slate-800 max-sm:bg-slate-950/95 max-sm:px-5 max-sm:py-3 max-sm:backdrop-blur [&>*]:max-sm:flex-1">
            {recording ? (
              <Button
                onClick={() => {
                  if (recorder.current?.state === "recording") recorder.current.stop();
                }}
                className="campus-recording-ring h-14 rounded-full bg-white px-8 text-base font-semibold text-slate-950 hover:bg-slate-100"
              >
                <CircleStop /> Detener
              </Button>
            ) : clip ? (
              <>
                {!preview && (
                  <Button
                    disabled={busy || !!clipLimitMessage}
                    className="bg-cyan-200 text-slate-950 hover:bg-cyan-100"
                    onClick={() => void submit()}
                  >
                    <Upload /> {busy ? "Entregando…" : "Entregar grabación"}
                  </Button>
                )}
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
                  disabled={busy}
                  className="h-14 w-full basis-full rounded-full bg-rose-500 px-8 text-base font-semibold text-white shadow-lg shadow-rose-500/30 hover:bg-rose-400 sm:w-auto sm:basis-auto"
                  onClick={() => (mobileCamera ? openNativeCamera() : void start())}
                >
                  <span aria-hidden="true" className="campus-rec-dot" /> Empezar a grabar
                </Button>
                {lesson > 1 && !preview && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => uploadInput.current?.click()}
                  >
                    <Upload /> Cargar respuesta grabada
                  </Button>
                )}
                {mobileCamera && (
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
                  {question.id === assignmentId ? "Volver a la consigna" : "Elegir otra pregunta"}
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
          {/* Administrators previewing the course use their own monthly allowance of 20 analyses. */}
          {/* The final exam gets its own dictamen; the Coach analyzes takes of up to three minutes. */}
          {clip && !recording && !examRecording && (
            <CoachPanel take={clip.blob} lesson={lesson} prompt={question.prompt} />
          )}
          {preview && (
            <p className="text-sm text-slate-300">
              Vista de estudiante: puedes grabar, revisar, descargar y analizar tu práctica con el
              Coach Interactivo (usa tus análisis de administrador). En esta vista la grabación no
              se entrega ni se guarda en el campus.
            </p>
          )}
          {!preview && !recording && !clip && (
            <p className="text-sm text-slate-300">
              {mobileCamera
                ? "Permite el acceso a la cámara y al micrófono si el teléfono lo solicita. Al volver, revisa el video y usa Guardar en el teléfono para conservar una copia en Fotos o Galería."
                : examMode
                  ? "Tu instructor tendrá acceso a la grabación que entregues. Tu examen dura de 4 a 8 minutos."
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
