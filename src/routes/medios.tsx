import { publicSeo } from "@/lib/public-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import mediaLogos from "@/assets/media-logos.jpeg.asset.json";

const casos = [
  {
    title: "Dirección de Comunicación y Relaciones Estratégicas | Celion World",
    description: (
      <>
        <p>
          Liderazgo de la estrategia integral de comunicación corporativa y relaciones
          institucionales de <strong>Celion World</strong>, empresa internacional con presencia
          en más de 10 países.
        </p>
        <p>
          Desarrollo de estrategias de posicionamiento, comunicación ejecutiva y reputación
          corporativa; coordinación de campañas, alianzas estratégicas y relaciones públicas;
          conducción de eventos internacionales y vinculación con líderes empresariales, medios
          de comunicación y organismos públicos.
        </p>
        <p>
          Supervisión de la comunicación institucional y coordinación de lineamientos de
          cumplimiento publicitario y regulatorio en distintos mercados internacionales.
        </p>
      </>
    ),
    url: "https://celionworld.com/",
    showWebsiteLabel: true,
    label: "celionworld.com",
  },
  {
    title: "Desarrollo de Negocios y Vinculación Estratégica · Juno Plus",
    description: <p>Colaboración como aliado estratégico en el desarrollo de negocios para Juno Plus SC, firma de consultoría, formación y auditoría especializada en sistemas integrales de gestión, continuidad del negocio y gobierno familiar/corporativo. Servicios: identificación y acercamiento de empresas con alto potencial de crecimiento, construcción de relaciones de confianza con empresarios y altos directivos, detección de oportunidades de consultoría y vinculación con el equipo especializado de Juno Plus para el desarrollo de proyectos de transformación empresarial.</p>,
    showWebsiteLabel: false,
    url: "https://junoplus.co",
    label: "junoplus.co",
  },
];

export const Route = createFileRoute("/medios")({
  head: () => ({
    ...publicSeo("/medios", "Proyectos de Comunicación y Presencia en Medios | Fernando Zea", "Conoce proyectos de comunicación corporativa, desarrollo de negocios y presencia en medios en la trayectoria de Fernando Zea."),
  }),
  component: Medios,
});

function Medios() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Relaciones con medios</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Conexiones estratégicas con medios nacionales e internacionales
          </h1>
          <div className="mt-8 grid max-w-4xl items-center gap-6 sm:grid-cols-[minmax(0,1fr)_15rem] sm:gap-10">
            <div className="space-y-4 leading-relaxed text-muted-foreground">
              <p>
                Contamos con una amplia red de relaciones y alianzas con medios de comunicación en México,
                Estados Unidos y Latinoamérica, que nos permite desarrollar estrategias de posicionamiento,
                relaciones públicas y visibilidad para empresas, marcas y líderes.
              </p>
              <p>
                A través de nuestra vinculación con plataformas informativas, medios especializados y
                grupos editoriales, facilitamos oportunidades de difusión, entrevistas, reportajes y
                presencia mediática, de acuerdo con los objetivos y el perfil de cada cliente.
              </p>
              <p>
                <strong className="text-foreground">Conectamos tu historia con los medios y las audiencias que realmente importan.</strong>
              </p>
            </div>
            <figure className="mx-auto w-full max-w-52 sm:max-w-60">
              <img
                src={mediaLogos.url}
                alt="Medios de comunicación"
                width={900}
                height={1600}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-md border border-border"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <div className="flex justify-center">
            <SectionLabel textClassName="text-sm">Casos destacados</SectionLabel>
          </div>
          <Carousel opts={{ loop: true }} className="mt-8 mx-auto max-w-4xl pb-12 lg:pb-0">
            <CarouselContent>
              {casos.map((caso) => (
                <CarouselItem key={caso.title}>
                  <div className="bg-card border border-border p-8 lg:p-10 rounded-md h-full">
                    <h2 className="font-display text-2xl mb-4">{caso.title}</h2>
                    <div className="space-y-3 text-muted-foreground leading-relaxed">{caso.description}</div>
                    {caso.showWebsiteLabel && <strong className="mr-2 text-sm">Sitio web:</strong>}
                    <a href={caso.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-foreground text-sm hover:underline">
                      {caso.label} <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-0 top-auto bottom-0 translate-y-0 lg:-left-12 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2" />
            <CarouselNext className="right-0 top-auto bottom-0 translate-y-0 lg:-right-12 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2" />
          </Carousel>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <p className="text-foreground">¿Quieres ser el próximo caso de éxito?</p>
            <Link to="/contacto" className="text-foreground hover:underline">Escríbenos →</Link>
          </div>

        </div>
      </section>
    </PageShell>
  );
}
