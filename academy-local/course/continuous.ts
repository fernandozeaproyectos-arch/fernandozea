import {
  continuousUnit,
  type ContinuousCourse,
  type ContinuousSlide,
} from "../../src/lib/continuous-program";
import type { GuidedField, GuidedSlide } from "../../src/components/campus/types";

const day = 86_400_000;
const fields = (...labels: string[]): GuidedField[] =>
  labels.map((label, i) => ({ id: String(i + 1), label }));
const resources = {
  preguntas: [
    "Banco de preguntas",
    "Trabajo · ¿Qué propones cambiar y cómo medirías si mejora?\nEstudio · ¿Cómo explicarías este tema a quien lo oye por primera vez?\nComunidad · ¿Qué necesidad atenderías primero y por qué?\nEntrevista · ¿Qué aprendiste de una decisión difícil?\nVida cotidiana · ¿Qué hábito recomendarías y qué límite tiene?\nEn inicial, responde con una razón. En intermedio, añade un ejemplo. En avanzado, pide una objeción o un cambio de audiencia.",
  ],
  agilidad: [
    "Juegos de agilidad",
    "Asociación · Une «reunión» y «puente» en una frase.\nPreguntas relámpago · Explica en 15 segundos por qué una idea te parece útil y amplía en 45.\nTres palabras · Conecta «equipo», «reloj» y «libreta» en una historia con cierre.",
  ],
  bitacora: [
    "Bitácora",
    "Anota tu situación, la variante elegida, la duración de la toma, un acierto verificable y un ajuste concreto. Cuando repitas, registra qué efecto tuvo.",
  ],
  fuentes: [
    "Fuentes y estadísticas",
    "Verifica el documento original. Registra cifra, autor o institución, enlace, año, población, significado y cómo citarás la fuente en voz alta.",
  ],
} as const;
type Resource = keyof typeof resources;
function withResource(slide: GuidedSlide, key: Resource): GuidedSlide {
  const [label, text] = resources[key];
  return { ...slide, references: [{ unit: key, label }], referenceExcerpts: { [key]: text } };
}

const rotations = [
  {
    title: "Claridad e impacto",
    result: "Una presentación que puedas usar en una situación real y dos avances observables.",
    weeks: [
      [
        "Aclara el mensaje que quieres dejar",
        "Elige algo que debas explicar en una reunión, entrevista o clase.",
        "Escucha qué entendió tu interlocutor y compara su resumen con tu intención.",
        "Graba una primera toma, pide un resumen en una frase y repite con una apertura más clara.",
      ],
      [
        "Abre con un recurso de impacto",
        "Escribe cinco aperturas para tu mismo mensaje.",
        "Compara cómo cambia la atención con una frase, una historia, un dato, un ejemplo o analogía y una pregunta.",
        "Ensaya y graba dos aperturas. Decide cuál funciona mejor para tu público. Si citas una cifra, comprueba su fuente.",
      ],
      [
        "Adapta tu idea sin perderla",
        "Elige dos públicos, uno que conoce el tema y otro que lo descubre.",
        "Una explicación a tu equipo puede empezar por la decisión, mientras una audiencia nueva necesita contexto.",
        "Graba una versión para cada público con distinta duración. Señala qué parte del mensaje mantuviste y por qué.",
      ],
      [
        "Presenta, responde y revisa",
        "Prepara una presentación que puedas usar esta semana.",
        "Conserva tu idea central en la repregunta. Puedes empezar diciendo «Sí, y el motivo principal es…».",
        "Presenta la versión final, responde una repregunta inédita y compárala con tu primera toma.",
      ],
    ],
  },
  {
    title: "Voz, cuerpo y presencia",
    result: "Dos versiones comparables con un ajuste audible y otro visible.",
    weeks: [
      [
        "Observa tu punto de partida",
        "Identifica cómo se oyen tu ritmo, respiración y muletillas.",
        "Marca la primera pausa y describe lo que oyes.",
        "Graba un mensaje breve y anota en qué momento se acelera tu voz.",
      ],
      [
        "Afina la voz",
        "Entrena articulación, proyección y pausas.",
        "Lee una frase despacio. Repite articulando sin forzar la garganta.",
        "Repite el mismo mensaje cambiando solo un elemento audible.",
      ],
      [
        "Revisa la expresión",
        "Observa mirada, postura y gestos.",
        "Silencia el video al revisar si tus gestos acompañan la idea.",
        "Elige un ajuste corporal, graba otra toma y compáralas sin audio.",
      ],
      [
        "Lleva el mensaje al público",
        "Adapta tu presencia al medio.",
        "En la cámara mira al lente. En un grupo distribuye la mirada.",
        "Presenta el mismo mensaje frente a cámara y ante un grupo real o simulado.",
      ],
    ],
  },
  {
    title: "Improvisación y preguntas difíciles",
    result: "Una respuesta improvisada con postura, sustento y cierre.",
    weeks: [
      [
        "Ordena una respuesta",
        "Responde con idea central, razón y cierre.",
        "Abre con «Mi postura es… porque…» y cierra con una acción.",
        "Usa una tarjeta del banco y responde en voz alta.",
      ],
      [
        "Recorta con intención",
        "Conserva la razón principal al reducir el tiempo.",
        "Quita contexto repetido antes de recortar el argumento.",
        "Practica en 60, 45 y 30 segundos. Compara lo que conservaste.",
      ],
      [
        "Escucha la objeción",
        "Distingue una pregunta ambigua de una objeción concreta.",
        "Prueba «¿Te refieres al costo o al tiempo?» antes de responder.",
        "Pide una aclaración, atiende una objeción y responde una repregunta.",
      ],
      [
        "Improvisa una entrevista",
        "Responde una pregunta nueva con postura clara.",
        "Escucha la pregunta completa antes de decidir el argumento.",
        "Simula una entrevista y revisa si cerraste la respuesta a tiempo.",
      ],
    ],
  },
  {
    title: "Historias, datos y propuestas",
    result: "Una propuesta breve con un recurso pertinente y una fuente registrada.",
    weeks: [
      [
        "Cuenta una historia breve",
        "Conecta una experiencia con una idea.",
        "Distingue situación, aprendizaje y relación con tu propuesta.",
        "Cuenta una historia de trabajo, estudio o comunidad con un cierre aplicable.",
      ],
      [
        "Comprueba tu dato",
        "Explica a quién se refiere la cifra y qué significa.",
        "Revisa año, población y límites antes de generalizar.",
        "Completa la ficha de fuente y cita el dato en una frase.",
      ],
      [
        "Compara historia y dato",
        "Elige el recurso que ayude más a tu audiencia.",
        "Una audiencia nueva puede necesitar una escena antes de una cifra.",
        "Graba las dos versiones y adapta el recurso a ambos públicos.",
      ],
      [
        "Defiende tu propuesta",
        "Sustenta una petición con un recurso pertinente.",
        "Menciona qué evidencia tienes y qué falta verificar.",
        "Presenta tu propuesta y responde una pregunta sobre su sustento.",
      ],
    ],
  },
  {
    title: "Escucha, pensamiento crítico y debate",
    result: "Una intervención argumentada que demuestra escucha, criterio y respeto.",
    weeks: [
      [
        "Reformula antes de responder",
        "Expresa con respeto la postura de otra persona.",
        "Pregunta «¿Entendí bien que tu principal preocupación es…?»",
        "Resume la postura y confirma qué entendiste antes de argumentar.",
      ],
      [
        "Distingue evidencia y opinión",
        "Separa hechos, interpretaciones, supuestos y sesgos.",
        "Una experiencia propia puede motivar una hipótesis sin demostrar una tendencia.",
        "Clasifica cuatro afirmaciones y explica qué verificarías.",
      ],
      [
        "Defiende tu postura con criterio",
        "Explica qué evidencia te haría reconsiderarla.",
        "Nombra una condición medible para cambiar de opinión.",
        "Sostén tu postura y escucha un contraejemplo antes de responder.",
      ],
      [
        "Conversa en desacuerdo",
        "Responde a la postura que escuchaste.",
        "Reconoce un punto válido antes de presentar tu razón.",
        "Simula una conversación con desacuerdo y propón un siguiente paso.",
      ],
    ],
  },
  {
    title: "Comunicación para distintos públicos y medios",
    result: "Dos piezas para medios distintos y una intervención en vivo o simulada.",
    weeks: [
      [
        "Cambia de audiencia",
        "Adapta una idea a una persona, un grupo y un auditorio.",
        "Usa un detalle personal, una pregunta grupal o una idea de alto alcance según el caso.",
        "Presenta la misma idea en los tres contextos.",
      ],
      [
        "Adapta tu voz y presencia",
        "Practica la entrada y adapta un mensaje a radio y televisión.",
        "En radio describe lo esencial. En televisión apóyate en la mirada y los gestos.",
        "Graba las dos versiones con una apertura distinta.",
      ],
      [
        "Ensaya un directo y un reel",
        "Ajusta estructura y naturalidad para redes.",
        "En directo deja espacio para una pregunta. En el reel abre con lo esencial.",
        "Simula las dos piezas y revisa qué cambiaste en ritmo y cierre.",
      ],
      [
        "Presenta tu versión final",
        "Justifica tus decisiones de comunicación.",
        "Nombra el cambio de público que explica tu cambio de tono.",
        "Presenta dos piezas y una versión en vivo. Explica los ajustes realizados.",
      ],
    ],
  },
] as const;

function sessionSlides(
  cycle: number,
  week: number,
  id: string,
  program: string,
): ContinuousSlide[] {
  const [title, objective, example, exercise] = rotations[cycle].weeks[week];
  const isFirstCycle = cycle === 0;
  const recordingLabels =
    week === 0
      ? ["Primera toma", "Repetición"]
      : week === 1 && isFirstCycle
        ? ["Apertura A", "Apertura B"]
        : week === 2 && isFirstCycle
          ? ["Público 1", "Público 2"]
          : ["Versión final", "Repetición"];
  const variants = [
    {
      id: "practica-inicial",
      title: "Inicial",
      text: "Apóyate en la demostración. Usa la plantilla «Mi idea es… porque… Te propongo…». Lee tus notas durante la primera toma y cambia una sola cosa al repetir.",
      preparation: 45,
      recording: { takes: recordingLabels, goal: [30, 45] },
      fields: fields("Tu apertura, razón y cierre", "¿Qué cambiaste al repetir?"),
    },
    {
      id: "practica-intermedio",
      title: "Intermedio",
      text: "Prepara tres palabras clave. Adapta la intervención a tu público y apoya tu idea con una razón o un ejemplo. Pide a tu pareja una repregunta o saca una tarjeta al azar.",
      preparation: 25,
      recording: { takes: recordingLabels, goal: [60, 90] },
      fields: fields("Público, razón y ejemplo", "Tu respuesta a la repregunta"),
    },
    {
      id: "practica-avanzado",
      title: "Avanzado",
      text: "Prepara una postura y una prueba en 10 segundos. Pide una objeción inédita o un cambio de público. Responde sin leer y cierra con una petición clara dentro del tiempo.",
      preparation: 10,
      recording: { takes: recordingLabels, goal: [60, 90] },
      fields: fields("Postura y sustento", "Objeción o cambio de público y cómo lo atendiste"),
    },
  ] satisfies [GuidedSlide, GuidedSlide, GuidedSlide];
  const clarityFeedback = [
    "Pide que resuman tu mensaje sin ayuda. Una apertura funcionó si el resumen conserva tu idea y la acción que propones.",
    "Pide que digan qué idea recuerdan de cada apertura. Evalúa si el recurso les ayudó a entender el mensaje y si una cifra quedó atribuida a su fuente.",
    "Pide que identifiquen qué cambió para cada público y qué idea siguió intacta. Anota cuánto duró cada versión.",
    "Pide que identifiquen tu idea, su sustento y la acción de cierre. En la repregunta, observa si respondiste directamente y volviste al punto.",
  ];
  const sessions: ContinuousSlide[] = [
    {
      id: "activacion",
      title: week === 0 ? "Tu objetivo para este ciclo" : "Entra en calor",
      text:
        week === 0
          ? "Puedes incorporarte a cualquier ciclo. Cada mes tiene cuatro sesiones. Elige una situación real y anota una meta observable, por ejemplo «Explicar mi propuesta en un minuto y cerrar con una petición clara». Si tienes una grabación anterior, úsala como referencia. La primera práctica te ayuda a elegir por dónde empezar. Aplica «Pensar. Cuestionar. Comunicar.» con conocimiento, pensamiento crítico, autoconocimiento, entrenamiento, impacto y evolución."
          : "En 45 segundos explica qué trabajaste la semana anterior. En pareja, escucha y pide un resumen. Si practicas a solas, dilo a cámara o elige una tarjeta.",
      fields: week === 0 ? fields("Situación real", "Tu meta observable") : undefined,
    },
    withResource(
      { id: "demostracion", title: "Observa una demostración", text: example },
      "agilidad",
    ),
    {
      id: "preparacion",
      title: "Prepara tu intervención",
      text: objective,
      fields: fields(
        ...(isFirstCycle && week === 1
          ? ["Frase", "Historia", "Dato o estadística", "Ejemplo o analogía", "Pregunta"]
          : ["Idea que quieres dejar", "Razón o evidencia", "Petición o cierre"]),
      ),
    },
    {
      id: "practica",
      title,
      text: exercise,
      variants: [
        withResource(variants[0], "preguntas"),
        withResource(variants[1], "preguntas"),
        withResource(variants[2], "preguntas"),
      ],
    },
    withResource(
      {
        id: "bitacora",
        title: "Registra tu práctica",
        text: `${isFirstCycle ? clarityFeedback[week] : "Pide a tu pareja o trío un ejemplo observable del objetivo de hoy."} Si practicas a solas, localiza en la grabación el momento que respalda tu observación.`,
        fields: fields(
          "Situación",
          "Variante elegida",
          "Toma o duración",
          "Acierto observable",
          "Ajuste concreto",
          "Resultado de la repetición",
        ),
      },
      "bitacora",
    ),
  ];
  if ((cycle === 0 && week === 1) || (cycle === 3 && week >= 1)) {
    sessions.splice(
      3,
      0,
      withResource(
        {
          id: "fuentes",
          title: "Verifica tu fuente",
          text: "Si utilizas una cifra, comprueba el documento original antes de citarla.",
          fields: [
            ...fields(
              "Cifra",
              "Fuente",
              "Año",
              "Población",
              "Significado",
              "Cómo lo citarás en voz alta",
            ),
            { id: "enlace", label: "Enlace", type: "url" },
          ],
        },
        "fuentes",
      ),
    );
  }
  if (week === 3) {
    sessions.push(
      withResource(
        {
          id: "repregunta",
          title: "Responde una pregunta de seguimiento",
          text: "Si practicas en grupo, pide que formulen una pregunta nueva. Si practicas a solas, revela esta tarjeta después de tu presentación.",
          question: [
            "¿Qué harías primero y cómo sabrías si funcionó?",
            "¿Qué cambiarías si tu público no puede verte?",
            "¿Qué dato te haría cambiar tu postura?",
            "¿Qué límite tiene la fuente que citaste?",
            "¿Qué punto de la otra postura puedes incorporar?",
            "¿Qué omitirías si tuvieras que explicarlo por radio en 30 segundos?",
          ][cycle],
          preparation: 15,
          goal: [30, 45],
        },
        "preguntas",
      ),
    );
    sessions.push({
      id: "cierre-mensual",
      title: "Compara tu primera y última práctica",
      text: "Vuelve a la semana 1 o carga tu primera toma para compararla con la presentación de hoy. Evalúa tu avance, registra dos cambios observables y elige un reto para el siguiente ciclo.",
      recording: {
        takes: ["Última toma para comparar", "Primera toma de referencia"],
        goal: [30, 90],
        referenceTake: 1,
        referenceFrom: {
          unit: continuousUnit(program, id.replace(/-s4$/, "-s1")),
          activity: "practica-inicial",
          alternatives: ["practica-intermedio", "practica-avanzado"],
          take: 0,
        },
      },
      fields: [
        ...fields(
          "Primer avance observable",
          "Segundo avance observable",
          "Tu meta para el siguiente ciclo",
        ),
        ...[
          "Claridad y estructura",
          "Criterio y sustento",
          "Recursos de impacto",
          "Voz y presencia",
          "Escucha, adaptación y síntesis",
        ].map((label, i) => ({ id: `criterio-${i}`, label, type: "rating" as const })),
      ],
    });
  }
  return sessions;
}

export function continuousCourse(program: string, origin: string, now: number): ContinuousCourse {
  const start = Date.parse(origin);
  const elapsed = Math.floor((now - start) / (7 * day));
  const active = Math.max(0, elapsed);
  const activeCycle = Math.floor(active / 4);
  const last = Math.max(5, activeCycle);
  const cycles = Array.from({ length: last + 1 }, (_, c) => {
    const content = rotations[c % 6];
    const id = `continuo-r${Math.floor(c / 6) + 1}-c${(c % 6) + 1}`;
    return {
      id,
      title: content.title,
      result: content.result,
      sessions: content.weeks.map(([title], w) => {
        const index = c * 4 + w;
        const unit = `${id}-s${w + 1}`;
        return {
          id: unit,
          title,
          week: w + 1,
          opensAt: new Date(start + index * 7 * day).toISOString(),
          slides: index <= elapsed ? sessionSlides(c % 6, w, unit, program) : undefined,
        };
      }),
    };
  });
  return {
    program,
    activeSession: `continuo-r${Math.floor(activeCycle / 6) + 1}-c${(activeCycle % 6) + 1}-s${(active % 4) + 1}`,
    cycles,
  };
}
