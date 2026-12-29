/** Textos de la página de la Academia que también usan los datos estructurados y llms.txt. */
import { TRAJECTORY } from "./site-metrics";
import {
  AUTODIDACTA_MXN,
  AUTODIDACTA_USD,
  EXTRA_SESSION,
  ZOOM_PERSONAL_MXN,
  ZOOM_PERSONAL_USD,
  paymentAmount,
} from "./academy-pricing";

/** Plazo de acceso de cada curso (también en la sección de precios y en llms.txt). */
export const ACCESS_POLICY =
  "Tienes 3 meses para completar tus 12 clases, con al menos una clase por semana, y durante ese periodo usas el Coach Interactivo y el Simulador. Después tienes 3 meses más de acceso al campus para repasar: 6 meses en total desde tu primera clase. Si al terminar los 3 meses te quedan clases pendientes, las reprogramamos dentro de los 3 meses de repaso. Tu diploma con folio se puede verificar siempre.";

/** Reglas de reprogramación y reembolso (preguntas frecuentes y llms.txt). */
export const CLASS_POLICY =
  "Puedes reprogramar una clase en vivo si avisas con al menos 24 horas de anticipación; la reponemos en otro horario. Si avisas con menos tiempo o no te conectas, la clase se considera tomada. No hay reembolsos: lo que garantizamos es la reposición de las clases que reprogramas a tiempo.";

/** IVA y facturación. */
export const TAX_NOTE =
  "Los precios en pesos son más IVA. El impuesto, y en su caso las retenciones, se calculan en tu factura según factures como persona física o como persona moral; te damos el total exacto al confirmar tu inscripción.";

export const ACADEMY_PHILOSOPHY =
  "Desarrolla una comunicación auténtica, segura y convincente a través de un entrenamiento que transforma tu manera de expresarte.";
export const ACADEMY_MOTTO = "Pensar. Cuestionar. Comunicar.";

/** Descripción para buscadores: cursos, modalidad autodidacta y filosofía. */
export const ACADEMY_DESCRIPTION = `Cursos de oratoria y hablar en público en línea, por Zoom desde cualquier país, del Método Fernando Zea: Habla con Impacto, Conversaciones que Conectan, El Arte de Convencer, Comunica como Líder, Comunicación que Vende y La Voz de una Reina (oratoria para certámenes de belleza). Autodidacta con clases en vivo desde ${paymentAmount(AUTODIDACTA_MXN, "mxn")} MXN (${paymentAmount(AUTODIDACTA_USD, "usd")}) o mentoría personalizada. ${ACADEMY_MOTTO}`;

export const INSTRUCTOR = {
  name: "Fernando Zea",
  role: "Fundador de la Academia de Oratoria Fernando Zea",
  summary:
    "Coach de oratoria desde 2018. Prepara a reinas de belleza, emprendedores, empresarios y funcionarios públicos para comunicar con seguridad, claridad y autenticidad.",
  highlights: [
    {
      title: "Certámenes de belleza",
      detail:
        "Preparación de candidatas y candidatos rumbo a Miss Universe, Mexicana Universal, Miss Earth, Miss Jalisco, Teen Universe y Mr. Model.",
    },
    {
      title: "Radio, televisión y medios",
      detail: `Más de ${TRAJECTORY.liveBroadcasts} emisiones de radio en vivo en Grupo Radio Fórmula, donde condujo Capitaliza tu Talento, y experiencia en MVS Radio. Colaboraciones en TV Azteca, Telediario de Multimedios, Canal 13 y programas digitales, y participación con temas de comunicación en Mural de Grupo Reforma, Mundo Ejecutivo, Univisión, Newsweek y Yahoo.`,
    },
    {
      title: "Conferencista y maestro de ceremonias",
      detail:
        "Conferencias y conducción de eventos como Talent Land, Blockchain Land, el Premio Adolf Horn y AEM.",
    },
    {
      title: "Sector público",
      detail: "Coach en comunicación en la Secretaría de Desarrollo Económico.",
    },
    {
      title: "Empresas y liderazgo",
      detail:
        "Comunicación en empresas privadas y entrenamiento de líderes distribuidores de empresas multinivel.",
    },
  ],
  pageants: [
    "Miss Universe",
    "Mexicana Universal",
    "Miss Earth",
    "Miss Jalisco",
    "Teen Universe",
    "Mr. Model",
  ],
  media: ["Radio Fórmula", "MVS Radio"],
};

export const LEARNING_OUTCOMES = [
  "Hablar en público con seguridad y manejar los nervios con técnicas concretas.",
  "Construir un mensaje claro con una idea central, argumentos y ejemplos verificables.",
  "Estructurar cualquier intervención con una apertura que capte la atención y un cierre que se recuerde.",
  "Usar la voz, las pausas, la mirada y el lenguaje corporal con intención.",
  "Responder preguntas difíciles e improvisar sin perder el hilo.",
  "Comunicar con autenticidad en reuniones, entrevistas, cámara y escenarios.",
];

export const HOW_IT_WORKS = [
  {
    title: "Diagnóstico en vivo",
    detail:
      "En la clase 1 conoces el método, presentas tu punto de partida y defines tus metas de comunicación.",
  },
  {
    title: "Estudia y practica en el campus",
    detail:
      "Lecturas interactivas, fichas, ejercicios con respuesta guardada, prácticas orales y la Videoteca de Oratoria.",
  },
  {
    title: "Evaluación de avance",
    detail:
      "En la clase 6 presentas tu discurso en vivo y recibes retroalimentación concreta para la segunda mitad del curso.",
  },
  {
    title: "Discurso final",
    detail:
      "En la clase 12 presentas tu discurso final, lo comparas con tu diagnóstico y te llevas un plan para seguir mejorando.",
  },
];

export type IncludedGroup = "Aprendes" | "Practicas" | "Recibes retroalimentación";
export const INCLUDED_GROUPS: { title: IncludedGroup; intro: string }[] = [
  { title: "Aprendes", intro: "El método, a tu ritmo y en cualquier dispositivo." },
  { title: "Practicas", intro: "Herramientas para entrenar entre clase y clase." },
  {
    title: "Recibes retroalimentación",
    intro: "De tu maestro en vivo y del Coach Interactivo.",
  },
];

export const INCLUDED: { title: string; detail: string; group: IncludedGroup; soon?: boolean }[] = [
  {
    group: "Aprendes",
    title: "Campus interactivo",
    detail:
      "Las 12 clases con lecturas, ejercicios y respuestas que se guardan en tu cuenta. Disponible en computadora y celular.",
  },
  {
    group: "Aprendes",
    title: "Introducción, fichas y anexos",
    detail:
      "Material de consulta común a todos los cursos: fichas de técnica, guías y anexos de práctica.",
  },
  {
    group: "Aprendes",
    title: "Videoteca de Oratoria",
    detail:
      "Discursos reales con análisis profesional para observar técnicas y guardar tus reflexiones.",
  },
  {
    group: "Practicas",
    title: "Laboratorio de Retórica",
    detail:
      "56 recursos retóricos en 6 etapas, con ejemplos, dinámicas y un reto diario para usarlos en tus propios mensajes.",
  },
  {
    group: "Practicas",
    title: "Estudio de Voz",
    detail:
      "Ejercicios de voz con un reto de 21 días, dicción con trabalenguas por sonido y teleprompter para practicar tus discursos.",
  },
  {
    group: "Practicas",
    title: "Mi Repertorio",
    detail:
      "Guarda tus datos, frases e historias y tenlos listos para cualquier discurso, con práctica al azar.",
  },
  {
    group: "Recibes retroalimentación",
    title: "Clases en vivo con tu maestro",
    detail:
      "Autodidacta: sesiones individuales en las clases 1, 6 y 12, donde presentas tu discurso y recibes evaluación y guía. Mentoría: retroalimentación en cada una de las 12 clases.",
  },
  {
    group: "Recibes retroalimentación",
    title: "Coach Interactivo del Método Fernando Zea",
    detail:
      "Analiza tus prácticas orales grabadas: ritmo, pausas, muletillas, mensaje y estructura, para que llegues a cada clase con más preparación. Autodidacta: 12 análisis al mes; mentoría: 20.",
  },
  {
    group: "Recibes retroalimentación",
    title: "Examen final y diploma con folio",
    detail:
      "En la clase 12 presentas tu exposición final y recibes un dictamen con rúbrica, revisado por tu maestro. Al acreditar obtienes un diploma con folio y código QR verificable en fernandozea.com/verificar.",
  },
];

export const ACADEMY_FAQ = [
  {
    question: "¿Qué curso me conviene?",
    answer:
      "Si quieres perder el miedo y hablar en público con seguridad, empieza por Habla con Impacto. Si lo que más te cuesta es expresarte con las personas (decir que no, escuchar, dar retroalimentación o manejar conflictos), elige Conversaciones que Conectan. Si necesitas convencer con evidencia e historias, vender ideas o debatir, elige El Arte de Convencer. Si presentas resultados, propuestas o reuniones en tu trabajo, elige Comunica como Líder. Si necesitas vender tus productos, servicios o eventos, elige Comunicación que Vende. Si participas en certámenes de belleza, elige La Voz de una Reina. Todos tienen 12 clases, las mismas modalidades y el mismo tronco común.",
  },
  {
    question: "¿Necesito experiencia previa para tomar un curso?",
    answer:
      "No. Los cursos parten de un diagnóstico de tu punto de partida y avanzan paso a paso, tanto si nunca has hablado en público como si ya lo haces y quieres perfeccionarte.",
  },
  {
    question: "¿Qué diferencia hay entre la modalidad autodidacta y la mentoría personalizada?",
    answer: `En la modalidad autodidacta (${paymentAmount(AUTODIDACTA_MXN, "mxn")} MXN) avanzas a tu ritmo en el campus y tienes tres sesiones individuales en vivo con tu maestro, en las clases 1, 6 y 12. En la mentoría personalizada (${paymentAmount(ZOOM_PERSONAL_MXN, "mxn")} MXN por Zoom) las 12 clases son en vivo, contigo, con práctica y retroalimentación en cada sesión.`,
  },
  {
    question: "¿Los cursos son personalizados?",
    answer:
      "Sí. Todos los cursos son personalizados: en la mentoría las 12 clases son contigo, en el horario que acuerdes con tu maestro, y en la modalidad autodidacta tus tres clases en vivo (1, 6 y 12) son sesiones individuales. No esperas a que se llene un grupo: empiezas cuando tú decides.",
  },
  {
    question: "¿Hay descuento si nos inscribimos varias personas?",
    answer:
      "Sí. Si se inscriben juntas 2 personas, cada una paga 30 % menos que el personalizado; si son de 3 a 6 personas, cada una paga 50 % menos. Toman las 12 clases juntas, en el horario que acuerden, como su propio grupo. Para empresas o grupos de más de 6 personas preparamos una propuesta a la medida. Si son más de 6 personas o una empresa, preparamos una cotización especial.",
  },
  {
    question: "¿Qué pasa en las clases en vivo de la modalidad autodidacta?",
    answer:
      "En las clases 1, 6 y 12 tienes una sesión individual de 60 minutos por Zoom con Fernando Zea o con un instructor del método. En la clase 1 conoces la metodología y defines tus metas; en la 6 y en la 12 presentas tu discurso y recibes evaluación y guía sobre tu avance.",
  },
  {
    question: "¿Por cuánto tiempo tengo acceso a la plataforma?",
    answer: ACCESS_POLICY,
  },
  {
    question: "¿Puedo reprogramar una clase? ¿Hay reembolsos?",
    answer: CLASS_POLICY,
  },
  {
    question: "¿Puedo agregar sesiones en vivo a la modalidad autodidacta?",
    answer: `Sí. Además de tus tres sesiones individuales (clases 1, 6 y 12), puedes agregar las sesiones de 60 minutos que necesites por ${paymentAmount(EXTRA_SESSION.mxn, "mxn")} MXN más IVA (${paymentAmount(EXTRA_SESSION.usd, "usd")} si pagas en dólares) cada una. Las agendas con tu maestro dentro de tu periodo de acceso.`,
  },
  {
    question: "¿Cuánto dura cada clase?",
    answer:
      "Las clases por Zoom duran 60 minutos y las presenciales, que se imparten en la Zona Providencia de Guadalajara, Jalisco, México, duran 75 minutos.",
  },
  {
    question: "¿Dónde se imparten las clases presenciales?",
    answer:
      "La modalidad presencial se imparte únicamente en la Zona Providencia de Guadalajara, Jalisco, México. Desde cualquier otra ciudad o país puedes tomar el curso por Zoom, en modalidad autodidacta o en mentoría personalizada.",
  },
  {
    question: "¿Cómo se paga el curso?",
    answer:
      "Los precios publicados están vigentes hasta el 28 de febrero de 2027. Por Zoom, tanto en autodidacta como en mentoría, en 2 pagos: antes de la clase 1 y antes de la clase 6; cada bloque de clases se habilita al cubrir su pago. En la modalidad presencial puedes pagar en 3 parcialidades sin recargos, antes de las clases 1, 4 y 8. También puedes pagar el curso completo.",
  },
  {
    question: "¿Puedo tomar el curso desde fuera de México?",
    answer: `Sí. Las modalidades por Zoom se toman desde cualquier país, incluido Estados Unidos, y pagas en dólares estadounidenses mediante PayPal o ARQ: autodidacta con sesiones individuales en vivo ${paymentAmount(AUTODIDACTA_USD, "usd")} y mentoría personalizada por Zoom ${paymentAmount(ZOOM_PERSONAL_USD, "usd")} por el curso completo, en 2 pagos; en pareja o en grupo, con 30 % o 50 % menos por persona. Los precios en dólares ya incluyen la comisión por el cobro internacional.`,
  },
  {
    question: "¿Qué es la Videoteca de Oratoria?",
    answer:
      "Es una biblioteca de discursos reales dentro del campus, cada uno con un análisis profesional de la academia. Todas las personas inscritas en cualquier curso de la academia pueden verlo, marcar favoritos y guardar reflexiones.",
  },
  {
    question: "¿Tienen precios para empresas o grupos?",
    answer:
      "Sí. Para empresas, instituciones y grupos grandes diseñamos programas con precios especiales, fechas y contenidos adaptados a sus objetivos de comunicación. Escríbenos para preparar una propuesta.",
  },
  {
    question: "¿Emiten factura?",
    answer:
      "Sí. Los pagos en México se realizan por transferencia en pesos mexicanos y se emiten comprobantes fiscales conforme a la normativa aplicable. " +
      TAX_NOTE,
  },
  {
    question: "¿Qué hago al terminar un curso?",
    answer:
      "Puedes seguir practicando en el Club de Oratoria del Entrenamiento Continuo: cuatro sesiones individuales en vivo por mensualidad con improvisación, discursos preparados y evaluación. También puedes tomar otro curso de la academia: Habla con Impacto, Conversaciones que Conectan, El Arte de Convencer, Comunica como Líder y Comunicación que Vende se complementan.",
  },
  {
    question: "¿Puedo entrar al Club de Oratoria sin haber tomado un curso?",
    answer:
      "Sí. El Club de Oratoria (Entrenamiento Continuo) está abierto a cualquier persona que quiera practicar cada semana con su maestro, en sesiones individuales. Pagas mes a mes y cancelas cuando quieras, sin contratos. Si lo que buscas es aprender el método completo desde la base, te conviene un curso de 12 clases: incluye el campus, los ejercicios y la evaluación, y el precio por clase es menor.",
  },
];
