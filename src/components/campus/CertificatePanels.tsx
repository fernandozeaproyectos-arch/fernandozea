import { Link } from "@tanstack/react-router";
import { Award } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { coachModalities, type CoachModality } from "@/lib/campus-coach";
import {
  certificateRequest,
  modalityLabel,
  type CertificateAction,
  type OwnCertificate,
  type StudentExtras,
} from "@/lib/certificate-client";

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
        <Award aria-hidden="true" className="size-5 text-gold" /> Mis certificados
      </h2>
      {!certificates && <p role="status">Cargando…</p>}
      {certificates?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Cuando cumplas los requisitos del curso, tu certificado con folio aparecerá aquí.
        </p>
      )}
      {certificates?.map((certificate) => (
        <article
          key={certificate.folio}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
        >
          <div>
            <p className="font-medium">{certificate.course_title}</p>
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
  const [course, setCourse] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    void certificateRequest<StudentExtras>({ student })
      .then((data) => {
        if (!active) return;
        setExtras(data);
        setCourse((current) => current || data.program_title || "");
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

  const active = extras?.certificates.filter(({ revoked_at }) => !revoked_at) ?? [];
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
              Coach Interactivo: {extras.coach_used} de {extras.modality === "mentoria" ? 20 : 8}{" "}
              análisis usados este mes.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium">Certificado</h4>
            {extras.certificates.map((certificate) => (
              <div
                key={certificate.folio}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"
              >
                <p>
                  <strong>{certificate.folio}</strong> · {certificate.course_title} ·{" "}
                  {modalityLabel[certificate.modality]} · {issued(certificate.issued_at)}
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
                className="space-y-3 rounded-lg border border-border p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (confirmed && course.trim())
                    void run(
                      { action: "issue", student, course: course.trim() },
                      "Certificado emitido.",
                    );
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor={`course-${student}`}>Curso que aparecerá en el certificado</Label>
                  <Input
                    id={`course-${student}`}
                    value={course}
                    maxLength={200}
                    onChange={(event) => setCourse(event.currentTarget.value)}
                  />
                </div>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(event) => setConfirmed(event.currentTarget.checked)}
                    className="mt-1"
                  />
                  <span>
                    Confirmo que {name} cumplió los requisitos: 12 clases, quizzes con promedio de
                    80 % o más, retos y proyecto final entregados y la asistencia de su modalidad.
                    Se emitirá con su nombre actual de la ficha y la modalidad{" "}
                    {coachModalities[extras.modality].toLowerCase()}.
                  </span>
                </label>
                <Button type="submit" disabled={busy || !confirmed || !course.trim()}>
                  {active.length ? "Emitir otro certificado" : "Emitir certificado"}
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
