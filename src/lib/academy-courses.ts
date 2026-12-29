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

export type AcademyCourse = {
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
  /** Approach pages: real situations practiced, so each page answers its own audience. */
  scenarios?: { title: string; detail: string }[];
  /** Approach pages: how the parent course's 12 classes are applied to this goal. */
  adaptation?: { classes: string; title: string; detail: string }[];
  /** Approach pages: questions specific to this audience. */
  faq?: { question: string; answer: string }[];
};

export const HABLA_CON_IMPACTO = "habla-con-impacto";
export const COMUNICACION_QUE_CONECTA = "comunicacion-que-conecta";
export const EL_ARTE_DE_CONVENCER = "el-arte-de-convencer";
export const COMUNICA_COMO_LIDER = "comunica-como-lider";
export const COMUNICACION_QUE_VENDE = "comunicacion-que-vende";

/** Las clases presenciales se imparten solo en Guadalajara. */
export const GUADALAJARA = {
  "@type": "Place",
  name: "Zona Providencia, Guadalajara, Jalisco, México",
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
    title: "Habla con Impacto: curso de oratoria para hablar en público",
    description:
      "Curso de oratoria y hablar en público del Método Fernando Zea para cualquier persona: confianza, mensaje, historias, estructura, voz, lenguaje corporal, persuasión, improvisación y comunicación en cámara y medios. 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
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
    label: "La Voz de una Reina",
    title: "La Voz de una Reina: curso de oratoria para certámenes de belleza",
    description:
      "Prepara tus entrevistas con el jurado, la pregunta final y tu presencia en el escenario. Curso de 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
    audience:
      "Aspirantes, candidatas y reinas de belleza que quieran comunicar sus ideas con claridad y seguridad ante un jurado, los medios o el público.",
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
    label: "Conversaciones que Conectan",
    title: "Conversaciones que Conectan: curso de comunicación asertiva y empática",
    description:
      "Curso de comunicación asertiva, escucha activa, comunicación no violenta, inteligencia emocional y conversaciones difíciles del Método Fernando Zea. 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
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
      "Curso de persuasión ética, argumentación, pensamiento crítico y storytelling del Método Fernando Zea: convence con evidencia e historias y aprende a detectar falacias y manipulación. 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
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
    slug: COMUNICA_COMO_LIDER,
    kind: "course",
    label: "Comunica como Líder",
    title: "Comunica como Líder: curso de comunicación ejecutiva y presentaciones efectivas",
    description:
      "Curso de comunicación ejecutiva, presentaciones efectivas y liderazgo del Método Fernando Zea: presenta resultados, datos y propuestas, conduce reuniones, haz un pitch y responde preguntas difíciles. 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
    audience:
      "Líderes, gerentes, directivos, emprendedores y profesionales que presentan ante comités, clientes, inversionistas o su equipo, en persona, en línea o en formato híbrido.",
    goal: "Graba una presentación de tu trabajo como punto de partida y termina con una presentación ejecutiva de 5 minutos con ronda de preguntas y un plan de liderazgo de 90 días.",
    topics: [
      {
        title: "La conclusión primero",
        detail:
          "Ordena tus presentaciones para quien decide: recomendación, razones y siguiente paso en los primeros minutos.",
      },
      {
        title: "Datos y diapositivas que se entienden",
        detail:
          "Convierte cifras en mensajes claros y diseña diapositivas que acompañan a tu voz en lugar de competir con ella.",
      },
      {
        title: "Reuniones, pitch y formato híbrido",
        detail:
          "Conduce reuniones que terminan en acuerdos, presenta tu idea en 60 segundos y conecta en pantalla.",
      },
      {
        title: "Preguntas difíciles y malas noticias",
        detail:
          "Responde objeciones con calma y comunica cambios o malas noticias con claridad, respeto y un plan.",
      },
    ],
  },
  {
    slug: COMUNICACION_QUE_VENDE,
    kind: "course",
    label: "Comunicación que Vende",
    title: "Comunicación que Vende: curso de comunicación para ventas y técnicas de venta",
    description:
      "Curso de comunicación para ventas, técnicas de venta y oratoria comercial del Método Fernando Zea: escucha al cliente, presenta tu propuesta de valor, responde objeciones, cierra sin presión, llena tus eventos y vende desde el escenario con ética. 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
    audience:
      "Profesionistas independientes, coaches, terapeutas, formadores, conferencistas, emprendedores, equipos comerciales y personas en venta directa que quieren vender lo que ofrecen sin presionar.",
    goal: "Graba tu presentación de venta como diagnóstico y termina con una presentación de 5 minutos con ronda de objeciones y un plan comercial de 90 días.",
    topics: [
      {
        title: "Conversar antes de proponer",
        detail:
          "Haz las preguntas que descubren lo que el cliente necesita y escucha antes de hablar de tu producto.",
      },
      {
        title: "Propuesta de valor y objeciones",
        detail:
          "Explica en una frase por qué tu oferta importa, sostenla con pruebas honestas y responde las objeciones más comunes.",
      },
      {
        title: "Marca personal y eventos llenos",
        detail:
          "Atrae con contenido útil, invita de forma personal y diseña talleres que la gente recuerda y recomienda.",
      },
      {
        title: "Vender desde el escenario, con ética",
        detail:
          "Enseña de verdad y presenta una oferta transparente: precio real, condiciones claras y libertad para decidir.",
      },
    ],
  },
  {
    slug: "negocios-y-liderazgo",
    kind: "approach",
    course: COMUNICA_COMO_LIDER,
    label: "Negocios y Liderazgo",
    title: "Oratoria para Negocios y Liderazgo · Comunica como Líder",
    description:
      "Entrena presentaciones ejecutivas, reuniones, pitch, objeciones y comunicación con equipos en 12 clases, autodidacta con tres sesiones individuales en vivo o en mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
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
        title: "Pitch y networking profesional",
        detail:
          "Presenta tu idea en 60 segundos y prepara una presentación breve de tu trabajo que abra conversaciones con propósito.",
      },
    ],
    scenarios: [
      {
        title: "Presentar una propuesta a un cliente o a la dirección",
        detail:
          "Tres minutos: el problema, tu propuesta, el dato que la sostiene y lo que necesitas que decidan.",
      },
      {
        title: "Dirigir una junta que termina en acuerdos",
        detail:
          "Abres con el objetivo, moderas las participaciones y cierras con responsables y fechas.",
      },
      {
        title: "Negociar precio, plazos o recursos",
        detail:
          "Escuchas el interés detrás de cada objeción y respondes sin ceder por nervios ni por prisa.",
      },
      {
        title: "Comunicar un cambio difícil a tu equipo",
        detail:
          "Explicas por qué se decidió, qué cambia, qué no cambia y cómo vas a responder las dudas.",
      },
      {
        title: "Presentarte en un evento o en una mesa de networking",
        detail:
          "Una presentación de 30 segundos sobre lo que haces y una pregunta que abra conversación.",
      },
      {
        title: "Exponer por videollamada a clientes o inversionistas",
        detail:
          "Mirada a cámara, ritmo y diapositivas que acompañan tu mensaje en lugar de repetirlo.",
      },
    ],
    adaptation: [
      {
        classes: "Clase 1",
        title: "Diagnóstico con un proyecto real",
        detail:
          "Grabas la propuesta que hoy presentarías en tu trabajo y defines el proyecto con el que practicarás todo el curso.",
      },
      {
        classes: "Clases 2 a 5",
        title: "Conclusión primero, datos y diapositivas",
        detail:
          "Ordenas tu propuesta para quien decide, conviertes tus cifras en mensajes claros y diseñas diapositivas que acompañan tu voz.",
      },
      {
        classes: "Clases 6 a 8",
        title: "Comité, pantalla y reuniones",
        detail:
          "Presentas resultados ante un comité simulado, ajustas tu presencia en videollamada y conduces reuniones que terminan en acuerdos.",
      },
      {
        classes: "Clases 9 a 11",
        title: "Pitch, objeciones y cambios difíciles",
        detail:
          "Presentas tu idea en 60 segundos, respondes las preguntas de un comité exigente y comunicas cambios o malas noticias a tu equipo.",
      },
      {
        classes: "Clase 12",
        title: "Presentación ejecutiva final",
        detail:
          "Presentas cinco minutos con ronda de preguntas, la comparas con tu diagnóstico y defines tu plan de liderazgo de 90 días.",
      },
    ],
    faq: [
      {
        question: "¿Es un curso distinto de Comunica como Líder?",
        answer:
          "No. Es Comunica como Líder, con el mismo precio y las mismas 12 clases, pensadas desde el inicio para presentaciones ejecutivas, reuniones, pitch, objeciones y liderazgo de equipos.",
      },
      {
        question: "¿Puedo practicar con una presentación real de mi trabajo?",
        answer:
          "Sí, y es lo más recomendable. Si tu información es confidencial, puedes cambiar nombres y cifras sin perder el valor del ejercicio.",
      },
      {
        question: "¿Lo pueden tomar varias personas de mi empresa?",
        answer:
          "Sí. Para empresas, instituciones y grupos diseñamos programas con precios especiales; solicita una propuesta por WhatsApp.",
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
      "Practica discursos, entrevistas, debate y vocería con argumentos verificables en 12 clases, autodidacta con tres sesiones individuales en vivo o en mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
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
    scenarios: [
      {
        title: "Dar un mensaje en un evento o una rueda de prensa",
        detail:
          "Una idea central, tres datos que la sostienen y un cierre que la gente pueda repetir.",
      },
      {
        title: "Responder a medios sobre un tema delicado",
        detail:
          "Dices lo que se sabe, lo que todavía no y cuándo darás más información, sin especular.",
      },
      {
        title: "Participar en un debate o una mesa de diálogo",
        detail:
          "Escuchas el argumento contrario, lo resumes con justicia y respondes con evidencia.",
      },
      {
        title: "Explicar una decisión o un presupuesto",
        detail:
          "Traduces cifras y trámites a consecuencias concretas para las personas que te escuchan.",
      },
      {
        title: "Entrevistas de radio y televisión",
        detail:
          "Respuestas breves, en vivo o grabadas, que se entienden aunque las corten en edición.",
      },
      {
        title: "Reuniones con vecinos o grupos inconformes",
        detail:
          "Reconoces la preocupación, explicas lo que puedes resolver y acuerdas el siguiente paso.",
      },
    ],
    adaptation: [
      {
        classes: "Clase 1",
        title: "Diagnóstico con un mensaje real",
        detail:
          "Grabas una intervención que hayas dado o vayas a dar y defines qué debe recordar el público.",
      },
      {
        classes: "Clases 3 y 4",
        title: "Evidencia que se puede atribuir",
        detail:
          "Separas hechos de opiniones, citas fuentes verificables y usas historias de personas a quienes afecta la decisión.",
      },
      {
        classes: "Clases 5 y 6",
        title: "Discursos de 3 a 5 minutos",
        detail: "Estructuras aperturas y cierres que terminan en próximos pasos claros.",
      },
      {
        classes: "Clases 9 a 11",
        title: "Vocería, debate y medios",
        detail:
          "Simulas una rueda de prensa con preguntas difíciles y entrenas tus respuestas frente a la cámara.",
      },
      {
        classes: "Clase 12",
        title: "Intervención final",
        detail: "Presentas un mensaje público completo y lo comparas con tu diagnóstico.",
      },
    ],
    faq: [
      {
        question: "¿Para quién es este enfoque?",
        answer:
          "Para quien habla en nombre de una institución, organización o comunidad: servicio público, organizaciones de la sociedad civil, vocerías de empresas y liderazgos comunitarios.",
      },
      {
        question: "¿El curso toma alguna postura política?",
        answer:
          "No. Entrenas cómo argumentar con evidencia y respeto, sea cual sea tu postura; el curso evalúa la claridad y la solidez del mensaje, no la opinión.",
      },
      {
        question: "¿Sirve para preparar una vocería en crisis?",
        answer:
          "Entrenas los principios de vocería y simulas preguntas difíciles. Si la crisis ya está ocurriendo, conviene además un acompañamiento de comunicación estratégica como el que ofrece la agencia.",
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
      "Gana práctica para expresar tus ideas en conversaciones, entrevistas laborales y presentaciones cotidianas. 12 clases: autodidacta con tres sesiones individuales en vivo o mentoría personalizada por Zoom desde cualquier país o presencial en Guadalajara (Zona Providencia).",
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
    scenarios: [
      {
        title: "Participar en clase o en una junta",
        detail: "Levantas la mano y dices tu idea completa, en lugar de quedarte con ella.",
      },
      {
        title: "Una entrevista de trabajo o de beca",
        detail:
          "Hablas de tu experiencia con ejemplos concretos y respondes preguntas que no esperabas.",
      },
      {
        title: "Exponer un trabajo o un informe",
        detail: "Presentas sin leer, con una estructura que te ordena aunque sientas nervios.",
      },
      {
        title: "Un brindis o unas palabras en un evento familiar",
        detail: "Dos minutos con una historia, un agradecimiento y un cierre que emocione.",
      },
      {
        title: "Una videollamada o un video para redes",
        detail:
          "Hablas a la cámara con naturalidad, buena luz y un mensaje que se entiende a la primera.",
      },
      {
        title: "Dar una opinión distinta en una conversación",
        detail: "Dices lo que piensas con calma y respeto, sin guardar silencio ni subir el tono.",
      },
    ],
    adaptation: [
      {
        classes: "Clase 1",
        title: "Diagnóstico de lo que hoy evitas",
        detail: "Grabas una situación cotidiana que te cuesta y marcas tu punto de partida.",
      },
      {
        classes: "Clase 2",
        title: "Tu rutina contra los nervios",
        detail: "Respiración, una primera frase preparada y exposición gradual, a tu ritmo.",
      },
      {
        classes: "Clases 3 a 6",
        title: "Ideas claras y una historia propia",
        detail:
          "Aprendes a decir una idea central con una razón y un ejemplo, y a presentarte con una historia.",
      },
      {
        classes: "Clases 7 y 8",
        title: "Voz, mirada y pausas",
        detail: "Cambias las muletillas por pausas y ajustas tu postura y tu voz.",
      },
      {
        classes: "Clases 10 a 12",
        title: "Improvisar y cerrar el ciclo",
        detail:
          "Practicas preguntas de entrevista sin preparación y comparas tu discurso final con el de la primera clase.",
      },
    ],
    faq: [
      {
        question: "¿Necesito experiencia previa?",
        answer:
          "No. Empiezas desde tu nivel actual con un diagnóstico grabado y cada clase entrena una sola habilidad.",
      },
      {
        question: "¿Me sirve si la timidez me frena?",
        answer:
          "Sí. La práctica es gradual y tú eliges con qué situación empezar. Si el miedo a hablar te impide hacer tu vida diaria, te recomendamos acompañarlo con atención psicológica: el curso entrena comunicación, no sustituye una terapia.",
      },
      {
        question: "¿Puedo avanzar a mi ritmo?",
        answer:
          "Sí. En la modalidad autodidacta avanzas en el campus a tu ritmo y te conectas en vivo con tu maestro en las clases 1, 6 y 12.",
      },
    ],
  },
  {
    slug: "entrenamiento-continuo",
    kind: "program",
    label: "Entrenamiento Continuo · Club de Oratoria",
    title: "Club de Oratoria · Entrenamiento Continuo del Método Fernando Zea",
    description:
      "Club de Oratoria del Método Fernando Zea, abierto a cualquier persona: cuatro sesiones individuales en vivo al mes con tu maestro: improvisación, discursos preparados y evaluación con rúbrica. Pagas mes a mes y cancelas cuando quieras. Por Zoom o presencial en Guadalajara (Zona Providencia).",
    audience:
      "Cualquier persona que quiera practicar oratoria de forma constante, con retroalimentación personal cada semana: personas egresadas de la academia, profesionales que ya hablan en público y quieren pulir su estilo, o quien prefiere empezar con un mes de práctica.",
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
        title: "Plan a tu medida",
        detail:
          "Cada mes ajustamos el reto a lo que tienes enfrente: una presentación, una entrevista, un evento o un certamen.",
      },
      {
        title: "Evaluación mensual",
        detail:
          "En la última sesión del mes comparas tu avance con tu punto de partida y defines el siguiente reto.",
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

/** El curso por Zoom está abierto a hispanohablantes de cualquier país. */
const ONLINE_LOCATION = { "@type": "VirtualLocation", name: "Zoom y campus en línea" };

function courseOffers(url: string) {
  const offersIn = (currency: "mxn" | "usd") =>
    COURSE_MODALITIES.flatMap((mode) =>
      mode.plans.map((plan) => ({
        "@type": "Offer",
        name: mode.plans.length > 1 ? `${mode.title} · ${plan.title}` : mode.title,
        price: planTotal(plan, currency),
        priceCurrency: currency.toUpperCase(),
        priceValidUntil: PRICES_VALID_UNTIL,
        category:
          mode.id === "autodidacta"
            ? "Autodidacta con 3 sesiones individuales en vivo"
            : "Mentoría personalizada",
        availability: "https://schema.org/InStock",
        url,
      })),
    );
  const aggregate = (currency: "mxn" | "usd") => {
    const plans = offersIn(currency);
    const prices = plans.map(({ price }) => price);
    return {
      "@type": "AggregateOffer",
      priceCurrency: currency.toUpperCase(),
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: plans.length,
      offers: plans,
    };
  };
  return {
    offers: [aggregate("mxn"), aggregate("usd")],
    hasCourseInstance: COURSE_MODALITIES.map((mode) => ({
      "@type": "CourseInstance",
      name: mode.title,
      courseMode: mode.id === "presencial" ? "Onsite" : "Online",
      // Horas en vivo: 12 clases en mentoría, 3 en autodidacta.
      courseWorkload: `PT${((mode.id === "autodidacta" ? 3 : 12) * mode.minutes) / 60}H`,
      location: mode.id === "presencial" ? GUADALAJARA : ONLINE_LOCATION,
      instructor: { "@id": personId },
    })),
  };
}

function continuousOffers(url: string) {
  const plans = CONTINUOUS_MODALITIES.flatMap((mode) =>
    (["personalized"] as const).map((format) => mode.mxn[format]),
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
      location: mode.type === "online" ? ONLINE_LOCATION : GUADALAJARA,
      courseWorkload: "P1M",
    })),
  };
}
