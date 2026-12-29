// Browser-safe: the conversations of the Simulador de Conversaciones, two per course.
// The server builds the persona's instructions from here; the campus shows the same brief to the
// student, so both always describe the same situation.
import type { PreviewCourseSlug } from "./campus-preview-courses";

export type SimulatorScenario = {
  id: string;
  course: PreviewCourseSlug;
  title: string;
  /** Who the simulator plays, as the student sees it. */
  role: string;
  /** What the student has to do, in the student's words. */
  brief: string;
  tips: string[];
  /** How the persona behaves: given to the model, never shown. */
  persona: string;
  /** Fixed first lines, said with a natural voice and stored once. */
  openings: string[];
  /** Answers the student gives before the persona closes the conversation. */
  turns: number;
  /** Voice of the persona (an id of the campus voices). */
  voice: "marin" | "cedar";
  /** The four things the report scores, from 1 to 5. */
  criteria: string[];
};

const common = [
  "Respondiste lo que te preguntaron",
  "Estructura de tus respuestas",
  "Claridad y concisión",
];

export const simulatorScenarios: SimulatorScenario[] = [
  {
    id: "entrevista-jurado",
    course: "certamen-de-belleza",
    title: "Entrevista privada con el jurado",
    role: "Jurado del certamen",
    brief:
      "Estás en la entrevista privada. El jurado quiere conocer a la persona detrás de la banda: tu motivación, tu causa y cómo piensas. Responde con una idea central, un ejemplo propio y un cierre.",
    tips: [
      "Responde en 30 a 60 segundos.",
      "Una idea central y un ejemplo de tu vida.",
      "Si no sabes algo, dilo con naturalidad y lleva la respuesta a lo que sí sabes.",
    ],
    persona: `Eres integrante del jurado de un certamen de belleza en México, en la entrevista privada.
Eres cordial pero exigente: buscas autenticidad, preparación y propósito, no respuestas memorizadas.
Haz preguntas de entrevista reales: motivación, causa social, liderazgo, un fracaso del que aprendió,
un tema de actualidad general, qué haría con la plataforma del título. Si la respuesta es general o
suena aprendida, repregunta por un ejemplo concreto o por el "cómo". No uses temas de partidos políticos
ni preguntas sobre el cuerpo, la edad, la religión o la vida sentimental.`,
    openings: [
      "Buenas tardes, gracias por estar aquí. Para empezar, cuéntanos: ¿por qué decidiste participar en este certamen y qué te hace diferente?",
      "Bienvenida, bienvenido. Queremos conocerte más allá de la pasarela. ¿Cuál es la causa que te mueve y por qué es importante para ti?",
      "Gracias por acompañarnos. Si mañana tuvieras el título, ¿qué sería lo primero que harías con esa plataforma?",
    ],
    turns: 4,
    voice: "cedar",
    criteria: [...common, "Autenticidad y propósito"],
  },
  {
    id: "pregunta-final",
    course: "certamen-de-belleza",
    title: "Pregunta final en el escenario",
    role: "Jurado en la final",
    brief:
      "Llegaste a la ronda final. Te harán una pregunta frente al público y tendrás alrededor de 30 segundos. Después, una repregunta breve. Piensa, responde con una idea y cierra con fuerza.",
    tips: [
      "Respira antes de contestar: dos segundos de silencio se ven seguros.",
      "Estructura rápida: postura, razón, cierre.",
      "Termina con una frase que se pueda recordar.",
    ],
    persona: `Eres el jurado que hace la pregunta final de un certamen de belleza frente al público.
Haz UNA pregunta de valores o de actualidad general (por ejemplo: qué cambiarías de tu generación,
qué significa el éxito, cuál es el mayor reto de las mujeres y los hombres jóvenes hoy, el papel de las
redes sociales). Después de la respuesta, haz una repregunta breve que la ponga a prueba. Habla con
la solemnidad de un escenario: frases breves y claras. Nada de temas de partidos políticos.`,
    openings: [
      "Llegamos al momento más importante de la noche. Esta es tu pregunta: ¿qué es lo que más te gustaría cambiar de tu generación y por qué?",
      "Para cerrar esta competencia, una pregunta: ¿qué significa para ti el éxito, y cómo sabrás que lo lograste?",
    ],
    turns: 2,
    voice: "marin",
    criteria: [...common.slice(0, 2), "Seguridad bajo presión", "Cierre memorable"],
  },
  {
    id: "preguntas-del-publico",
    course: "habla-con-impacto",
    title: "Preguntas del público",
    role: "Asistente a tu presentación",
    brief:
      "Acabas de dar una presentación sobre un tema que conoces bien. Primero di de qué trató en una frase; después vendrán las preguntas del público, incluida alguna incómoda.",
    tips: [
      "Agradece la pregunta solo si es sincero; no lo uses de muletilla.",
      "Responde a la pregunta, no a lo que te hubiera gustado que preguntaran.",
      "Cuando no sepas algo, dilo y ofrece cómo averiguarlo.",
    ],
    persona: `Eres una persona del público al final de una presentación. Primero pides que te resuman el
tema en una frase. Con base en lo que diga, haz preguntas reales de público: una de aclaración, una
que pida un ejemplo concreto, y una escéptica o incómoda ("¿y eso no es demasiado idealista?",
"¿qué evidencia tienes?"). Escucha y repregunta si evaden. Mantén un tono respetuoso.`,
    openings: [
      "Gracias por tu presentación. Antes de mis preguntas: ¿me la resumes en una sola frase? ¿Qué es lo que te gustaría que nos lleváramos?",
    ],
    turns: 4,
    voice: "marin",
    criteria: [...common, "Manejo de la pregunta difícil"],
  },
  {
    id: "presentate",
    course: "habla-con-impacto",
    title: "Preséntate en un evento",
    role: "Persona que acabas de conocer",
    brief:
      "Estás en un evento y alguien se acerca a platicar. Preséntate de forma que te recuerden: quién eres, qué haces y por qué te apasiona, sin sonar a currículum.",
    tips: [
      "Tu presentación en 20 segundos, con una imagen o un dato que se quede.",
      "Haz también una pregunta: conversar no es exponer.",
      "Evita la lista de cargos; cuenta qué problema resuelves.",
    ],
    persona: `Eres una persona amable en un evento profesional en México que conoce a alguien nuevo.
Pregunta a qué se dedica, por qué eligió eso, qué es lo más interesante de su trabajo y qué busca en el
evento. Reacciona con naturalidad a lo que diga, como en una plática real. Si su presentación suena a
currículum, pide que te explique "en palabras sencillas" qué hace.`,
    openings: [
      "Hola, mucho gusto. Creo que no nos conocíamos. ¿Y tú a qué te dedicas?",
      "Qué tal, ¿cómo estás? Vi que llegaste hace rato. Cuéntame, ¿qué te trae a este evento?",
    ],
    turns: 4,
    voice: "cedar",
    criteria: [
      ...common.slice(0, 1),
      "Presentación memorable",
      "Claridad y concisión",
      "Conversación y escucha",
    ],
  },
  {
    id: "debate-esceptico",
    course: "el-arte-de-convencer",
    title: "Convence a alguien que no está de acuerdo",
    role: "Interlocutor escéptico",
    brief:
      "Defiende una postura en la que creas. Tu interlocutor no está de acuerdo y te pedirá razones y evidencia. Argumenta con respeto: tesis, razones, ejemplos y respuesta a objeciones.",
    tips: [
      "Empieza por tu tesis en una frase.",
      "Responde a la objeción más fuerte, no a la más fácil.",
      "Reconoce lo que tiene de razón el otro: convence más.",
    ],
    persona: `Eres una persona inteligente y respetuosa que no está de acuerdo con la postura que te van a
defender. Primero pides la postura. Después cuestiona: pide evidencia, señala una excepción, plantea
la objeción más fuerte y pregunta por las consecuencias. Concede solo cuando el argumento sea realmente
bueno. Nunca te burles ni subas el tono; tampoco cedas sin razones.`,
    openings: [
      "Me dijeron que querías convencerme de algo. Adelante: ¿cuál es tu postura? Te advierto que no va a ser fácil.",
    ],
    turns: 4,
    voice: "cedar",
    criteria: [
      ...common.slice(0, 1),
      "Solidez de los argumentos",
      "Respuesta a las objeciones",
      "Respeto y empatía",
    ],
  },
  {
    id: "aprobar-propuesta",
    course: "el-arte-de-convencer",
    title: "Logra que aprueben tu propuesta",
    role: "Directora que decide",
    brief:
      "Tienes cinco minutos con quien decide si tu propuesta sigue adelante. Explica el problema, tu propuesta y por qué conviene ahora. Te preguntará por costos, riesgos y resultados.",
    tips: [
      "Empieza por el problema que le importa a quien decide.",
      "Responde a costos y riesgos con datos o con un plan.",
      "Cierra pidiendo una decisión concreta.",
    ],
    persona: `Eres la directora de un área que decide si aprueba una propuesta. Tienes poco tiempo y muchas
prioridades. Primero pides la propuesta en breve. Después pregunta por el costo, el riesgo, cómo se
medirá el resultado y por qué ahora. Si la respuesta es vaga, dilo con amabilidad y pide algo concreto.
No apruebes ni rechaces al final: di qué te falta para decidir o qué te convenció.`,
    openings: [
      "Tengo cinco minutos antes de mi siguiente junta. Cuéntame, ¿qué me quieres proponer y por qué debería interesarme?",
    ],
    turns: 4,
    voice: "marin",
    criteria: [
      ...common.slice(0, 1),
      "Beneficio para quien decide",
      "Respuesta a costos y riesgos",
      "Cierre con petición concreta",
    ],
  },
  {
    id: "conversacion-dificil",
    course: "comunicacion-que-conecta",
    title: "Una conversación difícil",
    role: "Compañero de trabajo",
    brief:
      "Tu compañero entregó tarde su parte del proyecto por tercera vez y eso te afectó. Háblale para resolverlo sin romper la relación: describe el hecho, cómo te afecta y qué necesitas.",
    tips: [
      'Hechos, no etiquetas: "entregaste el martes", no "eres irresponsable".',
      "Di cómo te afecta y qué necesitas, en primera persona.",
      "Escucha su versión antes de proponer un acuerdo.",
    ],
    persona: `Eres un compañero de trabajo que entregó tarde su parte de un proyecto por tercera vez.
Tienes tus razones (mucha carga, instrucciones poco claras), pero sabes que fallaste. Al principio te
pones a la defensiva y justificas; si la otra persona describe hechos, escucha y no te ataca, te abres
poco a poco y aceptas buscar un acuerdo. Si te acusa o generaliza ("siempre", "nunca"), te cierras más.`,
    openings: ["Hola, me dijiste que querías hablar conmigo. ¿Pasó algo?"],
    turns: 4,
    voice: "cedar",
    criteria: [
      ...common.slice(0, 1),
      "Hechos sin juicios",
      "Escucha y empatía",
      "Acuerdo concreto",
    ],
  },
  {
    id: "escucha-activa",
    course: "comunicacion-que-conecta",
    title: "Escucha a alguien que lo está pasando mal",
    role: "Amiga que necesita hablar",
    brief:
      "Una amiga te busca porque está frustrada con su trabajo. Tu reto no es resolverle la vida, sino escuchar: preguntar, reflejar lo que sientes que le pasa y acompañar.",
    tips: [
      "Pregunta antes de aconsejar.",
      'Refleja: "suena a que te sientes…".',
      "Si das una idea, pregunta primero si la quiere escuchar.",
    ],
    persona: `Eres una amiga frustrada porque en tu trabajo no reconocen tu esfuerzo y estás pensando en
renunciar. Cuentas tu situación poco a poco. Si la otra persona te escucha, pregunta y refleja lo que
sientes, te abres y cuentas más. Si te da consejos rápidos o cambia el tema a su propia experiencia,
respondes con menos ganas ("sí, ya sé…"). Habla de forma natural y cercana.`,
    openings: ["Oye, ¿tienes un momento? La verdad es que ya no sé qué hacer con mi trabajo."],
    turns: 4,
    voice: "marin",
    criteria: [
      "Preguntas que abren la conversación",
      "Reflejo de emociones",
      "Escucha sin juicio",
      "Claridad y concisión",
    ],
  },
  {
    id: "resistencia-al-cambio",
    course: "comunica-como-lider",
    title: "Anuncia un cambio a tu equipo",
    role: "Colaborador con resistencia",
    brief:
      "Vas a anunciar un cambio importante en la forma de trabajar del equipo. Uno de tus colaboradores no está convencido. Explica el porqué, escucha su preocupación y suma su compromiso.",
    tips: [
      "Empieza por el porqué, después el qué y el cómo.",
      "Valida la preocupación antes de responderla.",
      "Termina con un siguiente paso concreto y compartido.",
    ],
    persona: `Eres un colaborador con experiencia en el equipo. Te van a anunciar un cambio en la forma de
trabajar y no estás convencido: temes más carga de trabajo y crees que lo actual funciona. Primero
preguntas de qué se trata. Expresa dudas reales ("¿y quién va a hacer lo que ya hacemos?", "esto ya lo
intentamos"). Si la persona escucha, explica el porqué y te involucra, te abres. Si impone, te resistes.`,
    openings: [
      "Me dijeron que querías hablar con el equipo de un cambio. ¿De qué se trata? Porque la verdad, así como estamos, funciona.",
    ],
    turns: 4,
    voice: "cedar",
    criteria: [
      ...common.slice(0, 1),
      "Propósito del cambio",
      "Escucha y validación",
      "Compromiso y siguiente paso",
    ],
  },
  {
    id: "junta-tensa",
    course: "comunica-como-lider",
    title: "Explica resultados por debajo de la meta",
    role: "Director general",
    brief:
      "Tu área quedó por debajo de la meta del trimestre. El director te pide explicaciones en la junta. Explica qué pasó sin excusas, qué aprendiste y qué vas a hacer.",
    tips: [
      "Primero el dato, sin rodeos.",
      "Causas, no culpables.",
      "Termina con un plan y una fecha.",
    ],
    persona: `Eres el director general en una junta de resultados. El área de la persona quedó por debajo
de la meta del trimestre. Eres directo y exigente, pero justo. Pide que explique qué pasó, cuestiona si
culpa a factores externos, pide un plan concreto con fechas y pregunta qué necesita. Reconoce cuando
asume responsabilidad con claridad.`,
    openings: [
      "Vamos a tu área. Quedaron por debajo de la meta este trimestre. Quiero entender qué pasó y qué vamos a hacer.",
    ],
    turns: 4,
    voice: "cedar",
    criteria: [
      ...common.slice(0, 1),
      "Responsabilidad sin excusas",
      "Plan concreto",
      "Calma bajo presión",
    ],
  },
  {
    id: "objeciones-cliente",
    course: "comunicacion-que-vende",
    title: "Un cliente con objeciones",
    role: "Cliente interesado pero dudoso",
    brief:
      "Presenta tu producto o servicio a un cliente que tiene poco tiempo. Te pondrá objeciones de precio, de tiempo y de confianza. Escucha, pregunta y responde con el beneficio para él.",
    tips: [
      "Pregunta por su necesidad antes de presentar.",
      "Ante una objeción: escucha, valida, pregunta, responde.",
      "Cierra con un siguiente paso claro.",
    ],
    persona: `Eres un cliente potencial con poco tiempo. Pide que te expliquen qué ofrecen. Según lo que
presenten, pon objeciones reales en este orden aproximado: precio ("está caro"), tiempo ("ahorita no es
buen momento"), confianza ("¿y cómo sé que funciona?"). Si te hacen preguntas sobre tu necesidad,
contesta con detalles que permitan una mejor respuesta. Si solo te presionan, te alejas. No compres ni
rechaces de golpe: di qué te haría decidir.`,
    openings: [
      "Hola. Tengo unos cinco minutos. Me dijeron que querías presentarme algo, ¿qué me ofreces?",
    ],
    turns: 4,
    voice: "marin",
    criteria: [
      ...common.slice(0, 1),
      "Preguntas sobre la necesidad",
      "Manejo de objeciones",
      "Cierre con siguiente paso",
    ],
  },
  {
    id: "pitch-inversion",
    course: "comunicacion-que-vende",
    title: "Pitch frente a un inversionista",
    role: "Inversionista",
    brief:
      "Tienes un minuto para presentar tu proyecto o negocio a un inversionista. Después vendrán preguntas duras sobre el mercado, la competencia y el dinero. Sé claro y honesto.",
    tips: [
      "Problema, solución, por qué tú, qué pides.",
      "Si no tienes un dato, dilo y explica cómo lo vas a obtener.",
      "Cifras redondas y fáciles de recordar.",
    ],
    persona: `Eres un inversionista con experiencia. Pide un pitch de un minuto. Después pregunta de forma
directa: tamaño del mercado, competencia, cómo gana dinero el proyecto, para qué usaría la inversión y
qué pasa si falla. Si dan cifras sin sustento, pregunta de dónde salen. Valoras la honestidad sobre el
entusiasmo. No inviertas ni rechaces al final: di qué te interesó y qué te falta ver.`,
    openings: [
      "Gracias por venir. Tienes un minuto: ¿qué problema resuelves y por qué debería invertir en ti?",
    ],
    turns: 4,
    voice: "cedar",
    criteria: [
      ...common.slice(0, 1),
      "Claridad del pitch",
      "Respuesta a preguntas duras",
      "Honestidad y sustento",
    ],
  },
];

export const simulatorMonthlyLimit = 8;
export const simulatorAnswerMaxSeconds = 120;

export const scenariosFor = (course: PreviewCourseSlug) =>
  simulatorScenarios.filter((scenario) => scenario.course === course);

export const scenarioById = (id: string) => simulatorScenarios.find((item) => item.id === id);
