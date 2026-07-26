import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { POSTS } from "@/lib/posts";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    meta: [
      { title: "Insights — Relaciones Públicas, Crisis y Marketing | Fernando Zea" },
      {
        name: "description",
        content:
          "Artículos prácticos sobre relaciones públicas en México, manejo de crisis de reputación y marketing digital para empresas y líderes.",
      },
      { property: "og:title", content: "Insights — Fernando Zea" },
      { property: "og:description", content: "Ideas aplicables sobre PR, crisis y marketing digital en las Américas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/insights" }],
  }),
  component: Insights,
});

function Insights() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Insights</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Ideas Aplicables sobre Comunicación, Crisis y Marketing
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Publicamos lo que aplicamos con clientes: criterios de decisión, protocolos y aprendizajes
            de campo. Sin humo y sin cifras infladas.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mt-12">
            {POSTS.map((p) => (
              <article key={p.slug} className="bg-card border border-border p-7 rounded-md hover:border-gold/40 transition flex flex-col">
                <time dateTime={p.date} className="text-xs uppercase tracking-widest text-muted-foreground">
                  {p.dateLabel}
                </time>
                <h2 className="font-display text-2xl mt-3 leading-tight">{p.title}</h2>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed flex-1">{p.summary}</p>
                <Link
                  to="/insights/$slug"
                  params={{ slug: p.slug }}
                  className="mt-6 inline-flex items-center gap-2 text-gold text-sm font-medium hover:gap-3 transition-all"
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
