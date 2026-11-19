import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import logoSinergia from "@/assets/logo-sinergia.png.asset.json";
import logoGlamour from "@/assets/logo-glamour.png.asset.json";
import logoDeporte from "@/assets/logo-deldeporte.png.asset.json";
import logoAutos from "@/assets/logo-zonaautos.png.asset.json";

export const Route = createFileRoute("/ecosistema")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Ecosistema Editorial — Fernando Zea" },
      { name: "description", content: "Cuatro plataformas de medios fundadas por Fernando Zea: Sinergia Empresarial, Glamour & Estilo, Del Deporte y Zona de Autos." },
      { property: "og:title", content: "Ecosistema Editorial Propio — Fernando Zea" },
      { property: "og:description", content: "Plataformas digitales de medios con amplio alcance en las Américas." },
    ],
  }),
  component: Ecosistema,
});

const MEDIA_PLATFORMS = [
  { name: "Sinergia Empresarial", url: "https://sinergiaempresarial.mx", domain: "sinergiaempresarial.mx", tag: "Negocios", logo: logoSinergia.url, lightLogo: true, desc: "Plataforma de referencia para el ecosistema empresarial mexicano. Cubre las actividades de las principales cámaras y asociaciones empresariales. Reconocida por Univisión, Newsweek y Yahoo." },
  { name: "Glamour & Estilo", url: "https://glamouryestilo.com", domain: "glamouryestilo.com", tag: "Lifestyle", logo: logoGlamour.url, desc: "Plataforma editorial especializada en moda, belleza, lifestyle e influencers en América Latina. Cubre certámenes internacionales y activaciones con influencers." },
  { name: "Del Deporte", url: "https://deldeporte.com", domain: "deldeporte.com", tag: "Deportes", logo: logoDeporte.url, lightLogo: true, desc: "Plataforma digital especializada en cobertura deportiva de alto nivel, con énfasis en fútbol y las principales disciplinas y figuras del deporte mundial." },
  { name: "Zona de Autos", url: "https://zonadeautos.com", domain: "zonadeautos.com", tag: "Automovilismo", logo: logoAutos.url, desc: "Plataforma digital especializada en automovilismo y mundo motor: lanzamientos de vehículos, agencias, pruebas de manejo y marcas del sector automotriz." },
];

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
            Una ventaja que distingue a nuestra agencia: capacidad editorial propia para amplificar el
            posicionamiento de nuestros clientes.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {MEDIA_PLATFORMS.map((p) => (
              <article key={p.name} className="bg-card border border-border p-7 rounded-md flex flex-col hover:shadow-gold transition">
                <div className="mb-4 flex h-14 w-full items-center">
                  <img
                    src={p.logo}
                    alt={`Logotipo de ${p.name}`}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full max-w-48 object-contain object-left ${p.lightLogo ? "brightness-0 invert" : ""}`}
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
        </div>
      </section>
    </PageShell>
  );
}
