import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import mediaLogos from "@/assets/media-logos.jpeg.asset.json";

const casos = [
  {
    title: "Dirección de Comunicación Corporativa · Celion International",
    description:
      "Diseño y ejecución de la estrategia integral de comunicación corporativa para Celion International, con operaciones en México, Estados Unidos y Colombia. Transmisión de la visión del fundador, conducción de eventos internacionales, documentación corporativa oficial, comunicación con sector público, campañas con influencers y supervisión de cumplimiento regulatorio bajo estándares FDA, FTC, Cofepris e Invima.",
    url: "https://celionworld.com",
    label: "celionworld.com",
  },
  {
    title: "Desarrollo de Negocios y Vinculación Estratégica · Juno Plus",
    description:
      "Colaboración como aliado estratégico en el desarrollo de negocios para Juno Plus SC, firma de consultoría, formación y auditoría especializada en sistemas integrales de gestión, continuidad del negocio y gobierno familiar/corporativo. Servicios: identificación y acercamiento de empresas con alto potencial de crecimiento, construcción de relaciones de confianza con empresarios y altos directivos, detección de oportunidades de consultoría y vinculación con el equipo especializado de Juno Plus para el desarrollo de proyectos de transformación empresarial.",
    url: "https://junoplus.co",
    label: "junoplus.co",
  },
];

export const Route = createFileRoute("/medios")({
  head: () => ({
    meta: [
      { title: "Presencia en Medios — Fernando Zea" },
      { name: "description", content: "Presencia en medios de comunicación nacionales e internacionales en México, EUA y América Latina." },
      { property: "og:title", content: "Presencia en Medios — Fernando Zea" },
      { property: "og:description", content: "Apariciones como fuente especializada, conductor y analista." },
    ],
  }),
  component: Medios,
});

function Medios() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Presencia en Medios</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Presencia en Medios de Comunicación Nacionales e Internacionales
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Nuestra trayectoria está respaldada por presencia en los principales medios de México y el
            continente americano. Cuando los medios necesitan una voz especializada en comunicación
            corporativa, negocios y relaciones públicas, nos buscan a nosotros.
          </p>
          <div className="mt-12 rounded-md border border-border overflow-hidden bg-card">
            <img src={mediaLogos.url} alt="Medios de comunicación" loading="lazy" className="w-full h-auto" />
          </div>
          <p className="mt-8 text-sm text-muted-foreground italic">
            Apariciones como fuente especializada, conductor, entrevistado y analista.
          </p>
        </div>
      </section>

      <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Caso destacado</SectionLabel>
          <div className="mt-8 bg-card border border-gold/30 p-8 rounded-md">
            <h2 className="font-display text-2xl mb-4">Dirección de Comunicación Corporativa · Celion International</h2>
            <p className="text-muted-foreground leading-relaxed">
              Diseño y ejecución de la estrategia integral de comunicación corporativa para Celion International,
              con operaciones en México, Estados Unidos y Colombia. Transmisión de la visión del fundador,
              conducción de eventos internacionales, documentación corporativa oficial, comunicación con sector
              público, campañas con influencers y supervisión de cumplimiento regulatorio bajo estándares FDA, FTC,
              Cofepris e Invima.
            </p>
            <a href="https://celionworld.com" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-gold text-sm hover:underline">
              celionworld.com <ArrowRight className="h-3 w-3" />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <p className="text-foreground">¿Quieres ser el próximo caso de éxito?</p>
            <Link to="/contacto" className="text-gold hover:underline">Escríbenos →</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
