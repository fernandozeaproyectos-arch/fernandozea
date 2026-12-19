import { personId, siteUrl } from "./public-seo";
import {
  COURSE_MODALITIES,
  CONTINUOUS_MODALITIES,
  PRICES_VALID_UNTIL,
  planTotal,
} from "./academy-pricing";
import { syllabusSchema } from "./academy-syllabus";

export const academyName = "Academia de Oratoria Fernando Zea";
export const academyPath = "/academia";
export const academyImage = siteUrl + "/og-academia.jpg";

type AcademyCourse = {
  slug: string;
  label: string;
  title: string;
  description: string;
  audience: string;
  goal: string;
  topics: { title: string; detail: string }[];
  continuous?: boolean;
  /** course: a real course. approach: a commercial entry page that leads to a course. program: a separate offer. */
  kind: "course" | "approach" | "program";
  /** For approach pages: the course they belong to. */
  course?: string;
};

export const HABLA_CON_IMPACTO = "habla-con-impacto";
export const COMUNICACION_QUE_CONECTA = "comunicacion-que-conecta";
export const EL_ARTE_DE_CONVENCER = "el-arte-de-convencer";

/** Las clases presenciales se imparten solo en Guadalajara. */
export const GUADALAJARA = {
  "@type": "Place",
  name: "Guadalajara, Jalisco, México",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Guadalajara",
    addressRegion: "Jalisco",
    addressCountry: "MX",
  },
};

// Every slug that was ever published stays here, so indexed URLs keep working.
export const academyCourses = [
  {
    slug: HABLA_CON_IMPACTO,
    kind: "course",
    label: "Habla con Impacto",
    title: "Habla con Impacto: curso de oratoria y comunicación",
    description:
      "Curso de oratoria y hablar en público del Método Fernando Zea para cualquier persona: confianza, mensaje, historias, estructura, voz, lenguaje corporal, persuasión, improvisación y comunicación en cámara y medios. 12 clases: autodidacta con tres clases en vivo o mentoría en vivo por Zoom o presencial en Guadalajara.",
    audience:
      "Cualquier persona que quiera perder el miedo a hablar en público y comunicarse con seguridad en su trabajo, sus estudios, su negocio o su vida cotidiana.",
    goal: "Graba un diagnóstico al inicio, entrena una habilidad por clase y presenta un discurso final que puedas comparar con tu punto de partida.",
    topics: [
      {
        title: "Confianza y manejo de nervios",
        detail:
          "Convierte la activación en energía con respiración, una primera frase preparada y exposición gradual.",
      },
      {
        title: "Mensaje, historias y estructura",
        detail:
          "Formula una idea central, sostenla con evidencia verificable y ordénala con apertura, desarrollo y cierre.",
      },
      {
        title: "Voz, cuerpo y pausas",
        detail:
          "Ajusta ritmo, volumen, mirada y gestos, y cambia las muletillas por pausas con intención.",
      },
      {
        title: "Persuasión, improvisación y medios",
        detail:
          "Responde preguntas difíciles, habla sin preparación y comunica en cámara, videollamadas y entrevistas.",
      },
    ],
  },
  {
    slug: "certamen-de-belleza",
    kind: "course",
    label: "Curso Especializado en Certámenes de Belleza",
    title: "Curso Especializado en Certámenes de Belleza",
    description:
      "Prepara tus entrevistas con el jurado, la pregunta final y tu presencia en el escenario. Curso de 12 clases: autodidacta con tres clases en vivo o mentoría en vivo por Zoom o presencial en Guadalajara.",
    audience:
      "Aspirantes y participantes en certámenes que quieran comunicar sus ideas con claridad ante un jurado, medios o público.",
    goal: "Ensaya una presentación personal y prepara respuestas que expliquen tu postura con una razón y un ejemplo, incluso si el jurado cambia la pregunta.",
    topics: [
      {
        title: "Entrevista con jurado",
        detail:
          "Dale estructura a tu presentación personal y conecta tus respuestas con experiencias concretas.",
      },
      {
        title: "Pregunta final e improvisación",
        detail:
          "Escucha, identifica la idea central y ensaya respuestas breves con una apertura y un cierre.",
      },
      {
        title: "Voz y presencia escénica",
        detail:
          "Ajusta el ritmo, las pausas, la mirada y los gestos según el espacio y la audiencia.",
      },
      {
        title: "Simulación de certamen",
        detail:
          "Ensaya una entrevista y una respuesta final. Usa la retroalimentación para elegir tu siguiente ajuste.",
      },
    ],
  },
  {
    slug: COMUNICACION_QUE_CONECTA,
    kind: "course",
    label: "Comunicación que Conecta",
    title: "Comunicación que Conecta: curso de comunicación asertiva y empática",
    description:
      "Curso de comunicación asertiva, escucha activa, comunicación no violenta, inteligencia emocional y conversaciones difíciles del Método Fernando Zea. 12 clases: autodidacta con tres clases en vivo o mentoría en vivo por Zoom o presencial en Guadalajara.",
    audience:
      "Cualquier persona que quiera expresar lo que piensa sin dañar sus relaciones: decir que no, pedir, escuchar, dar retroalimentación y resolver desacuerdos en el trabajo, la familia o el negocio.",
    goal: "Graba una conversación que hoy evitas, entrena una habilidad por clase y termina con una simulación que puedas comparar con tu punto de partida.",
    topics: [
      {
        title: "Claridad y escucha activa",
        detail:
          "Evita malentendidos, comprueba lo que entendiste y escucha para comprender antes de responder.",
      },
      {
        title: "Asertividad y comunicación no violenta",
        detail:
          "Pide, di que no y expresa desacuerdos con firmeza y respeto, sin reproches ni silencios.",
      },
      {
        title: "Emociones y conversaciones difíciles",
        detail:
          "Regula lo que sientes, prepara la conversación que vienes posponiendo y da retroalimentación útil.",
      },
      {
        title: "Confianza y marca personal",
        detail:
          "Construye seguridad con práctica gradual y proyecta una reputación coherente en persona y en línea.",
      },
    ],
  },
  {
    slug: EL_ARTE_DE_CONVENCER,
    kind: "course",
    label: "El Arte de Convencer",
    title: "El Arte de Convencer: curso de persuasión, argumentación y storytelling",
    description:
      "Curso de persuasión ética, argumentación, pensamiento crítico y storytelling del Método Fernando Zea: convence con evidencia e historias y aprende a detectar falacias y manipulación. 12 clases: autodidacta con tres clases en vivo o mentoría en vivo por Zoom o presencial en Guadalajara.",
    audience:
      "Emprendedores, líderes, profesionales y estudiantes que necesitan convencer con integridad: presentar propuestas, vender una idea, debatir o movilizar a un equipo.",
    goal: "Graba un diagnóstico de 90 segundos defendiendo una idea y termina presentando el mismo tema en tres registros: inspirar, enseñar y proponer.",
    topics: [
      {
        title: "Audiencia y arquitectura del mensaje",
        detail:
          "Descubre qué le importa a quien quieres convencer y ordena tu mensaje con la conclusión primero.",
      },
      {
        title: "Argumentación y pensamiento crítico",
        detail:
          "Sostén cada afirmación con evidencia y razonamiento, y detecta falacias, encuadres y palabras cargadas.",
      },
      {
        title: "Historias que convencen",
        detail:
          "Construye tu banco de historias y cuéntalas en 30 segundos, 2 minutos o 5 minutos según el momento.",
      },
      {
        title: "Influencia ética y lenguaje memorable",
        detail:
          "Usa los principios de la influencia sin manipular, responde objeciones y crea frases que se recuerdan.",
      },
    ],
  },
  {
    slug: "negocios-y-liderazgo",
    kind: "approach",
    course: HABLA_CON_IMPACTO,
    label: "Negocios y Liderazgo",
    title: "Oratoria para Negocios y Liderazgo · Habla con Impacto",
    description:
      "Entrena presentaciones ejecutivas, negociación y comunicación con equipos en 12 clases, autodidacta con tres clases en vivo o en mentoría en vivo por Zoom o presencial en Guadalajara.",
    audience:
      "Empresarios, directivos, emprendedores y profesionales que presentan propuestas, lideran reuniones o negocian decisiones.",
    goal: "Llega a una reunión con una propuesta breve, un argumento que la sostenga y una petición clara para cerrar.",
    topics: [
      {
        title: "Presentaciones ejecutivas",
        detail:
          "Resume el problema, la propuesta y el siguiente paso con ejemplos que tu audiencia pueda evaluar.",
      },
      {
        title: "Negociación y objeciones",
        detail:
          "Escucha intereses, reformula desacuerdos y responde a preguntas sobre tiempo, recursos o resultados.",
      },
      {
        title: "Comunicación con equipos",
        detail:
          "Practica cómo explicar una decisión, asignar prioridades y dar retroalimentación concreta.",
      },
      {
        title: "Networking profesional",
        detail:
          "Prepara una presentación breve de tu trabajo y una pregunta que abra una conversación con propósito.",
      },
    ],
  },
  {
    slug: "comunicacion-publica",
    kind: "approach",
    course: HABLA_CON_IMPACTO,
    label: "Comunicación Pública",
    title: "Oratoria para Comunicación Pública · Habla con Impacto",
    description:
      "Practica discursos, entrevistas, debate y vocería con argumentos verificables en 12 clases, autodidacta con tres clases en vivo o en mentoría en vivo por Zoom o presencial en Guadalajara.",
    audience:
      "Personas del servicio público, voceros y líderes sociales que necesitan explicar decisiones y responder preguntas en espacios públicos.",
    goal: "Prepara una intervención con una postura clara, evidencia que puedas atribuir y una respuesta para la objeción más probable.",
    topics: [
      {
        title: "Discursos y mensajes públicos",
        detail:
          "Define qué necesita saber tu audiencia y ordena el discurso en torno a una idea que pueda recordar.",
      },
      {
        title: "Vocería y entrevistas",
        detail:
          "Responde preguntas difíciles, distingue hechos de supuestos y explica qué falta confirmar.",
      },
      {
        title: "Debate con evidencia",
        detail:
          "Sustenta una postura, cita información verificable y responde al argumento que escuchaste.",
      },
      {
        title: "Rendición de cuentas",
        detail:
          "Explica decisiones, resultados y próximos pasos en un lenguaje que el público pueda entender.",
      },
    ],
  },
  {
    slug: "desarrollo-personal",
    kind: "approach",
    course: HABLA_CON_IMPACTO,
    label: "Desarrollo Personal",
    title: "Oratoria para Desarrollo Personal · Habla con Impacto",
    description:
      "Gana práctica para expresar tus ideas en conversaciones, entrevistas laborales y presentaciones cotidianas. Doce clases en vivo.",
    audience:
      "Personas que quieren hablar con más seguridad en el trabajo, el estudio o su vida cotidiana, desde su nivel actual.",
    goal: "Practica una intervención que necesites en tu vida diaria y compara dos versiones para identificar un avance en claridad, voz o presencia.",
    topics: [
      {
        title: "Confianza al tomar la palabra",
        detail:
          "Reconoce lo que haces bien y ensaya una rutina de respiración, pausa y primera frase.",
      },
      {
        title: "Ideas claras en conversaciones",
        detail: "Explica lo que quieres decir con una idea central, una razón y un ejemplo.",
      },
      {
        title: "Entrevistas laborales",
        detail:
          "Practica respuestas sobre tu experiencia y adapta tus ejemplos a la pregunta que recibas.",
      },
      {
        title: "Presencia y escucha",
        detail:
          "Observa tu ritmo, postura y mirada. Escucha la respuesta de la otra persona antes de ajustar tu mensaje.",
      },
    ],
  },
  {
    slug: "entrenamiento-continuo",
    kind: "program",
    label: "Entrenamiento Continuo · Club de Oratoria",
    title: "Club de Oratoria · Entrenamiento Continuo del Método Fernando Zea",
    description:
      "Club de Oratoria del Método Fernando Zea, abierto a cualquier persona: cuatro clases en vivo al mes para hablar frente a un grupo real con improvisación, discursos preparados, evaluación con rúbrica y un torneo semestral. Pagas mes a mes y cancelas cuando quieras. Zoom o presencial en Guadalajara, individual o en grupo.",
    audience:
      "Cualquier persona que quiera practicar oratoria de forma constante frente a un grupo real: egresados de la academia, profesionales que ya hablan en público y quieren pulir su estilo, o quien prefiere empezar con un mes de práctica.",
    goal: "Cada mes eliges un reto, lo practicas en el club y lo comparas con tu punto de partida en la sesión de evaluación.",
    continuous: true,
    topics: [
      {
        title: "Sesión temática",
        detail:
          "Cada mes abre con una microlección del tema del mes y defines el reto que vas a practicar.",
      },
      {
        title: "Improvisación y discursos preparados",
        detail:
          "Hablas con un tema al azar, presentas discursos de 3 a 5 minutos y recibes evaluación con rúbrica.",
      },
      {
        title: "Roles del club",
        detail:
          "Rotas como maestro de ceremonias, cronometrista, contador de muletillas y evaluador: escuchar también entrena.",
      },
      {
        title: "Evaluación y torneo",
        detail:
          "Comparas tu avance cada mes y puedes competir en el Torneo de Oratoria del Club al cierre del semestre.",
      },
    ],
  },
] satisfies AcademyCourse[];

/** Offers shown as such: the real courses and separate programs (not approach pages). */
export const academyOffers = academyCourses.filter(({ kind }) => kind !== "approach");
export const academyApproaches = academyCourses.filter(({ kind }) => kind === "approach");

export function getAcademyCourse(slug: string) {
  return academyCourses.find((course) => course.slug === slug);
}

export function academyCoursePath(slug: string) {
  return `${academyPath}/${slug}`;
}

export function academyCourseSchema(course: AcademyCourse) {
  const url = siteUrl + academyCoursePath(course.slug);
  return {
    "@type": "Course",
    "@id": `${url}#curso`,
    url,
    name: course.title,
    description: course.description,
    inLanguage: "es",
    image: academyImage,
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}${academyPath}#academia`,
      name: academyName,
      url: siteUrl + academyPath,
    },
    creator: { "@id": personId, "@type": "Person", name: "Fernando Zea" },
    instructor: { "@id": personId, "@type": "Person", name: "Fernando Zea" },
    teaches: course.topics.map(({ title }) => title),
    educationalLevel: "Principiante a avanzado",
    availableLanguage: "es",
    ...syllabusSchema(course.slug),
    ...(course.continuous ? continuousOffers(url) : courseOffers(url)),
  };
}

function courseOffers(url: string) {
  const plans = COURSE_MODALITIES.flatMap((mode) =>
    mode.plans.map((plan) => ({
      "@type": "Offer",
      name: mode.plans.length > 1 ? `${mode.title} · ${plan.title}` : mode.title,
      price: planTotal(plan, "mxn"),
      priceCurrency: "MXN",
      priceValidUntil: PRICES_VALID_UNTIL,
      category: mode.id === "autodidacta" ? "Autodidacta con 3 clases en vivo" : "Mentoría en vivo",
      availability: "https://schema.org/InStock",
      url,
    })),
  );
  const prices = plans.map(({ price }) => price);
  return {
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "MXN",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: plans.length,
      offers: plans,
    },
    hasCourseInstance: COURSE_MODALITIES.map((mode) => ({
      "@type": "CourseInstance",
      name: mode.title,
      courseMode:
        mode.id === "presencial" ? "Onsite" : mode.id === "autodidacta" ? "Blended" : "Online",
      // Horas en vivo: 12 clases en mentoría, 3 en autodidacta.
      courseWorkload: `PT${((mode.id === "autodidacta" ? 3 : 12) * mode.minutes) / 60}H`,
      ...(mode.id === "presencial" ? { location: GUADALAJARA } : {}),
      instructor: { "@id": personId },
    })),
  };
}

function continuousOffers(url: string) {
  const plans = CONTINUOUS_MODALITIES.flatMap((mode) =>
    (["group", "personalized"] as const).map((format) => mode.mxn[format]),
  );
  return {
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "MXN",
      lowPrice: Math.min(...plans),
      highPrice: Math.max(...plans),
      offerCount: plans.length,
      priceValidUntil: PRICES_VALID_UNTIL,
      url,
    },
    hasCourseInstance: CONTINUOUS_MODALITIES.map((mode) => ({
      "@type": "CourseInstance",
      name: mode.title,
      courseMode: mode.type === "online" ? "Online" : "Onsite",
      ...(mode.type === "online" ? {} : { location: GUADALAJARA }),
      courseWorkload: "P1M",
    })),
  };
}
