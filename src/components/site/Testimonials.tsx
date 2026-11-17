import { Megaphone, ShieldAlert, Newspaper, Sparkles } from "lucide-react";
import { SectionLabel } from "./PageShell";

const ICONS = {
  PR: Megaphone,
  Crisis: ShieldAlert,
  "Medios Propios": Newspaper,
  "Marketing Digital": Sparkles,
} as const;

type Tag = keyof typeof ICONS;

export type Testimonial = { quote: string; who: string; tag: Tag };

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "Nos ayudaron a pasar de ser desconocidos a aparecer en medios que nuestros clientes sí leen.",
    who: "Fundador de empresa tecnológica, Guadalajara",
    tag: "PR",
  },
  {
    quote: "Acompañaron la estrategia de comunicación durante una situación delicada y el ruido se contuvo en días.",
    who: "Directora de comunicación, corporativo en CDMX",
    tag: "Crisis",
  },
  {
    quote: "Publicar en su red editorial propia nos dio presencia constante sin depender de terceros.",
    who: "CEO de firma de servicios profesionales, Puebla",
    tag: "Medios Propios",
  },
  {
    quote: "Logramos cobertura en prensa y radio en el mismo trimestre en que lanzamos la marca.",
    who: "Líder de marca personal, Querétaro",
    tag: "PR",
  },
  {
    quote: "Nos apoyaron a ordenar el mensaje y la presencia digital antes de entrar a un nuevo mercado.",
    who: "Ejecutivo de expansión LATAM, Houston",
    tag: "Marketing Digital",
  },
  {
    quote: "Entendieron el negocio rápido y aterrizaron una campaña que sí generó conversaciones comerciales.",
    who: "Empresario en expansión regional, Medellín",
    tag: "Marketing Digital",
  },
];

export function Testimonials({
  title = "Resultados que Generamos para Nuestros Clientes",
  label = "Resultados",
  items = TESTIMONIALS,
}: {
  title?: string;
  label?: string;
  items?: Testimonial[];
}) {
  return (
    <section className="py-24 lg:py-32 bg-card/30 border-y border-border">
      <div className="container-px mx-auto max-w-7xl">
        <SectionLabel>{label}</SectionLabel>
        <h2 className="font-display text-3xl lg:text-4xl max-w-3xl leading-tight">{title}</h2>
        <p className="mt-3 text-xs text-muted-foreground max-w-2xl leading-relaxed">
          Trabajamos bajo acuerdos de confidencialidad con la mayoría de nuestros clientes; estos son
          ejemplos representativos del tipo de resultados que generamos.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
          {items.map((t) => {
            const Icon = ICONS[t.tag];
            return (
              <figure
                key={t.who + t.quote}
                className="bg-card border border-border p-6 rounded-md hover:border-gold/40 transition-all flex flex-col"
              >
                <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground mb-4">
                  <Icon className="h-4 w-4" /> {t.tag}
                </span>
                <blockquote className="text-[15px] leading-relaxed text-foreground flex-1">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-5 text-xs text-muted-foreground border-t border-border pt-4">
                  {t.who}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
