import { OWNED_MEDIA } from "@/lib/owned-media";
import { publicSeo } from "@/lib/public-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";

export const Route = createFileRoute("/ecosistema")({
  head: () => ({
    ...publicSeo("/ecosistema", "Ecosistema Editorial y Especialidades | Fernando Zea", "Explora el origen y las especialidades editoriales de las cuatro plataformas digitales fundadas y dirigidas por Fernando Zea."),
  }),
  component: Ecosistema,
});


function Ecosistema() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Ecosistema Editorial Propio</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Cuatro Plataformas de Medios Fundadas por Fernando Zea
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Fernando Zea fundó y dirige cuatro medios especializados. El ecosistema reúne su experiencia en dirección de medios, entrevistas y cobertura sectorial. Cada plataforma tiene un enfoque informativo propio.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {OWNED_MEDIA.map((p) => (
              <article key={p.name} className="bg-card border border-border p-7 rounded-md flex flex-col hover:shadow-gold transition">
                <div className={`mb-4 flex h-14 w-full items-center rounded px-2 ${p.lightPanel ? "bg-slate-100" : ""}`}>
                  <img
                    src={p.logo}
                    alt={`Logotipo de ${p.name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full max-w-48 object-contain object-left"
                  />
                </div>
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-mono">{p.tag}</span>
                <h3 className="font-display text-2xl mt-3 mb-2">{p.name}</h3>
                <p className="text-xs text-muted-foreground font-mono mb-4">{p.domain}</p>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">{p.desc}</p>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-foreground hover:gap-3 transition-all text-sm font-medium">
                  Visitar {p.name} <ArrowRight className="h-4 w-4" />
                </a>
              </article>
            ))}
          </div>
          <Link to="/medios-propios" className="mt-8 inline-flex min-h-11 items-center gap-2 text-gold font-medium">
            Consultar opciones comerciales <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
