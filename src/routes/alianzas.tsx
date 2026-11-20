import { publicSeo } from "@/lib/public-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/alianzas")({
  head: () => ({
    ...publicSeo("/alianzas", "Alianzas Estratégicas y Vinculación Empresarial | Fernando Zea", "Explora colaboraciones entre agencias, empresas, medios y equipos de tecnología con Fernando Zea en México y las Américas."),
  }),
  component: Alianzas,
});

function Alianzas() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Alianzas Estratégicas</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Alianzas Estratégicas en Medios, Agencias, Tecnología y Sector Empresarial · Américas
          </h1>
          <article
            id="founders-lab-house"
            aria-labelledby="founders-lab-house-title"
            className="mt-8 grid items-center gap-6 scroll-mt-28 rounded-md border border-border bg-card p-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:p-8"
          >
            <div>
              <h2 id="founders-lab-house-title" className="font-display text-2xl lg:text-3xl">
                Founders Lab House
              </h2>
              <p className="mt-2 font-medium text-gold">
                Aliado estratégico en innovación, tecnología y crecimiento empresarial.
              </p>
              <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
                Nuestra alianza integral con Founders Lab House combina capacidades en comunicación
                estratégica, relaciones públicas y posicionamiento de marcas con experiencia en
                desarrollo tecnológico, inteligencia artificial y estrategia empresarial,
                permitiéndonos colaborar en la ejecución de proyectos y soluciones integrales para empresas.
              </p>
              <a href="https://founderslabhouse.com/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-foreground hover:text-gold">
                Visitar Founders Lab House <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </div>
            <div className="w-full max-w-64 rounded-md bg-zinc-100 p-4">
              <img src="/founders-lab-house.png" alt="Logotipo de Founders Lab House" width={1840} height={854} className="h-auto w-full" loading="lazy" decoding="async" />
            </div>
          </article>
          <div className="grid lg:grid-cols-2 gap-12 mt-12">
            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p>La fortaleza de nuestra agencia reside tanto en la experiencia de Fernando Zea como en la red estratégica construida durante más de dos décadas de trabajo en medios, negocios, tecnología y relaciones corporativas.</p>
              <p>Contamos con alianzas activas con agencias de PR, directores de medios, desarrolladores y diseñadores web, especialistas en IA, influencers, líderes de opinión, representantes del sector público y organizaciones empresariales desde Estados Unidos hasta Argentina.</p>
              <div className="bg-card border border-border p-6 rounded-md mt-8">
                <h2 className="font-display text-xl text-foreground mb-3">¿Tu agencia busca un socio estratégico?</h2>
                <p className="text-sm text-muted-foreground">Invitamos a agencias de comunicación, PR, marketing digital y desarrollo tecnológico a explorar oportunidades de colaboración. Si tus clientes necesitan presencia, ejecución o tecnología en el mercado latinoamericano, somos el socio que estabas buscando.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/contacto" className="bg-gradient-gold text-primary-foreground px-5 py-2.5 rounded-sm text-sm font-medium shadow-gold">Proponer una alianza</Link>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {[
                "Red activa en México, EUA y Colombia",
                "Relaciones directas con +50 medios en América",
                "Red de influencers con alcance de millones de seguidores",
                "Alianzas con desarrolladores, diseñadores y especialistas en IA",
                "Vínculos con cámaras empresariales y organismos públicos",
              ].map((b, i) => (
                <div key={b} className="bg-card border border-border p-5 rounded-md flex items-center gap-4">
                  <span className="font-display text-2xl text-foreground w-10">0{i + 1}</span>
                  <span className="text-sm">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
