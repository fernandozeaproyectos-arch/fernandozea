import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { folioPattern } from "@/lib/certificate-client";
import { publicSeo } from "@/lib/public-seo";

export const Route = createFileRoute("/verificar/")({
  head: () =>
    publicSeo(
      "/verificar",
      "Verificar certificado | Academia de Oratoria Fernando Zea",
      "Comprueba si un certificado de la Academia de Oratoria Fernando Zea es válido con su folio.",
    ),
  component: VerifyForm,
});

function VerifyForm() {
  const navigate = useNavigate();
  const [folio, setFolio] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = folio.trim().toUpperCase();
    if (!folioPattern.test(value)) {
      setError("Escribe el folio completo, por ejemplo FZ-2026-7KQ2MX.");
      return;
    }
    void navigate({ to: "/verificar/$folio", params: { folio: value } });
  }

  return (
    <main className="mx-auto max-w-lg space-y-6 px-6 py-12 sm:py-20">
      <Link to="/academia" className="flex items-center gap-3">
        <img src={fzLogo.url} alt="Fernando Zea" width={962} height={900} className="h-12 w-auto" />
        <span className="font-display text-lg">Academia de Oratoria Fernando Zea</span>
      </Link>
      <h1 className="font-display text-3xl sm:text-4xl">Verificar un certificado</h1>
      <p className="text-muted-foreground">
        Cada certificado de la Academia tiene un folio único. Escríbelo para confirmar a quién se
        otorgó, el curso, la modalidad y la fecha de emisión.
      </p>
      <form className="space-y-4" onSubmit={submit} noValidate>
        <div className="space-y-2">
          <Label htmlFor="folio">Folio</Label>
          <Input
            id="folio"
            value={folio}
            autoCapitalize="characters"
            autoComplete="off"
            placeholder="FZ-2026-7KQ2MX"
            aria-describedby={error ? "folio-error" : undefined}
            onChange={(event) => {
              setFolio(event.currentTarget.value);
              setError("");
            }}
          />
          {error && (
            <p id="folio-error" role="alert" className="text-sm text-amber-200">
              {error}
            </p>
          )}
        </div>
        <Button type="submit">Verificar</Button>
      </form>
    </main>
  );
}
