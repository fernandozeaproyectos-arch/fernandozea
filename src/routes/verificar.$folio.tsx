import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { BadgeCheck, Printer, ShieldAlert } from "lucide-react";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  calendarDate,
  documentTitle,
  modalityLabel,
  verifyCertificate,
  type OwnCertificate,
} from "@/lib/certificate-client";
import { siteUrl } from "@/lib/public-seo";
import { qrMatrix, qrPath } from "@/lib/qr";

// Transparent PNG of the director's signature; until it is uploaded the line stays blank to sign by hand.
const signatureSrc = "/academia/firma-director.png";

export const Route = createFileRoute("/verificar/$folio")({
  loader: async ({ params }) => {
    try {
      return { certificate: await verifyCertificate(params.folio), failed: false };
    } catch {
      return { certificate: null, failed: true };
    }
  },
  head: ({ params }) => ({
    meta: [
      {
        title: `Verificación de certificado ${params.folio.toUpperCase()} | Academia de Oratoria Fernando Zea`,
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Verification,
});

function issuedOn(value: string) {
  return new Date(value).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Mexico_City",
  });
}

function Verification() {
  const { folio } = Route.useParams();
  const { certificate, failed } = Route.useLoaderData();
  const valid = certificate && !certificate.revoked;

  return (
    <main className="min-h-dvh bg-background px-4 py-8 text-foreground print:bg-white print:p-0 sm:px-8">
      <style>{`@media print { @page { size: A4 landscape; margin: 0; } html, body { background: #fff !important; } }`}</style>
      <div className="mx-auto max-w-5xl space-y-6 print:max-w-none print:space-y-0">
        <header className="flex flex-wrap items-center justify-between gap-4 print:hidden">
          <Link to="/academia" className="flex items-center gap-3">
            <img
              src={fzLogo.url}
              alt="Fernando Zea"
              width={962}
              height={900}
              className="h-12 w-auto"
            />
            <span className="font-display text-lg">Academia de Oratoria Fernando Zea</span>
          </Link>
          <Button asChild variant="outline">
            <Link to="/verificar">Verificar otro folio</Link>
          </Button>
        </header>

        {failed ? (
          <Notice title="No se pudo verificar en este momento">
            El servicio de verificación no respondió. Intenta de nuevo en unos minutos.
          </Notice>
        ) : !certificate ? (
          <Notice title="No encontramos ese folio">
            No existe un certificado con el folio <strong>{folio.toUpperCase()}</strong>. Revisa que
            esté escrito igual que en el documento, por ejemplo FZ-2026-7KQ2MX.
          </Notice>
        ) : certificate.revoked ? (
          <Notice title="Certificado revocado">
            El folio <strong>{certificate.folio}</strong> existió, pero la Academia lo revocó y ya
            no es válido.
          </Notice>
        ) : (
          <>
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm print:hidden"
            >
              <BadgeCheck aria-hidden="true" className="size-5 shrink-0 text-emerald-300" />
              {documentTitle[certificate.document_type]} válido, emitido por la Academia de Oratoria
              Fernando Zea.
            </p>
            <CertificateSheet certificate={certificate} />
            <div className="flex flex-wrap gap-3 print:hidden">
              <Button onClick={() => window.print()}>
                <Printer aria-hidden="true" /> Descargar en PDF o imprimir
              </Button>
              <p className="self-center text-sm text-muted-foreground">
                En la ventana de impresión elige “Guardar como PDF”.
              </p>
            </div>
          </>
        )}
        {!valid && (
          <p className="text-sm text-muted-foreground print:hidden">
            ¿Dudas sobre un certificado? Escríbenos desde{" "}
            <Link to="/contacto" className="underline">
              contacto
            </Link>
            .
          </p>
        )}
      </div>
    </main>
  );
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-6 sm:p-8">
      <h1 className="flex items-center gap-2 font-display text-2xl">
        <ShieldAlert aria-hidden="true" className="size-6 text-gold" /> {title}
      </h1>
      <p className="text-muted-foreground">{children}</p>
    </section>
  );
}

export function CertificateSheet({ certificate }: { certificate: OwnCertificate }) {
  const gold = "#a8874f";
  const verifyUrl = `${siteUrl}/verificar/${certificate.folio}`;
  const qr = qrPath(qrMatrix(verifyUrl), 2);
  const qrSize = qrMatrix(verifyUrl).length + 4;
  const signature = useOptionalImage(signatureSrc);
  const diploma = certificate.document_type === "diploma";
  const period =
    certificate.starts_on === certificate.ends_on
      ? `el ${calendarDate(certificate.starts_on)}`
      : `del ${calendarDate(certificate.starts_on)} al ${calendarDate(certificate.ends_on)}`;
  return (
    <article
      aria-label={`${documentTitle[certificate.document_type]} de ${certificate.full_name}`}
      className="mx-auto aspect-[297/210] w-full overflow-hidden rounded-lg bg-[#fbf8f2] text-[#14213d] shadow-2xl [print-color-adjust:exact] print:h-[210mm] print:w-[297mm] print:rounded-none print:shadow-none"
      style={{ containerType: "inline-size" }}
    >
      <div
        className="m-[2.2cqw] flex h-[calc(100%-4.4cqw)] flex-col items-center justify-between border-[0.35cqw] px-[5cqw] py-[2.6cqw] text-center"
        style={{ borderColor: gold, outline: `0.12cqw solid ${gold}`, outlineOffset: "-1.1cqw" }}
      >
        <div className="flex flex-col items-center gap-[0.6cqw]">
          {/* The site logo is white; the certificate is printed on a light sheet. */}
          <img
            src={fzLogo.url}
            alt=""
            width={962}
            height={900}
            className="h-[5.2cqw] w-auto opacity-90 [filter:brightness(0)]"
          />
          <p
            className="font-display text-[1.4cqw] uppercase tracking-[0.35em]"
            style={{ color: gold }}
          >
            Academia de Oratoria Fernando Zea
          </p>
        </div>
        <div className="space-y-[0.8cqw]">
          <h1 className="font-display text-[3.6cqw] font-bold uppercase leading-none tracking-[0.1em]">
            {documentTitle[certificate.document_type]}
          </h1>
          <p className="text-[1.5cqw]">Se otorga a</p>
          <p
            className="border-b pb-[0.4cqw] font-display text-[3.6cqw] font-semibold leading-tight"
            style={{ borderColor: gold }}
          >
            {certificate.full_name}
          </p>
          <p className="text-[1.5cqw]">
            {diploma
              ? "por haber acreditado satisfactoriamente el curso"
              : "por su participación en el curso"}
          </p>
          <p className="font-display text-[2.5cqw] font-semibold leading-tight">
            {certificate.course_title}
          </p>
          <p className="text-[1.35cqw]">
            {modalityLabel[certificate.modality]} · {certificate.hours} horas · {period}
          </p>
        </div>
        <div className="w-full space-y-[0.5cqw]">
          <p
            className="text-[1.15cqw] font-semibold uppercase tracking-[0.2em]"
            style={{ color: gold }}
          >
            Competencias trabajadas
          </p>
          <ul className="flex flex-wrap justify-center gap-x-[1.6cqw] gap-y-[0.3cqw] text-[1.25cqw]">
            {certificate.competencies.map((competency) => (
              <li key={competency} className="flex items-center gap-[0.6cqw]">
                <span aria-hidden="true" style={{ color: gold }}>
                  ◆
                </span>
                {competency}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid w-full grid-cols-[1fr_1.3fr_1fr] items-end gap-[2cqw] text-[1.1cqw]">
          <div className="flex items-end gap-[1cqw] text-left">
            <svg
              viewBox={`0 0 ${qrSize} ${qrSize}`}
              role="img"
              aria-label={`Código QR para verificar el folio ${certificate.folio}`}
              className="size-[8.5cqw] shrink-0 bg-white"
              shapeRendering="crispEdges"
            >
              <path d={qr} fill="#14213d" />
            </svg>
            <p className="leading-snug">
              Folio
              <br />
              <strong className="font-mono text-[1.2cqw]">{certificate.folio}</strong>
              <br />
              Verifica en fernandozea.com/verificar
            </p>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex h-[5.5cqw] items-end justify-center">
              {signature && (
                <img src={signatureSrc} alt="Firma" className="max-h-full w-auto object-contain" />
              )}
            </div>
            <div className="w-full border-t pt-[0.4cqw]" style={{ borderColor: "#14213d" }}>
              <p className="font-semibold">Director de la Academia de Oratoria Fernando Zea</p>
              <p>Instructor del Método Fernando Zea</p>
            </div>
          </div>
          <p className="text-right leading-snug">
            Emitido el
            <br />
            {issuedOn(certificate.issued_at)}
            <br />
            <span className="font-display italic" style={{ color: gold }}>
              Pensar. Cuestionar. Comunicar.
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}

/** Shows the signature only once the file exists, so a missing upload never prints a broken image. */
function useOptionalImage(src: string) {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const image = new Image();
    image.onload = () => setAvailable(true);
    image.src = src;
  }, [src]);
  return available;
}
