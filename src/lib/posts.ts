export type CtaTo = "/servicios/comunicacion-pr" | "/servicios/marketing-digital" | "/medios-propios";

export type Post = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  /** Fecha técnica interna (no se muestra). */
  date?: string;
  dateLabel?: string;
  /** Párrafos; los que empiezan con "## " se muestran como subtítulo. */
  body: string[];
  cta: { label: string; to: CtaTo };
};

const PR = { label: "Ver servicio de Comunicación y PR", to: "/servicios/comunicacion-pr" } as const;
const MD = { label: "Ver servicio de Marketing Digital", to: "/servicios/marketing-digital" } as const;

export const POSTS: Post[] = [
  {
    slug: "como-elegir-agencia-relaciones-publicas-mexico",
    title: "Cómo elegir una agencia de relaciones públicas en México",
    summary:
      "Qué preguntar, qué señales de alerta identificar y cómo saber si una agencia realmente tiene acceso a medios en México, EUA y Colombia.",
    category: "Relaciones Públicas",
    cta: PR,
    date: "2026-06-18",
    dateLabel: "18 de junio, 2026",
    body: [
      "Elegir agencia de relaciones públicas en México suele empezar mal: se compara por precio y por presentación, no por acceso real a medios. El primer filtro no es el portafolio, es la respuesta a una pregunta simple: ¿con qué medios tienen relación directa, y con quién dentro de esos medios?",
      "Una agencia con acceso real puede nombrar editores, secciones y tiempos de publicación. Una agencia sin acceso habla en abstracto: “tenemos amplia red de contactos”. Pide ejemplos concretos del último trimestre, aunque sea sin nombres de clientes por confidencialidad.",
      "Segundo filtro: entendimiento del negocio. Si en la primera reunión la agencia no pregunta por tu ciclo de venta, tu cliente ideal y tu mercado geográfico, la cobertura que consiga será visibilidad sin retorno. La nota tiene que llegarle a alguien que puede comprarte.",
      "Tercer filtro: qué pasa cuando algo sale mal. Pregunta explícitamente por su protocolo de crisis: quién responde en las primeras horas, cómo se monitorea la conversación y qué se comunica mientras se investiga internamente. Si no hay protocolo, no hay agencia.",
      "Cuarto filtro: capacidad propia de publicación. Una agencia que además opera medios propios puede garantizar presencia base mientras trabaja la cobertura en medios externos, que siempre depende de criterio editorial ajeno.",
      "Por último, define cómo se va a medir. Menciones, calidad del medio, permanencia del enlace, tráfico referido y conversaciones comerciales generadas son métricas defendibles. Promesas de portadas garantizadas o cifras infladas, no.",
    ],
  },
  {
    slug: "primeras-24-horas-crisis-reputacion",
    title: "Qué hacer en las primeras 24 horas de una crisis de reputación",
    summary:
      "El protocolo mínimo para contener una crisis: quién habla, qué se dice y qué nunca se debe hacer durante el primer día.",
    category: "Manejo de Crisis",
    cta: PR,
    date: "2026-07-02",
    dateLabel: "2 de julio, 2026",
    body: [
      "En una crisis de reputación, el daño casi nunca lo causa el hecho inicial: lo causa el silencio prolongado o una respuesta improvisada. Las primeras 24 horas definen la narrativa que después será muy costosa de corregir.",
      "Hora 0 a 2: activa un solo canal de decisión. Define quién es el vocero único, quién autoriza mensajes y quién monitorea. Nadie más de la organización habla, ni en redes personales.",
      "Hora 2 a 6: verifica los hechos antes de comunicar. Publicar una versión que después se desmiente convierte un incidente en una crisis de credibilidad. Si aún no hay certeza, se comunica el proceso, no la conclusión.",
      "Hora 6 a 12: emite un primer posicionamiento breve. Tres elementos: reconocimiento de la situación, qué se está haciendo, y cuándo habrá más información. Sin adjetivos, sin justificaciones, sin culpar a terceros.",
      "Hora 12 a 24: atiende a los públicos internos y a los medios en paralelo. El equipo debe enterarse por la empresa, no por la prensa. A los medios se les da acceso ordenado y la misma versión a todos.",
      "Lo que nunca se hace en el primer día: borrar comentarios masivamente, responder con tono defensivo, amenazar legalmente en público o dejar el tema sin vocero. Cada una de esas acciones extiende la vida mediática del asunto.",
      "Terminado el primer día, empieza la fase de recuperación: monitoreo de percepción, corrección de información inexacta y reconstrucción gradual de la narrativa con hechos verificables.",
    ],
  },
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}
