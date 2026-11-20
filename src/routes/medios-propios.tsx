import { OWNED_MEDIA } from "@/lib/owned-media";
import { personId, publicSeo, structuredData } from "@/lib/public-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Newspaper, Zap, Handshake } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

export const Route = createFileRoute("/medios-propios")({
  head: () => ({
    ...publicSeo("/medios-propios", "Medios Digitales Propios | Fernando Zea", "Conoce los cuatro medios digitales fundados por Fernando Zea: Sinergia Empresarial, Glamour y Estilo, Del Deporte y Zona de Autos."),
    scripts: [structuredData({
      "@type": "ItemList",
      name: "Medios digitales propios de Fernando Zea",
      itemListElement: OWNED_MEDIA.map((medium, index) => ({
        "@type": "ListItem", position: index + 1,
        item: { "@type": "WebSite", name: medium.name, url: medium.url, description: medium.desc, creator: { "@id": personId } },
      })),
    })],
  }),
  component: MediosPropios,
});


const VENTAJAS = [
  { icon: Zap, t: "Planificación de campañas", d: "Acordamos formatos, calendario y condiciones de los espacios comerciales disponibles." },
  { icon: Newspaper, t: "Formatos comerciales", d: "El enfoque se acuerda con la marca y el contenido contratado se identifica como tal." },
  { icon: Handshake, t: "Contacto directo", d: "Consulta opciones de publicidad y colaboración con un solo punto de contacto." },
];

const INCLUYE = [
  "Contenido patrocinado en el medio afín a tu sector",
  "Difusión en redes sociales del medio",
  "Enlaces según el formato y las condiciones acordadas",
  "Producción de contenido contratado",
  "Paquetes de presencia continua (mensual / trimestral)",
  "Contenido patrocinado sobre eventos, lanzamientos y activaciones",
];

const WA_MSG = "Hola, quiero información sobre opciones de publicidad en los medios de Fernando Zea";

function MediosPropios() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Ecosistema editorial</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Medios digitales propios
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed text-lg">
            Fernando Zea fundó y dirige cuatro medios digitales especializados. Su trabajo editorial reúne noticias, entrevistas y coberturas sectoriales. La publicidad y las colaboraciones pagadas se identifican como contenido contratado y se gestionan por separado.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <WhatsAppButton message={WA_MSG}>Consultar opciones de publicidad</WhatsAppButton>
            <Link
              to="/ecosistema"
              className="inline-flex min-h-11 items-center gap-2 px-4 py-2 text-gold font-medium"
            >
              Conocer la trayectoria editorial <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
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
            Cuatro especialidades editoriales
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {OWNED_MEDIA.map((m) => (
              <article key={m.name} className="bg-card border border-border p-7 rounded-md flex flex-col min-w-0 overflow-hidden hover:shadow-gold transition">
                <div className={`h-16 flex items-center mb-5 rounded px-2 ${m.lightPanel ? "bg-slate-100" : ""}`}>
                  <img
                    src={m.logo}
                    alt={`Logotipo de ${m.name}`}
                    loading="lazy"
                    className="max-h-14 max-w-full w-auto object-contain"
                  />
                </div>
                <span className="text-xs uppercase tracking-widest text-foreground">{m.tag}</span>
                <h3 className="font-display text-lg mt-3 mb-3 [overflow-wrap:anywhere]">
                  {m.name}
                </h3>
                <p className="mb-3 text-xs text-muted-foreground [overflow-wrap:anywhere]">{m.domain}</p>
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
            <SectionLabel>Publicidad y colaboraciones</SectionLabel>
            <h2 className="font-display text-3xl lg:text-4xl leading-tight">
              Opciones comerciales para tu marca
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
            <h3 className="font-display text-xl mb-5">Formatos y prestaciones a consultar</h3>
            <ul className="space-y-3">
              {INCLUYE.map((i) => (
                <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-foreground shrink-0 mt-0.5" /> {i}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <WhatsAppButton message={WA_MSG} className="w-full justify-center">
                Consultar opciones de publicidad
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
