import { publicSeo } from "@/lib/public-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { POSTS } from "@/lib/posts";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    ...publicSeo("/insights", "Insights — Relaciones Públicas, Crisis y Marketing | Fernando Zea", "Artículos de Fernando Zea sobre relaciones públicas, vocería, reputación, marketing digital y desarrollo de negocios."),
  }),
  component: Insights,
});

function Insights() {
  return (
    <PageShell>
      <section className="surface-navy py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Insights</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Ideas Aplicables sobre Comunicación, Crisis y Marketing
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Una biblioteca de contenido práctico y atemporal: criterios de decisión, protocolos y
            aprendizajes de campo. Sin humo y sin cifras infladas.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mt-12">
            {POSTS.map((p) => (
              <article key={p.slug} className="bg-card border border-border p-7 rounded-md hover:border-gold/40 transition flex flex-col">
                <span className="text-xs uppercase tracking-widest text-muted-foreground">{p.category}</span>
                <h2 className="font-display text-2xl mt-3 leading-tight">{p.title}</h2>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed flex-1">{p.summary}</p>
                <Link
                  to="/insights/$slug"
                  params={{ slug: p.slug }}
                  className="mt-6 inline-flex items-center gap-2 text-foreground text-sm font-medium hover:gap-3 transition-all"
                >
                  Leer artículo <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
