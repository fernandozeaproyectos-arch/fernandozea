import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Megaphone, ShieldAlert, Building2, Network, Compass, Mic, Users, Crown, Landmark, FileText, PackageCheck,
} from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

export const Route = createFileRoute("/servicios/comunicacion-pr")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Comunicación y PR — Fernando Zea | Relaciones Públicas y Manejo de Crisis" },
      { name: "description", content: "Servicios de relaciones públicas, comunicación estratégica, posicionamiento en medios y manejo de crisis en las Américas." },
      { property: "og:title", content: "Comunicación y Relaciones Públicas — Fernando Zea" },
      { property: "og:description", content: "PR, manejo de crisis, comunicación corporativa e institucional." },
    ],
  }),
  component: ComunicacionPR,
});

const PR_SERVICES = [
  { icon: Megaphone, t: "Relaciones Públicas y Posicionamiento en Medios", d: "Colocación estratégica en medios impresos, digitales, radio y televisión. Construimos la autoridad y visibilidad de empresas, marcas y empresarios a través de relaciones directas con los principales medios en México, EUA y América Latina." },
  { icon: ShieldAlert, t: "Manejo de Crisis y Contención Mediática", d: "Protocolos de respuesta para situaciones de tensión mediática y crisis corporativas. Monitoreo de percepción en tiempo real, construcción de mensajes de contención y estrategias de recuperación de imagen." },
  { icon: Building2, t: "Relaciones Corporativas y Comunicación Institucional", d: "Gestión de la comunicación oficial entre empresas y sus públicos estratégicos: sector privado, organismos gubernamentales, cámaras empresariales y socios comerciales." },
  { icon: Network, t: "Relaciones Estratégicas y Alianzas Empresariales", d: "Facilitamos la construcción de relaciones estratégicas entre líderes del sector privado, sector público y organismos empresariales, con red activa desde Washington hasta Buenos Aires." },
  { icon: Compass, t: "Posicionamiento de Marca y Narrativa Corporativa", d: "Diseñamos la narrativa que posiciona a empresas y empresarios como referentes en sus industrias, con una historia coherente, diferenciadora y de largo plazo." },
  { icon: Mic, t: "Producción y Conducción de Eventos Corporativos", d: "Conducción profesional y producción comunicacional para lanzamientos, convenciones internacionales, cenas de gala y ceremonias ejecutivas." },
  { icon: Users, t: "Gestión de Campañas con Influencers", d: "Diseño y coordinación de campañas oficiales con influencers y creadores de contenido, con alcance real y credibilidad de marca." },
  { icon: Crown, t: "Posicionamiento de Empresarios y Marca Personal", d: "Construcción de autoridad y visibilidad para CEOs, fundadores y figuras públicas mediante estrategia de aparición en medios y narrativa de liderazgo." },
  { icon: Landmark, t: "Comunicación con Sector Público", d: "Representación y comunicación formal ante organismos gubernamentales, dependencias públicas y legisladores bajo los más altos estándares institucionales." },
  { icon: FileText, t: "Documentación Corporativa", d: "Redacción de manuales operativos, guías de procedimientos, comunicados oficiales, presentaciones ejecutivas y documentación institucional." },
  { icon: PackageCheck, t: "Marketing de Producto y Cumplimiento Regulatorio", d: "Redacción de copy para materiales y etiquetas de producto en español e inglés, con apego a normativas internacionales." },
];

function ComunicacionPR() {
  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Comunicación & Relaciones Públicas</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Servicios de Relaciones Públicas, Comunicación Estratégica y Manejo de Crisis
          </h1>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Trabajamos con fundadores, directivos y corporativos en expansión en México, Estados Unidos y
            Colombia que enfrentan dos problemas concretos: nadie externo habla de ellos, o alguien está
            hablando mal de ellos. Para el primero colocamos su voz en medios con ángulos que el editor
            acepta; para el segundo activamos vocería, mensajes verificados y monitoreo desde la primera
            hora. Además podemos garantizar presencia base en nuestra red editorial propia mientras se
            construye la cobertura externa.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <WhatsAppButton asunto="relaciones públicas" />
            <Link to="/medios-propios" className="inline-flex items-center gap-2 border border-border text-foreground px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition">
              Ver red editorial propia
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {PR_SERVICES.map((s) => (
              <article key={s.t} className="group bg-card border border-border p-6 rounded-md hover:border-gold/50 hover:-translate-y-1 transition-all">
                <s.icon className="h-8 w-8 text-foreground mb-4" />
                <h3 className="font-display text-lg mb-3 leading-snug">{s.t}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 bg-card border border-border rounded-md">
            <p className="text-foreground flex-1">¿Cuál es tu reto de comunicación? Escríbenos.</p>
            <Link to="/contacto" className="bg-gradient-gold text-primary-foreground px-5 py-2.5 rounded-sm text-sm font-medium shadow-gold">Contactar ahora</Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
