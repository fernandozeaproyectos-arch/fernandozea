import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BadgeCheck, Printer, ShieldAlert } from "lucide-react";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { modalityLabel, verifyCertificate } from "@/lib/certificate-client";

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
        title: `Verificación de certificado ${params.folio.toUpperCase()} | Academia Fernando Zea`,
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
            <span className="font-display text-lg">Academia Fernando Zea</span>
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
              Certificado válido emitido por la Academia Fernando Zea.
            </p>
            <CertificateSheet
              name={certificate.full_name}
              course={certificate.course_title}
              modality={modalityLabel[certificate.modality]}
              date={issuedOn(certificate.issued_at)}
              folio={certificate.folio}
            />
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

export function CertificateSheet({
  name,
  course,
  modality,
  date,
  folio,
}: {
  name: string;
  course: string;
  modality: string;
  date: string;
  folio: string;
}) {
  const gold = "#a8874f";
  return (
    <article
      aria-label={`Certificado de ${name}`}
      className="mx-auto aspect-[297/210] w-full overflow-hidden rounded-lg bg-[#fbf8f2] text-[#14213d] shadow-2xl [print-color-adjust:exact] print:h-[210mm] print:w-[297mm] print:rounded-none print:shadow-none"
      style={{ containerType: "inline-size" }}
    >
      <div
        className="m-[2.2cqw] flex h-[calc(100%-4.4cqw)] flex-col items-center justify-between border-[0.35cqw] px-[6cqw] py-[3.5cqw] text-center"
        style={{ borderColor: gold, outline: `0.12cqw solid ${gold}`, outlineOffset: "-1.1cqw" }}
      >
        <div className="flex flex-col items-center gap-[0.8cqw]">
          {/* The site logo is white; the certificate is printed on a light sheet. */}
          <img
            src={fzLogo.url}
            alt=""
            width={962}
            height={900}
            className="h-[7cqw] w-auto opacity-90 [filter:brightness(0)]"
          />
          <p
            className="font-display text-[1.6cqw] uppercase tracking-[0.35em]"
            style={{ color: gold }}
          >
            Academia Fernando Zea
          </p>
        </div>
        <div className="space-y-[1.2cqw]">
          <h1 className="font-display text-[4.6cqw] font-bold uppercase tracking-[0.12em]">
            Certificado
          </h1>
          <p className="text-[1.7cqw]">Se otorga a</p>
          <p
            className="border-b pb-[0.6cqw] font-display text-[4.2cqw] font-semibold leading-tight"
            style={{ borderColor: gold }}
          >
            {name}
          </p>
          <p className="text-[1.7cqw]">por haber concluido satisfactoriamente el curso</p>
          <p className="font-display text-[2.8cqw] font-semibold">{course}</p>
          <p className="text-[1.6cqw]">{modality} · Método Fernando Zea</p>
        </div>
        <div className="grid w-full grid-cols-3 items-end gap-[2cqw] text-[1.25cqw]">
          <p className="text-left">
            Emitido el
            <br />
            {date}
          </p>
          <p className="font-display text-[1.5cqw] italic" style={{ color: gold }}>
            Pensar. Cuestionar. Comunicar.
          </p>
          <p className="text-right">
            Folio <strong className="font-mono">{folio}</strong>
            <br />
            Verifica en fernandozea.com/verificar
          </p>
        </div>
      </div>
    </article>
  );
}
