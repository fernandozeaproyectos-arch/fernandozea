import { useEffect, useRef, useState, type FormEvent } from "react";
import { ClipboardCheck, Download, FileText, Play, ShieldCheck, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { previewCourseOptions } from "@/lib/campus-preview-courses";
import {
  courseAssignmentRequest,
  downloadInstructorManual,
  fetchInstructorManual,
  practiceRequest,
} from "@/lib/campus-practice-client";
import { rubric, type PracticeAttempt } from "@/lib/campus-practice";
import { supabase } from "@/integrations/supabase/client";
import type { AdminFinalReview } from "@/lib/final-exam";
import { approveFinalExam, loadFinalReviews } from "@/lib/final-exam-client";
import { FinalDictamen } from "./FinalDictamen";

const lessonsThrough = (last: number) => Array.from({ length: last }, (_, index) => index + 1);

/**
 * Atajos según el pago cubierto. Por Zoom (autodidacta y mentoría) hay 2 pagos: el primero abre
 * las clases 1 a 5 y el segundo, antes de la clase 6, abre el curso completo. En presencial hay
 * 3 pagos, antes de las clases 1, 4 y 8.
 */
const PAYMENT_PRESETS = [
  { label: "Zoom · 1.er pago (clases 1–5)", through: 5, hint: "Autodidacta o mentoría por Zoom" },
  { label: "Presencial · 1.er pago (1–3)", through: 3, hint: "Presencial en Guadalajara" },
  { label: "Presencial · 2.º pago (1–7)", through: 7, hint: "Presencial en Guadalajara" },
  { label: "Curso completo (1–12)", through: 12, hint: "Último pago cubierto o pago total" },
];

/** The course this student sees in the campus. */
function CourseAssignment({ student }: { student: string }) {
  const [saved, setSaved] = useState<string>();
  const [course, setCourse] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    void courseAssignmentRequest(student)
      .then(({ course: current }) => {
        if (!active) return;
        setSaved(current);
        setCourse(current);
      })
      .catch((error: Error) => {
        if (active) setMessage(error.message);
      });
    return () => {
      active = false;
    };
  }, [student]);

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const result = await courseAssignmentRequest(student, course);
      setSaved(result.course);
      setMessage("Curso guardado. La persona lo verá al volver a cargar el campus.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se guardó el curso.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor={`curso-${student}`} className="block text-sm font-medium">
        Curso en el que está inscrita la persona
      </label>
      <p className="text-xs text-muted-foreground">
        Es el curso que verá en el campus. Elígelo antes de habilitar las clases.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <select
          id={`curso-${student}`}
          value={course}
          disabled={busy || saved === undefined}
          onChange={(event) => setCourse(event.currentTarget.value)}
          className="rounded-md border border-input bg-background p-2 text-sm"
        >
          {saved === undefined && <option value="">Cargando…</option>}
          {previewCourseOptions.map((option) => (
            <option key={option.slug} value={option.slug}>
              {option.label}
            </option>
          ))}
        </select>
        <Button
          size="sm"
          disabled={busy || saved === undefined || course === saved}
          onClick={() => void save()}
        >
          Guardar curso
        </Button>
      </div>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </div>
  );
}

export function ClassAccess({ student }: { student: string }) {
  const [grants, setGrants] = useState<number[]>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    void practiceRequest<number[]>({ action: "lessons", student })
      .then((result) => {
        if (active) setGrants(result);
      })
      .catch((error: Error) => {
        if (active) setMessage(error.message);
      });
    return () => {
      active = false;
    };
  }, [student]);

  async function save() {
    if (!grants) return;
    setBusy(true);
    setMessage("");
    try {
      setGrants(await practiceRequest<number[]>({ action: "lessons", student, lessons: grants }));
      setMessage("Acceso actualizado.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se guardaron los cambios.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full space-y-3 border-t border-border pt-3">
      <CourseAssignment student={student} />
      {grants && (
        <>
          <fieldset disabled={busy}>
            <legend className="mb-2 text-sm font-medium">Clases habilitadas</legend>
            <p className="mb-2 text-xs text-muted-foreground">
              Habilita las clases conforme se cubre cada pago. La introducción, las fichas, los
              anexos y la Videoteca se abren desde el primer pago.
            </p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 12 }, (_, index) => index + 1).map((number) => (
                <label
                  key={number}
                  className="flex min-h-11 items-center gap-2 rounded border border-border px-2 py-1.5 text-sm sm:min-h-0"
                >
                  <input
                    type="checkbox"
                    checked={grants.includes(number)}
                    onChange={(event) => {
                      setGrants(
                        event.currentTarget.checked
                          ? [...grants, number]
                          : grants.filter((item) => item !== number),
                      );
                    }}
                  />
                  Clase {number}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_PRESETS.map((preset) => (
              <Button
                key={preset.label}
                size="sm"
                variant="outline"
                disabled={busy}
                title={preset.hint}
                onClick={() => setGrants(lessonsThrough(preset.through))}
              >
                {preset.label}
              </Button>
            ))}
            <Button size="sm" disabled={busy} onClick={() => void save()}>
              Guardar acceso
            </Button>
          </div>
        </>
      )}
      {!grants && !message && <p role="status">Cargando accesos…</p>}
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </div>
  );
}

export function InstructorStudio() {
  const [submissions, setSubmissions] = useState<PracticeAttempt[]>();
  const [selection, setSelection] = useState("");
  const [error, setError] = useState("");
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [manual, setManual] = useState("");
  useEffect(
    () => () => {
      if (manual) URL.revokeObjectURL(manual);
    },
    [manual],
  );
  const [revision, setRevision] = useState(0);
  const [reviews, setReviews] = useState<Map<string, AdminFinalReview>>(new Map());
  const [reviewsError, setReviewsError] = useState("");
  useEffect(() => {
    let active = true;
    void loadFinalReviews()
      .then((items) => {
        if (!active) return;
        setReviews(new Map(items.map((item) => [item.attempt_id, item])));
        setReviewsError("");
      })
      .catch((reason: Error) => active && setReviewsError(reason.message));
    return () => {
      active = false;
    };
  }, [revision]);
  useEffect(() => {
    let active = true;
    void practiceRequest<PracticeAttempt[]>(undefined, undefined, true)
      .then((items) => {
        if (active) setSubmissions(items.filter((item) => item.submitted_at));
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message);
      });
    return () => {
      active = false;
    };
  }, [revision]);

  const people = new Map(submissions?.map((item) => [item.student_id, item.full_name]));
  const visible = submissions?.filter((item) => !selection || item.student_id === selection);
  const progression = selection
    ? Array.from({ length: 12 }, (_, index) => {
        const latest = visible?.find((item) => item.lesson === index + 1 && item.scores);
        return latest?.scores ? latest.scores.reduce((total, score) => total + score, 0) / 5 : 0;
      })
    : [];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Grabaciones y evaluación</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={downloadBusy}
            onClick={() => {
              if (manual) {
                setManual("");
                return;
              }
              setDownloadBusy(true);
              setError("");
              void fetchInstructorManual()
                .then(setManual)
                .catch((reason: Error) => setError(reason.message))
                .finally(() => setDownloadBusy(false));
            }}
          >
            <FileText /> {manual ? "Cerrar manual" : "Ver manual del instructor"}
          </Button>
          <Button
            variant="outline"
            disabled={downloadBusy}
            onClick={() => {
              setDownloadBusy(true);
              setError("");
              void downloadInstructorManual()
                .catch((reason: Error) => setError(reason.message))
                .finally(() => setDownloadBusy(false));
            }}
          >
            <Download /> Descargar PDF
          </Button>
        </div>
      </div>
      {manual && (
        <iframe
          title="Manual privado del instructor"
          src={manual}
          className="h-[75vh] w-full rounded-lg border border-border"
        />
      )}
      {error && <p role="alert">{error}</p>}
      {!submissions && !error && <p role="status">Cargando grabaciones…</p>}
      {submissions?.length === 0 && <p>Todavía no hay grabaciones entregadas.</p>}
      {!!people.size && (
        <div className="space-y-2">
          <Label htmlFor="evaluation-student">Estudiante</Label>
          <select
            id="evaluation-student"
            value={selection}
            onChange={(event) => setSelection(event.currentTarget.value)}
            className="block rounded-md border border-input bg-background p-2"
          >
            <option value="">Todo el alumnado</option>
            {[...people].map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
      {!!progression.length && (
        <figure className="space-y-3 rounded-xl border border-border p-4">
          <figcaption className="font-semibold">
            Progreso por clase · media de la rúbrica sobre 5
          </figcaption>
          <div className="grid grid-cols-6 gap-3 sm:grid-cols-12">
            {progression.map((score, index) => (
              <div
                key={index}
                className="text-center text-xs"
                title={score ? `Clase ${index + 1}: ${score.toFixed(1)}/5` : "Sin calificar"}
              >
                <div className="mx-auto flex h-20 w-5 items-end rounded bg-muted">
                  <span
                    className="block w-full rounded bg-primary"
                    style={{ height: `${score * 20}%` }}
                  />
                </div>
                <span className="mt-2 block">C{index + 1}</span>
                <span className="block text-muted-foreground">
                  {score ? score.toFixed(1) : "—"}
                </span>
              </div>
            ))}
          </div>
        </figure>
      )}
      {reviewsError && visible?.some(({ lesson }) => lesson === 12) && (
        <p role="status" className="text-sm text-muted-foreground">
          Dictámenes del examen final: {reviewsError}
        </p>
      )}
      {visible?.map((attempt) => (
        <Submission
          key={`${attempt.id}:${reviews.has(attempt.id)}`}
          attempt={attempt}
          review={reviews.get(attempt.id)}
          onSaved={() => setRevision((current) => current + 1)}
        />
      ))}
    </section>
  );
}

function Submission({
  attempt,
  review,
  onSaved,
}: {
  attempt: PracticeAttempt;
  review?: AdminFinalReview;
  onSaved: () => void;
}) {
  const finalExam = attempt.lesson === 12;
  const draft = review?.draft;
  const [url, setUrl] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  // An ungraded final exam starts from the Coach's proposal; the instructor adjusts it and approves.
  const [scores, setScores] = useState(
    attempt.scores ??
      (finalExam && draft ? draft.criteria.map(({ score }) => score) : [0, 0, 0, 0, 0]),
  );
  const [feedback, setFeedback] = useState(
    attempt.feedback ?? (finalExam && draft ? draft.summary : ""),
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadVideo() {
    setMessage("");
    setBusy(true);
    try {
      const { data, error } = await supabase.storage
        .from("academy-recordings")
        .createSignedUrl(attempt.id, 300);
      if (error || !data) throw new Error("No se pudo abrir la grabación.");
      setUrl(data.signedUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo abrir la grabación.");
    } finally {
      setBusy(false);
    }
  }

  async function grade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (finalExam) {
        await approveFinalExam({
          attempt: attempt.id,
          scores,
          feedback,
          dictamen: draft ?? null,
        });
        setMessage("Dictamen aprobado. La persona ya puede verlo en su examen final.");
      } else {
        await practiceRequest({ action: "grade", attempt: attempt.id, scores, feedback });
        setMessage("Evaluación guardada.");
      }
      onSaved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se guardó la evaluación.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="space-y-4 rounded-xl border border-border bg-card p-4">
      <summary className="cursor-pointer font-medium">
        {attempt.full_name} · {finalExam ? "Examen final" : `Clase ${attempt.lesson}`} ·{" "}
        {attempt.duration_seconds} s ·{" "}
        {finalExam
          ? review?.approved_at
            ? "Dictamen aprobado"
            : draft
              ? "Dictamen por aprobar"
              : "Por evaluar"
          : attempt.scores
            ? "Calificada"
            : "Por evaluar"}
      </summary>
      <p className="text-sm">{attempt.prompt}</p>
      {url && (
        <video
          ref={video}
          controls
          playsInline
          src={url}
          className="aspect-video w-full max-w-2xl rounded-lg bg-black"
        />
      )}
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void loadVideo()}>
        <Play /> {url ? "Renovar enlace de video" : "Cargar video"}
      </Button>
      {finalExam && review?.approved_at && review.published && (
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <ShieldCheck className="size-4" /> Dictamen aprobado y publicado. Puedes ajustarlo y
            volver a aprobarlo.
          </p>
          <FinalDictamen dictamen={review.published} theme="admin" />
        </div>
      )}
      {finalExam && draft && !review?.approved_at && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Borrador preparado por el Coach Interactivo. La persona no lo ve hasta que lo apruebes.
            Toca un minuto para ir a ese momento del video.
          </p>
          <FinalDictamen
            dictamen={draft}
            theme="admin"
            draft
            onSeek={(time) => {
              if (!video.current) {
                void loadVideo();
                return;
              }
              video.current.currentTime = time;
              void video.current.play();
            }}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setScores(draft.criteria.map(({ score }) => score));
              setFeedback(draft.summary);
            }}
          >
            <Wand2 /> Volver a la propuesta del Coach
          </Button>
        </div>
      )}
      {finalExam && !draft && (
        <p className="text-sm text-muted-foreground">
          No hay borrador del Coach para este examen (no se preparó o falló). Califica con la
          rúbrica y escribe el dictamen; al aprobarlo, la persona lo recibe en su examen final.
        </p>
      )}
      <form onSubmit={(event) => void grade(event)} className="space-y-3">
        <fieldset className="grid gap-2 sm:grid-cols-2" disabled={busy}>
          <legend className="mb-2 text-sm font-medium">Rúbrica</legend>
          {rubric.map((criterion, index) => (
            <label
              key={criterion}
              className="flex items-center justify-between gap-2 rounded border border-border p-2 text-sm"
            >
              {criterion}
              <select
                required
                value={scores[index] || ""}
                onChange={(event) =>
                  setScores(
                    scores.map((value, position) =>
                      position === index ? Number(event.currentTarget.value) : value,
                    ),
                  )
                }
                className="rounded border border-input bg-background p-1.5"
              >
                <option value="">—</option>
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}/5
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <label className="block space-y-2 text-sm">
          <span>
            {finalExam
              ? "Comentario del dictamen para la persona (lo verá como comentario de su instructor)"
              : "Retroalimentación para la persona participante"}
          </span>
          <Textarea
            rows={finalExam ? 7 : undefined}
            value={feedback}
            disabled={busy}
            onChange={(event) => setFeedback(event.currentTarget.value)}
            maxLength={3000}
          />
        </label>
        <Button
          type="submit"
          disabled={busy || scores.some((value) => !value) || (finalExam && !feedback.trim())}
        >
          <ClipboardCheck /> {finalExam ? "Aprobar y publicar dictamen" : "Guardar evaluación"}
        </Button>
      </form>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </details>
  );
}
