import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { getPost } from "@/lib/posts";

export const Route = createFileRoute("/insights/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return { meta: [{ title: "Artículo no encontrado — Fernando Zea" }, { name: "robots", content: "noindex" }] };
    }
    const { post } = loaderData;
    return {
      meta: [
        { title: `${post.title} | Fernando Zea` },
        { name: "description", content: post.summary },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.summary },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `/insights/${params.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.summary,
            author: { "@type": "Person", name: "Fernando Zea" },
          }),
        },
      ],
    };
  },
  notFoundComponent: PostNotFound,
  component: PostPage,
});

function PostNotFound() {
  return (
    <PageShell>
      <section className="py-24 container-px mx-auto max-w-3xl">
        <h1 className="font-display text-3xl">Artículo no encontrado</h1>
        <Link to="/insights" className="text-foreground mt-6 inline-block">
          Volver a Insights
        </Link>
      </section>
    </PageShell>
  );
}

function PostPage() {
  const { post } = Route.useLoaderData();
  return (
    <PageShell>
      <article className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-3xl">
          <Link to="/insights" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold mb-8">
            <ArrowLeft className="h-4 w-4" /> Insights
          </Link>
          <SectionLabel>{post.category}</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl leading-tight">{post.title}</h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed">{post.summary}</p>
          <div className="gold-divider my-10" />
          <div className="space-y-6 text-[15px] leading-relaxed text-muted-foreground">
            {post.body.map((p: string) =>
              p.startsWith("## ") ? (
                <h2 key={p} className="font-display text-xl lg:text-2xl text-foreground pt-4">{p.slice(3)}</h2>
              ) : (
                <p key={p.slice(0, 32)}>{p}</p>
              ),
            )}
          </div>
          <Link to={post.cta.to} className="mt-10 inline-flex items-center gap-2 text-foreground text-sm font-medium hover:underline">
            {post.cta.label} →
          </Link>
          <div className="mt-12 bg-card border border-border rounded-md p-8">
            <h2 className="font-display text-2xl">¿Tienes un caso parecido?</h2>
            <p className="text-muted-foreground mt-2 text-sm">Respondemos en máximo 24 horas hábiles.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <WhatsAppButton asunto="un tema de comunicación" />
              <Link to="/contacto" className="inline-flex items-center gap-2 border border-border text-foreground px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition">
                Escribir por formulario
              </Link>
            </div>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
