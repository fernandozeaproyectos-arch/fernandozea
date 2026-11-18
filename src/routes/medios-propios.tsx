import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Newspaper, Zap, Handshake } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import logoSinergia from "@/assets/logo-sinergia.png.asset.json";
import logoGlamour from "@/assets/logo-glamour.png.asset.json";
import logoDeporte from "@/assets/logo-deldeporte.png.asset.json";
import logoAutos from "@/assets/logo-zonaautos.png.asset.json";

export const Route = createFileRoute("/medios-propios")({
  head: () => ({
    meta: [
      { title: "Publica tu Marca en Nuestra Red Editorial Propia | Fernando Zea" },
      {
        name: "description",
        content:
          "Espacios editoriales, cobertura y colaboraciones en cuatro medios digitales propios: SinergiaEmpresarial.mx, DelDeporte.com, GlamouryEstilo.com y ZonaDeAutos.com. México, EUA y Colombia.",
      },
      { property: "og:title", content: "Red Editorial Propia — Publica tu Marca | Fernando Zea" },
      {
        property: "og:description",
        content: "Cuatro medios digitales propios con alcance en México, EUA y Colombia. Publicación rápida y condiciones directas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/medios-propios" }],
  }),
  component: MediosPropios,
});

const MEDIOS = [
  {
    name: "SinergiaEmpresarial.mx",
    url: "https://sinergiaempresarial.mx",
    tag: "Negocios y emprendimiento",
    logo: logoSinergia.url,
    desc: "Audiencia de empresarios, directivos, cámaras y asociaciones. Ideal para posicionar liderazgo, expansión, inversión y casos de negocio.",
  },
  {
    name: "DelDeporte.com",
    url: "https://deldeporte.com",
    tag: "Deportes",
    logo: logoDeporte.url,
    desc: "Cobertura deportiva de alto nivel. Ideal para patrocinios, marcas deportivas, atletas, eventos y activaciones de marca.",
  },
  {
    name: "GlamouryEstilo.com",
    url: "https://glamouryestilo.com",
    tag: "Lifestyle y moda",
    logo: logoGlamour.url,
    desc: "Moda, belleza, lifestyle e influencers en América Latina. Ideal para lanzamientos de producto, certámenes y campañas de consumo.",
  },
  {
    name: "ZonaDeAutos.com",
    url: "https://zonadeautos.com",
    tag: "Automovilismo",
    logo: logoAutos.url,
    desc: "Automovilismo y mundo motor. Ideal para lanzamientos de vehículos, agencias, pruebas de manejo y marcas del sector automotriz.",
  },
];

const VENTAJAS = [
  { icon: Zap, t: "Publicación más rápida", d: "Sin filas editoriales de terceros: definimos calendario y salimos en días, no en meses." },
  { icon: Newspaper, t: "Mayor flexibilidad editorial", d: "El enfoque, el ángulo y el formato se construyen contigo, respetando la línea editorial." },
  { icon: Handshake, t: "Mejores condiciones comerciales", d: "Al ser medios propios, el costo y los paquetes son directos, sin intermediarios." },
];

const INCLUYE = [
  "Nota o entrevista editorial en el medio que corresponda a tu industria",
  "Difusión en redes sociales del medio",
  "Enlace permanente indexable en buscadores (valor SEO)",
  "Contenido redactado por nuestro equipo editorial",
  "Paquetes de presencia continua (mensual / trimestral)",
  "Cobertura de eventos, lanzamientos y activaciones",
];

const WA_MSG = "Hola, quiero información sobre publicar en la red de medios de Fernando Zea";

function MediosPropios() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Oferta destacada · Medios propios</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Publica tu Marca en Nuestra Red Editorial Propia
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed text-lg">
            Fernando Zea es fundador y director general de cuatro medios digitales propios. Eso significa
            que tu marca no depende de la agenda de un tercero: publicamos, coordinamos y amplificamos
            directamente, con alcance en México, Estados Unidos y Colombia.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <WhatsAppButton message={WA_MSG}>Cotiza tu presencia editorial</WhatsAppButton>
            <Link
              to="/contacto"
              className="inline-flex items-center gap-2 border border-border text-foreground px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition"
            >
              Solicitar propuesta <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Los cuatro medios</SectionLabel>
          <h2 className="font-display text-3xl lg:text-4xl max-w-3xl leading-tight">
            Cuatro audiencias distintas, un solo punto de contacto
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {MEDIOS.map((m) => (
              <article key={m.name} className="bg-card border border-border p-7 rounded-md flex flex-col min-w-0 overflow-hidden hover:shadow-gold transition">
                <div className="h-16 flex items-center mb-5">
                  <img
                    src={m.logo}
                    alt={`Logotipo de ${m.name}`}
                    loading="lazy"
                    className="max-h-14 max-w-full w-auto object-contain"
                  />
                </div>
                <span className="text-xs uppercase tracking-widest text-foreground">{m.tag}</span>
                <h3 className="font-display text-lg mt-3 mb-3 [overflow-wrap:anywhere]">
                  {m.name.replace(/(\.\w{2,})$/i, "\u200b$1")}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">{m.desc}</p>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 text-foreground hover:gap-3 transition-all text-sm font-medium"
                >
                  Visitar el medio <ArrowRight className="h-4 w-4" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl grid lg:grid-cols-2 gap-12">
          <div>
            <SectionLabel>Por qué medios propios</SectionLabel>
            <h2 className="font-display text-3xl lg:text-4xl leading-tight">
              La ventaja de publicar con el fundador del medio
            </h2>
            <div className="mt-8 space-y-5">
              {VENTAJAS.map((v) => (
                <div key={v.t} className="flex gap-4">
                  <v.icon className="h-6 w-6 text-foreground shrink-0 mt-1" />
                  <div>
                    <h3 className="font-display text-lg">{v.t}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{v.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border rounded-md p-8">
            <h3 className="font-display text-xl mb-5">Qué incluye tu presencia editorial</h3>
            <ul className="space-y-3">
              {INCLUYE.map((i) => (
                <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-foreground shrink-0 mt-0.5" /> {i}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <WhatsAppButton message={WA_MSG} className="w-full justify-center">
                Cotiza tu presencia editorial
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
