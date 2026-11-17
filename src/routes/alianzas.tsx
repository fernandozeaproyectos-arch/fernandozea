import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, SectionLabel } from "@/components/site/PageShell";

export const Route = createFileRoute("/alianzas")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Alianzas Estratégicas — Fernando Zea" },
      { name: "description", content: "Alianzas en medios, agencias, tecnología y sector empresarial en las Américas." },
      { property: "og:title", content: "Alianzas Estratégicas — Fernando Zea" },
      { property: "og:description", content: "Colaboración B2B para agencias e integradores." },
    ],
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
