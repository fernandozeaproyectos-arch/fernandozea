import { useCallback, useEffect, useState } from "react";
import { FileCheck2, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoachAudioError, prepareExamAudio } from "@/lib/coach-audio";
import {
  examMaxSeconds,
  examSampleRate,
  type Dictamen,
  type FinalReviewStatus,
} from "@/lib/final-exam";
import { loadFinalReview, requestDictamen } from "@/lib/final-exam-client";
import { FinalDictamen } from "./FinalDictamen";

/** Prepares the Coach's draft right after the final exam is handed in. */
export async function prepareDictamen(attempt: string, take: Blob) {
  const audio = await prepareExamAudio(take, examSampleRate, examMaxSeconds);
  return requestDictamen({ consent: true, attempt, ...audio });
}

export function FinalExamPanel({
  revision,
  take,
  preparing,
}: {
  /** Changes after a delivery, to read the status again. */
  revision: number;
  /** The delivered take, while it is still in this browser, to retry the dictamen. */
  take?: Blob;
  preparing: boolean;
}) {
  const [status, setStatus] = useState<FinalReviewStatus | null>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const refresh = useCallback(() => {
    void loadFinalReview()
      .then((rows) => {
        setStatus(rows[0] ?? null);
        setError("");
      })
      .catch((reason: Error) => setError(reason.message));
  }, []);
  useEffect(refresh, [refresh, revision]);

  if (status === undefined && !error) return null;
  if (!status) return error ? <p className="text-sm text-amber-200">{error}</p> : null;

  if (status.approved_at && status.published)
    return (
      <section className="space-y-4" aria-labelledby="final-exam-result">
        <h3
          id="final-exam-result"
          className="flex items-center gap-2 font-editorial text-2xl font-semibold text-white"
        >
          <ShieldCheck aria-hidden="true" className="size-6 text-emerald-300" /> Tu examen final
        </h3>
        <FinalDictamen dictamen={status.published} approvedAt={status.approved_at} />
      </section>
    );

  async function retry() {
    if (!take || !status) return;
    setBusy(true);
    setNotice("");
    try {
      await prepareDictamen(status.attempt_id, take);
      refresh();
    } catch (reason) {
      setNotice(
        reason instanceof CoachAudioError || reason instanceof Error
          ? reason.message
          : "No se pudo preparar el dictamen.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-sky-200/30 bg-sky-300/[0.06] p-5">
      <p className="flex items-center gap-2 font-semibold text-sky-100">
        {preparing || busy ? (
          <Loader2 aria-hidden="true" className="size-5 animate-spin" />
        ) : (
          <FileCheck2 aria-hidden="true" className="size-5" />
        )}
        Tu examen final está en revisión
      </p>
      <p className="text-sm text-slate-200">
        {preparing || busy
          ? "El Coach Interactivo está preparando tu dictamen. Puede tardar un par de minutos; puedes seguir en el campus."
          : status.has_draft
            ? "El Coach Interactivo ya preparó tu dictamen. Tu instructor lo revisa, lo ajusta si hace falta y lo aprueba; en cuanto lo haga, lo verás aquí."
            : "Tu instructor revisará tu video y te entregará tu dictamen aquí."}
      </p>
      {!status.has_draft && !preparing && take && (
        <Button
          variant="outline"
          className="bg-slate-900 text-white"
          disabled={busy}
          onClick={() => void retry()}
        >
          <RefreshCw /> Preparar mi dictamen
        </Button>
      )}
      {notice && <p className="text-sm text-amber-200">{notice}</p>}
    </section>
  );
}

/** An illustrative dictamen for the administrator's student view. */
export const sampleDictamen: Dictamen = {
  version: 1,
  course: "Ejemplo ilustrativo",
  prompt: "Examen final",
  durationSeconds: 372,
  words: 806,
  wordsPerMinute: 130,
  pace: "adecuado",
  pauses: 61,
  longPauses: 4,
  longestPause: 3.1,
  fillers: [
    { word: "este", count: 9 },
    { word: "o sea", count: 4 },
  ],
  fillerTotal: 13,
  fillersPerMinute: 2.1,
  criteria: [
    {
      criterion: "Claridad de idea",
      score: 4,
      evidence: "Si recuerdas una sola cosa: la confianza se entrena.",
      comment: "Tu mensaje central se entiende y lo repites al cerrar.",
    },
    {
      criterion: "Estructura",
      score: 4,
      evidence: "0:12 apertura con pregunta; 5:40 cierre con llamada a la acción.",
      comment: "Apertura, desarrollo y cierre claros; la transición del minuto 3 fue abrupta.",
    },
    {
      criterion: "Escucha y pertinencia",
      score: 3,
      evidence: "La objeción aparece hasta el minuto 5.",
      comment: "Respondes a la consigna; anticipa antes la objeción de tu audiencia.",
    },
    {
      criterion: "Voz y pausas",
      score: 4,
      evidence: "Pausa de 2 s antes del dato central.",
      comment: "Buen manejo del silencio; baja el ritmo en la historia.",
    },
    {
      criterion: "Presencia y autenticidad",
      score: 4,
      evidence: "Tono cálido y convencido en la historia personal.",
      comment: "Se percibe seguridad; sostén la energía en el último minuto.",
    },
  ],
  average: 3.8,
  meetsDiploma: true,
  moments: [
    { time: "0:12", kind: "acierto", note: "Abres con una pregunta que conecta con tu audiencia." },
    {
      time: "2:48",
      kind: "mejora",
      note: "Cambias de tema sin transición; anuncia el siguiente punto.",
    },
    { time: "4:05", kind: "acierto", note: "La pausa antes del dato le da peso." },
    { time: "5:40", kind: "acierto", note: "Cierras con una acción concreta y una fecha." },
  ],
  centralMessage: {
    summary: "La confianza para hablar en público se entrena con práctica deliberada.",
    comment: "Claro y repetido al inicio y al final.",
  },
  structure: {
    opening: { score: 4, comment: "Pregunta inicial efectiva." },
    development: { score: 3, comment: "Una transición abrupta." },
    closing: { score: 4, comment: "Llamada a la acción concreta." },
  },
  strengths: [
    "Mensaje central claro y memorable.",
    "Uso intencional de las pausas.",
    "Historia personal bien contada.",
  ],
  improvements: [
    "Anticipa la objeción principal antes del minuto 3.",
    "Reduce “este” al empezar las frases.",
  ],
  summary:
    "Este es un ejemplo de cómo se ve el dictamen que recibe cada estudiante. El comentario final lo escribe o ajusta su instructor antes de aprobarlo.",
  baseline: {
    lesson: 1,
    date: "2027-01-10T18:00:00Z",
    wordsPerMinute: 168,
    fillersPerMinute: 6.4,
    longPauses: 1,
  },
  source: "coach",
};
