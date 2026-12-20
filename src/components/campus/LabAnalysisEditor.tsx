import { useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { labRequest } from "@/lib/campus-lab-client";
import {
  analysisCriteria,
  asClock,
  emptyAnalysis,
  labAnalysisSchema,
  readAnalysis,
  type LabAction,
  type LabAnalysis,
  type LabVideo,
} from "@/lib/campus-lab";
import { LabAnalysisView } from "./LabAnalysisView";

const selectClass = "rounded-md border border-input bg-background p-2 text-sm";
const lines = (value: string) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

function parseClock(value: string) {
  const parts = value.trim().split(":").map(Number);
  if (!parts.length || parts.some((part) => !Number.isInteger(part) || part < 0)) return null;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

/**
 * Professional analysis of one Laboratorio video. The AI draft is only a starting point: the
 * administrator reviews every line before publishing, and students see nothing until then.
 */
export function LabAnalysisEditor({
  video,
  save,
  busy,
  serverError,
}: {
  video: LabVideo;
  save: (action: LabAction, message: string) => Promise<boolean>;
  busy: boolean;
  serverError: string;
}) {
  const stored = readAnalysis(video.analysis);
  const [analysis, setAnalysis] = useState<LabAnalysis>(stored ?? emptyAnalysis);
  const [imitate, setImitate] = useState((stored?.imitate ?? []).join("\n"));
  const [avoid, setAvoid] = useState((stored?.avoid ?? []).join("\n"));
  const [moments, setMoments] = useState(
    (stored?.moments ?? []).map((moment) => ({ ...moment, time: asClock(moment.seconds) })),
  );
  const [transcript, setTranscript] = useState("");
  const [notes, setNotes] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);

  function edit(values: Partial<LabAnalysis>) {
    setAnalysis((current) => ({ ...current, ...values }));
    setMessage("");
  }

  function load(next: LabAnalysis) {
    setAnalysis(next);
    setImitate(next.imitate.join("\n"));
    setAvoid(next.avoid.join("\n"));
    setMoments(next.moments.map((moment) => ({ ...moment, time: asClock(moment.seconds) })));
  }

  function current(): LabAnalysis | string {
    const timed = moments.map((moment) => ({ ...moment, seconds: parseClock(moment.time) }));
    if (timed.some(({ seconds }) => seconds === null))
      return "Revisa los tiempos de los momentos clave: usa el formato mm:ss.";
    const parsed = labAnalysisSchema.safeParse({
      ...analysis,
      imitate: lines(imitate),
      avoid: lines(avoid),
      moments: timed
        .filter(({ note }) => note.trim())
        .map(({ seconds, kind, note }) => ({ seconds, kind, note: note.trim() }))
        .sort((a, b) => a.seconds! - b.seconds!),
    });
    return parsed.success
      ? parsed.data
      : "Revisa el análisis: hay un campo demasiado largo o un criterio sin calificación.";
  }

  async function generate() {
    if (
      (analysis.verdict || analysis.summary) &&
      !window.confirm("El borrador nuevo reemplazará lo que tienes en pantalla. ¿Continuar?")
    )
      return;
    setDrafting(true);
    setMessage("Analizando el video. Puede tardar hasta dos minutos…");
    try {
      const result = await labRequest<{ analysis: LabAnalysis }>(
        "",
        { action: "analysis-draft", video_id: video.id, transcript, notes },
        125000,
      );
      load(result.analysis);
      setMessage(
        result.analysis.basis === "video"
          ? "Borrador listo a partir del video. Revísalo con el video abierto: confirma cada momento y cada calificación antes de publicar."
          : "La IA no pudo ver el video y usó la transcripción. Revisa el borrador y completa lo que observes del lenguaje corporal.",
      );
    } catch (reason) {
      setMessage((reason as Error).message);
    } finally {
      setDrafting(false);
    }
  }

  async function submit(publish: boolean) {
    const value = current();
    if (typeof value === "string") {
      setMessage(value);
      return;
    }
    if (publish && !value.verdict) {
      setMessage("Escribe al menos el veredicto antes de publicar el análisis.");
      return;
    }
    const saved = await save(
      { action: "analysis", video_id: video.id, analysis: value, publish },
      publish ? "Análisis publicado." : "Análisis guardado como borrador.",
    );
    setMessage(saved ? (publish ? "Análisis publicado." : "Análisis guardado como borrador.") : "");
  }

  const ready = current();
  return (
    <section
      aria-labelledby="lab-analysis-editor"
      className="space-y-4 rounded-xl border border-border bg-background/55 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="lab-analysis-editor" className="font-display text-xl">
            Análisis profesional
          </h3>
          <p className="text-sm text-muted-foreground">
            {video.analysis_published
              ? "Publicado: el alumnado lo ve debajo del video."
              : stored
                ? "Borrador: el alumnado todavía no lo ve."
                : "Este video aún no tiene análisis."}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setPreview(!preview)}>
          {preview ? "Volver a editar" : "Ver como estudiante"}
        </Button>
      </div>

      {preview ? (
        typeof ready === "string" || !ready.verdict ? (
          <p className="text-sm text-amber-200">
            {typeof ready === "string" ? ready : "Escribe el veredicto para ver la vista previa."}
          </p>
        ) : (
          <LabAnalysisView analysis={ready} onSeek={() => undefined} />
        )
      ) : (
        <>
          <details className="rounded-md border border-border px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium">
              Generar un borrador con IA
            </summary>
            <div className="space-y-3 pt-3">
              <p className="text-sm text-muted-foreground">
                La IA intenta ver el video de YouTube. Si no puede (video privado o muy largo), usa
                la transcripción: en YouTube abre «Mostrar transcripción», cópiala y pégala aquí.
                Para videos largos, define inicio y fin en la configuración avanzada del video.
              </p>
              <Label htmlFor="lab-analysis-transcript">Transcripción (opcional)</Label>
              <Textarea
                id="lab-analysis-transcript"
                rows={4}
                maxLength={60000}
                value={transcript}
                onChange={(event) => setTranscript(event.currentTarget.value)}
              />
              <Label htmlFor="lab-analysis-notes">Enfoque del análisis (opcional)</Label>
              <Input
                id="lab-analysis-notes"
                maxLength={2000}
                placeholder="Por ejemplo: centrarse en la apertura y en el manejo de las pausas"
                value={notes}
                onChange={(event) => setNotes(event.currentTarget.value)}
              />
              <Button type="button" disabled={drafting || busy} onClick={() => void generate()}>
                <Sparkles aria-hidden="true" /> {drafting ? "Analizando…" : "Generar borrador"}
              </Button>
            </div>
          </details>

          <div className="space-y-2">
            <Label htmlFor="lab-analysis-verdict">Veredicto (1 o 2 frases)</Label>
            <Textarea
              id="lab-analysis-verdict"
              rows={2}
              maxLength={400}
              value={analysis.verdict}
              onChange={(event) => edit({ verdict: event.currentTarget.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lab-analysis-summary">Contexto, propósito y estructura</Label>
            <Textarea
              id="lab-analysis-summary"
              rows={4}
              maxLength={1500}
              value={analysis.summary}
              onChange={(event) => edit({ summary: event.currentTarget.value })}
            />
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">Evaluación por criterio (1 a 5)</legend>
            {analysisCriteria.map((criterion) => {
              const entry = analysis.scores.find((item) => item.criterion === criterion);
              const change = (score: number | null, comment = entry?.comment ?? "") =>
                edit({
                  scores: analysisCriteria.flatMap((name) => {
                    if (name !== criterion)
                      return analysis.scores.filter((item) => item.criterion === name);
                    return score ? [{ criterion, score, comment }] : [];
                  }),
                });
              return (
                <div key={criterion} className="grid gap-2 sm:grid-cols-[14rem_6rem_1fr]">
                  <span className="pt-2 text-sm">{criterion}</span>
                  <select
                    aria-label={`Calificación de ${criterion}`}
                    className={selectClass}
                    value={entry?.score ?? ""}
                    onChange={(event) =>
                      change(event.currentTarget.value ? Number(event.currentTarget.value) : null)
                    }
                  >
                    <option value="">No aplica</option>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                  <Input
                    aria-label={`Comentario de ${criterion}`}
                    disabled={!entry}
                    maxLength={600}
                    value={entry?.comment ?? ""}
                    onChange={(event) => change(entry?.score ?? null, event.currentTarget.value)}
                  />
                </div>
              );
            })}
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">Momentos clave</legend>
            {moments.map((moment, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[6rem_9rem_1fr_auto]">
                <Input
                  aria-label="Tiempo (mm:ss)"
                  value={moment.time}
                  onChange={(event) => {
                    const time = event.currentTarget.value;
                    setMoments((list) =>
                      list.map((item, position) => (position === index ? { ...item, time } : item)),
                    );
                  }}
                />
                <select
                  aria-label="Tipo de momento"
                  className={selectClass}
                  value={moment.kind}
                  onChange={(event) => {
                    const kind = event.currentTarget.value as "fortaleza" | "mejora";
                    setMoments((list) =>
                      list.map((item, position) => (position === index ? { ...item, kind } : item)),
                    );
                  }}
                >
                  <option value="fortaleza">Fortaleza</option>
                  <option value="mejora">Para mejorar</option>
                </select>
                <Input
                  aria-label="Qué pasa y qué aprender"
                  maxLength={500}
                  value={moment.note}
                  onChange={(event) => {
                    const note = event.currentTarget.value;
                    setMoments((list) =>
                      list.map((item, position) => (position === index ? { ...item, note } : item)),
                    );
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  aria-label="Quitar momento"
                  onClick={() =>
                    setMoments((list) => list.filter((_, position) => position !== index))
                  }
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            ))}
            {moments.length < 10 && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setMoments((list) => [
                    ...list,
                    { seconds: 0, time: "0:00", kind: "fortaleza", note: "" },
                  ])
                }
              >
                <Plus aria-hidden="true" /> Agregar momento
              </Button>
            )}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lab-analysis-imitate">Lo que puedes imitar (uno por línea)</Label>
              <Textarea
                id="lab-analysis-imitate"
                rows={4}
                value={imitate}
                onChange={(event) => setImitate(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lab-analysis-avoid">Lo que conviene evitar (uno por línea)</Label>
              <Textarea
                id="lab-analysis-avoid"
                rows={4}
                value={avoid}
                onChange={(event) => setAvoid(event.currentTarget.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lab-analysis-exercise">Ejercicio para practicar</Label>
            <Textarea
              id="lab-analysis-exercise"
              rows={3}
              maxLength={800}
              value={analysis.exercise}
              onChange={(event) => edit({ exercise: event.currentTarget.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lab-analysis-basis">El análisis se basa en</Label>
            <select
              id="lab-analysis-basis"
              className={selectClass}
              value={analysis.basis}
              onChange={(event) =>
                edit({ basis: event.currentTarget.value as LabAnalysis["basis"] })
              }
            >
              <option value="video">El video completo (con imagen)</option>
              <option value="transcript">La transcripción (sin lenguaje corporal)</option>
              <option value="manual">La observación de la Academia</option>
            </select>
          </div>
        </>
      )}

      {(message || serverError) && (
        <p role="status" className="text-sm text-amber-200">
          {message || serverError}
        </p>
      )}
      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={busy || drafting}
          onClick={() => void submit(false)}
        >
          {video.analysis_published ? "Despublicar y guardar" : "Guardar borrador"}
        </Button>
        <Button type="button" disabled={busy || drafting} onClick={() => void submit(true)}>
          {video.analysis_published ? "Guardar publicado" : "Publicar análisis"}
        </Button>
      </div>
    </section>
  );
}
