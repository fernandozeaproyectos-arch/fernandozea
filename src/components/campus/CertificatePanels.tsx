import { Link } from "@tanstack/react-router";
import { Award } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { coachModalities, type CoachModality } from "@/lib/campus-coach";
import { previewCourseOptions } from "@/lib/campus-preview-courses";
import { courseAssignmentRequest } from "@/lib/campus-practice-client";
import {
  certificateRequest,
  defaultCompetencies,
  documentTitle,
  modalityLabel,
  type DocumentType,
  type CertificateAction,
  type OwnCertificate,
  type StudentExtras,
} from "@/lib/certificate-client";
import { meetsDiploma } from "@/lib/final-exam";

function localDate(value: Date) {
  return value.toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" });
}

/** YYYY-MM-DD plus whole months, in Mexico City dates. */
function addMonths(day: string, months: number) {
  const [year, month, date] = day.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + months, date));
  return next.toISOString().slice(0, 10);
}

/** Practice and access dates of an enrollment, editable by the administration. */
function AccessDatesEditor({
  student,
  extras,
  busy,
  run,
}: {
  student: string;
  extras: StudentExtras;
  busy: boolean;
  run: (action: CertificateAction, message: string) => Promise<void>;
}) {
  const savedPractice = extras.practice_until ? localDate(new Date(extras.practice_until)) : "";
  const savedEnds = extras.ends_at ? localDate(new Date(extras.ends_at)) : "";
  const [practice, setPractice] = useState(savedPractice);
  const [ends, setEnds] = useState(savedEnds);
  useEffect(() => {
    setPractice(savedPractice);
    setEnds(savedEnds);
  }, [savedPractice, savedEnds]);
  const start = extras.starts_at ? localDate(new Date(extras.starts_at)) : localDate(new Date());
  const valid =
    (!practice && !ends) || (!!practice && !!ends && start < practice && practice <= ends);
  const changed = practice !== savedPractice || ends !== savedEnds;
  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <div>
        <h4 className="font-medium">Plazos de acceso</h4>
        <p className="text-sm text-muted-foreground">
          {savedEnds
            ? `Inicio ${issued(extras.starts_at ?? "")} · Práctica con Coach y Simulador hasta ${issued(extras.practice_until ?? "")} · Acceso al campus hasta ${issued(extras.ends_at ?? "")}.`
            : "Sin vencimiento: el acceso no se cierra solo."}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label htmlFor={`practice-${student}`}>Práctica hasta</Label>
          <Input
            id={`practice-${student}`}
            type="date"
            value={practice}
            onChange={(event) => setPractice(event.currentTarget.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`ends-${student}`}>Acceso hasta</Label>
          <Input
            id={`ends-${student}`}
            type="date"
            value={ends}
            onChange={(event) => setEnds(event.currentTarget.value)}
          />
        </div>
        <Button
          type="button"
          size="sm"
          disabled={busy || !valid || !changed}
          onClick={() =>
            void run(
              { action: "dates", student, practiceUntil: practice || null, endsAt: ends || null },
              "Plazos actualizados.",
            )
          }
        >
          Guardar plazos
        </Button>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => {
            setPractice(addMonths(start, 3));
            setEnds(addMonths(start, 6));
          }}
        >
          Curso: 3 + 3 meses desde el inicio
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => {
            const base = [ends, localDate(new Date())].sort().at(-1)!;
            setPractice(addMonths(base, 1));
            setEnds(addMonths(base, 1));
          }}
        >
          Club: un mes más
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => {
            setPractice("");
            setEnds("");
          }}
        >
          Sin vencimiento
        </Button>
      </div>
      {!valid && (
        <p className="text-sm text-destructive">
          La práctica debe terminar después del inicio y no después del acceso. Deja ambas fechas
          vacías para no poner vencimiento.
        </p>
      )}
    </div>
  );
}

function issued(value: string) {
  return new Date(value).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** The student's own certificates, shown in "Mi ficha". */
export function StudentCertificates() {
  const [certificates, setCertificates] = useState<OwnCertificate[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void certificateRequest<OwnCertificate[]>()
      .then((rows) => active && setCertificates(rows))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);
  if (failed) return null;
  return (
    <section
      aria-labelledby="student-certificates"
      className="mx-auto max-w-6xl space-y-3 px-4 py-5 sm:px-8"
    >
      <h2 id="student-certificates" className="flex items-center gap-2 font-display text-xl">
        <Award aria-hidden="true" className="size-5 text-gold" /> Mis diplomas y constancias
      </h2>
      {!certificates && <p role="status">Cargando…</p>}
      {certificates?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Cuando la Academia emita tu diploma o constancia con folio, aparecerá aquí.
        </p>
      )}
      {certificates?.map((certificate) => (
        <article
          key={certificate.folio}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
        >
          <div>
            <p className="font-medium">
              {documentTitle[certificate.document_type]} · {certificate.course_title}
            </p>
            <p className="text-sm text-muted-foreground">
              {modalityLabel[certificate.modality]} · {issued(certificate.issued_at)} · Folio{" "}
              {certificate.folio}
            </p>
          </div>
          <Button asChild>
            <Link to="/verificar/$folio" params={{ folio: certificate.folio }}>
              Ver y descargar
            </Link>
          </Button>
        </article>
      ))}
    </section>
  );
}

/** Admin: modality (sets the Coach allowance) and certificate issuance for one student. */
export function StudentRecord({ student, name }: { student: string; name: string }) {
  const [extras, setExtras] = useState<StudentExtras>();
  const today = localDate(new Date());
  const [course, setCourse] = useState("");
  const [kind, setKind] = useState<DocumentType>("diploma");
  const [hours, setHours] = useState("");
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState(today);
  const [competencies, setCompetencies] = useState(defaultCompetencies.join("\n"));
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  // The diploma names the course the student is enrolled in; it can still be edited.
  useEffect(() => {
    let active = true;
    void courseAssignmentRequest(student)
      .then(({ course: slug }) => {
        const label = previewCourseOptions.find((option) => option.slug === slug)?.label;
        if (active && label) setCourse((current) => current || label);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [student]);

  useEffect(() => {
    let active = true;
    void certificateRequest<StudentExtras>({ student })
      .then((data) => {
        if (!active) return;
        setExtras(data);
        setCourse((current) => current || data.program_title || "");
        setStartsOn((current) => current || data.enrolled_on || "");
      })
      .catch(
        (reason: unknown) => active && setError(reason instanceof Error ? reason.message : "Error"),
      );
    return () => {
      active = false;
    };
  }, [student, revision]);

  async function run(action: CertificateAction, message: string) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const result = await certificateRequest<{ folio?: string }>({ action });
      setNotice(result.folio ? `${message} Folio ${result.folio}.` : message);
      setConfirmed(false);
      setRevision((value) => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }

  const skills = competencies
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const hoursValue = Number(hours);
  // The diploma is released by the approved final exam at the diploma's level.
  const finalExam = extras?.final_exam;
  const finalLevel =
    finalExam?.approved_at && finalExam.scores ? meetsDiploma(finalExam.scores) : null;
  const diplomaReleased = !!finalLevel?.meets;
  const ready =
    confirmed &&
    (kind !== "diploma" || diplomaReleased) &&
    !!course.trim() &&
    Number.isInteger(hoursValue) &&
    hoursValue >= 1 &&
    hoursValue <= 500 &&
    !!startsOn &&
    !!endsOn &&
    startsOn <= endsOn &&
    endsOn <= today &&
    skills.length >= 1 &&
    skills.length <= 8 &&
    skills.every((skill) => skill.length <= 80);
  return (
    <div className="w-full space-y-5 border-t border-border pt-4">
      {!extras && !error && <p role="status">Cargando…</p>}
      {extras && (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label htmlFor={`modality-${student}`}>Modalidad</Label>
              <select
                id={`modality-${student}`}
                value={extras.modality ?? "autodidacta"}
                disabled={busy || !extras.modality}
                onChange={(event) =>
                  void run(
                    {
                      action: "modality",
                      student,
                      modality: event.currentTarget.value as CoachModality,
                    },
                    "Modalidad actualizada.",
                  )
                }
                className="block rounded-md border border-input bg-background p-2 text-sm"
              >
                {Object.entries(coachModalities).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <p className="pb-2 text-sm text-muted-foreground">
              Coach Interactivo: {extras.coach_used} de {extras.modality === "mentoria" ? 20 : 12}{" "}
              análisis usados este mes.
            </p>
          </div>

          {"practice_until" in extras && (
            <AccessDatesEditor student={student} extras={extras} busy={busy} run={run} />
          )}

          <div className="space-y-3">
            <h4 className="font-medium">Certificado</h4>
            {extras.certificates.map((certificate) => (
              <div
                key={certificate.folio}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"
              >
                <p>
                  <strong>{certificate.folio}</strong> · {documentTitle[certificate.document_type]}{" "}
                  · {certificate.course_title} · {modalityLabel[certificate.modality]} ·{" "}
                  {issued(certificate.issued_at)}
                  {certificate.revoked_at && " · Revocado"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link
                      to="/verificar/$folio"
                      params={{ folio: certificate.folio }}
                      target="_blank"
                    >
                      Abrir
                    </Link>
                  </Button>
                  {!certificate.revoked_at && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            `¿Revocar el certificado ${certificate.folio}? La verificación pública lo mostrará como revocado.`,
                          )
                        )
                          void run(
                            { action: "revoke", folio: certificate.folio },
                            "Certificado revocado.",
                          );
                      }}
                    >
                      Revocar
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {extras.modality && (
              <form
                className="space-y-4 rounded-lg border border-border p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (ready)
                    void run(
                      {
                        action: "issue",
                        student,
                        course: course.trim(),
                        kind,
                        hours: Number(hours),
                        startsOn,
                        endsOn,
                        competencies: skills,
                      },
                      `${documentTitle[kind]} emitido.`,
                    );
                }}
              >
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">Documento</legend>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {(Object.keys(documentTitle) as DocumentType[]).map((value) => (
                      <label key={value} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`kind-${student}`}
                          checked={kind === value}
                          onChange={() => setKind(value)}
                        />
                        {documentTitle[value]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor={`course-${student}`}>Curso</Label>
                    <Input
                      id={`course-${student}`}
                      value={course}
                      maxLength={200}
                      onChange={(event) => setCourse(event.currentTarget.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`hours-${student}`}>Horas totales</Label>
                    <Input
                      id={`hours-${student}`}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={500}
                      placeholder="Ejemplo: 24"
                      value={hours}
                      onChange={(event) => setHours(event.currentTarget.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor={`start-${student}`}>Inicio</Label>
                      <Input
                        id={`start-${student}`}
                        type="date"
                        value={startsOn}
                        max={endsOn || today}
                        onChange={(event) => setStartsOn(event.currentTarget.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`end-${student}`}>Término</Label>
                      <Input
                        id={`end-${student}`}
                        type="date"
                        value={endsOn}
                        min={startsOn}
                        max={today}
                        onChange={(event) => setEndsOn(event.currentTarget.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor={`skills-${student}`}>
                      Competencias trabajadas (una por renglón, máximo 8)
                    </Label>
                    <Textarea
                      id={`skills-${student}`}
                      rows={6}
                      value={competencies}
                      onChange={(event) => setCompetencies(event.currentTarget.value)}
                    />
                  </div>
                </div>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(event) => setConfirmed(event.currentTarget.checked)}
                    className="mt-1"
                  />
                  <span>
                    {kind === "diploma"
                      ? `Confirmo que ${name} cumplió los requisitos: ficha y autoevaluación inicial, las 12 prácticas orales entregadas, la asistencia de su modalidad y el examen final aprobado.`
                      : `Confirmo que ${name} participó en el curso en las fechas indicadas.`}{" "}
                    Se emitirá con su nombre actual de la ficha y la modalidad{" "}
                    {coachModalities[extras.modality].toLowerCase()}.
                  </span>
                </label>
                {skills.length > 8 && (
                  <p role="alert" className="text-sm">
                    Deja como máximo 8 competencias.
                  </p>
                )}
                <p
                  role="status"
                  className={`rounded-md border p-2 text-sm ${diplomaReleased ? "border-emerald-300 text-emerald-700" : "border-amber-300 text-amber-700"}`}
                >
                  Examen final:{" "}
                  {!finalExam
                    ? "sin entregar."
                    : !finalExam.approved_at
                      ? finalExam.has_draft
                        ? "entregado; el dictamen está por aprobar en Grabaciones y evaluación."
                        : "entregado; falta evaluarlo en Grabaciones y evaluación."
                      : finalLevel?.meets
                        ? `aprobado con promedio ${finalLevel.average.toFixed(1)}. El diploma está liberado.`
                        : `aprobado con promedio ${finalLevel?.average.toFixed(1) ?? "—"}; no alcanza el nivel del diploma (3.5 sin criterios debajo de 3). Puede emitirse la constancia.`}
                </p>
                <Button type="submit" disabled={busy || !ready}>
                  Emitir {documentTitle[kind].toLowerCase()}
                </Button>
              </form>
            )}
            {!extras.modality && (
              <p className="text-sm text-muted-foreground">
                Aprueba la inscripción para elegir modalidad y emitir certificado.
              </p>
            )}
          </div>
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
