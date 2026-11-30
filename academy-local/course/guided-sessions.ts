import type {
  CourseUnit,
  GuidedField,
  GuidedReference,
  GuidedSlide,
} from "../../src/components/campus/types";

const ref = (unit: string, label: string, slide?: string): GuidedReference => ({
  unit,
  label,
  slide,
});
const annexA = ref("anexo-a", "Anexo A · 50 preguntas para practicar");
const annexB = ref("anexo-b", "Anexo B · Juegos de agilidad mental");
const annexC = ref("anexo-c", "Anexo C · Bitácora de entrenamiento");
const annexD = ref("anexo-d", "Anexo D · Mis fuentes y estadísticas");
const context = ref("intro-6-contexto", "6. La comunicación cambia con el contexto");
const draft = ref("clase-09", "Clase 09 · Borrador del discurso", "borrador");
const source = ref("clase-06", "Clase 06 · Tu ficha de fuente", "fuente");
const field = (id: string, label: string, reuse?: string): GuidedField => ({ id, label, reuse });
const slide = (
  id: string,
  title: string,
  text: string,
  details: Partial<GuidedSlide> = {},
): GuidedSlide => ({ id, title, text, ...details });
const record = (
  takes: string[],
  min: number,
  max = min,
  silentReview = false,
  referenceTake?: number,
) => ({
  takes,
  goal: [min, max] as [number, number],
  silentReview,
  referenceTake,
});

export function guidedSessions(
  units: Pick<CourseUnit, "id" | "blocks">[],
  lesson?: number,
): GuidedSlide[] | undefined {
  if (!lesson || lesson < 2 || lesson > 12) return;
  const manual = (id: string) => units.find((unit) => unit.id === id)?.blocks ?? [];
  const question = (number: number) =>
    manual("anexo-a")
      .find(({ text }) => text.startsWith(`${number}. ¿`))
      ?.text.replace(/^\d+\. /, "");
  const game = (heading: string) => {
    const blocks = manual("anexo-b");
    const index = blocks.findIndex(({ text }) => text === heading);
    return index < 0 ? "" : (blocks[index + 1]?.text ?? "");
  };
  const sessions: Record<number, () => GuidedSlide[]> = {
    2: () => [
      slide(
        "seguridad",
        "Empieza por una idea conocida",
        "Escoge un tema que conozcas bien. Retoma la meta de tu diagnóstico de clase 01 y decide qué quieres observar hoy.",
        {
          references: [
            ref("intro-5", "1. Este manual es tu espacio de entrenamiento"),
            ref("intro-4", "2. Mis muletillas: observar y mejorar"),
            ref("clase-01", "Clase 01 · Tu diagnóstico"),
          ],
          fields: [field("meta", "¿Qué meta quieres trabajar hoy?", "clase-01:10")],
        },
      ),
      slide(
        "muestra",
        "Escucha tus pausas",
        "Carga una grabación previa o graba una primera intervención sobre tu tema. Después apoya ambos pies, suelta el aire, haz una pausa y empieza con una frase breve. Repite el mensaje con esa rutina.",
        {
          recording: record(["Muestra inicial", "Repetición con pausa"], 30, 45),
          fields: [
            field("muletilla", "¿Qué muletilla oyes y en qué momento aparece?"),
            field("cambio", "¿Qué cambió al repetir?"),
          ],
        },
      ),
    ],
    3: () => [
      slide(
        "criterio",
        "Pensar. Cuestionar. Comunicar.",
        "Separa lo que sabes de lo que supones. Escribe una postura y susténtala con una razón y un ejemplo concreto. Si algo requiere comprobación, identifícalo antes de responder.",
        {
          references: [ref("intro-5-filosofia", "3. La filosofía del método"), annexA],
          question: question(4),
          fields: [
            field("hechos", "¿Qué sabes y qué estás suponiendo?"),
            field("postura", "Tu postura"),
            field("razon", "Tu razón"),
            field("ejemplo", "Tu ejemplo"),
          ],
        },
      ),
      slide(
        "voz",
        "Haz que tu idea se oiga con claridad",
        "Suelta el aire con calma, proyecta hacia un punto lejano sin forzar la voz y articula despacio la primera frase. Graba el mismo mensaje dos veces. En la segunda toma, cambia solo el ritmo, la proyección o la articulación.",
        {
          recording: record(["Primera versión", "Versión con ajuste"], 30, 45),
          fields: [field("revision", "¿Qué versión se entiende mejor y por qué?")],
        },
      ),
    ],
    4: () => [
      slide(
        "principios",
        "Pon a trabajar los seis principios",
        "Usa conocimiento y pensamiento crítico para comprobar tu argumento. Aplica autoconocimiento y entrenamiento al elegir qué ajustar. Busca impacto en la idea que quieres dejar y evolución en lo que puedas mejorar al repetir.",
        {
          references: [ref("intro-5-principios", "4. Seis principios de trabajo")],
          question: question(17),
          fields: [field("argumento", "Tu argumento y el ajuste que quieres ensayar")],
        },
      ),
      slide(
        "escucha",
        "Escucha, reformula y responde",
        "Pide a alguien que lea la pregunta completa. Reformúlala con tus palabras, haz una pausa y responde. Después atiende la repregunta «¿En qué momento cambió tu manera de pensar?». Si conservas la toma de la clase 02, compárala con la de hoy.",
        {
          question: question(17),
          references: [ref("clase-02", "Clase 02 · Primera muestra", "muestra")],
          recording: {
            ...record(["Respuesta y repregunta", "Muestra de clase 02"], 45, 60, false, 1),
            referenceFrom: { unit: "clase-02", activity: "muestra", take: 0 },
          },
          fields: [field("comparacion", "¿Cómo cambiaron tus pausas y muletillas?")],
        },
      ),
    ],
    5: () => [
      slide(
        "frases",
        "Elige una frase que sostenga tu idea",
        "Escribe tres Frases de Vida. Memorízalas y explica en qué situación usarías cada una. Elige la que mejor encaje con tu mensaje para el jurado.",
        {
          references: [ref("intro-6", "5. Cinco recursos para captar la atención")],
          fields: [1, 2, 3].map((i) =>
            field(`frase-${i}`, `Frase de Vida ${i} y cuándo la usarías`),
          ),
        },
      ),
      slide(
        "mensaje",
        "Construye un mensaje breve",
        "Ordena tu intervención en cuatro pasos. Enuncia una idea central, justifícala, apóyala con una imagen o ejemplo y cierra retomando tu mensaje. Por ejemplo, si hablas de disciplina, cuenta un hábito que demuestre su efecto.",
        {
          fields: [field("estructura", "Tu idea central, razón, apoyo y cierre")],
        },
      ),
      slide(
        "impacto",
        "Prueba la frase en voz alta",
        "Integra la frase elegida donde aclare o refuerce lo que dices. Escucha la toma y comprueba si la idea central seguiría siendo reconocible para alguien que te oye por primera vez.",
        {
          recording: record(["Discurso con Frase de Vida"], 45, 60),
          fields: [field("aporte", "¿Qué aporta la frase a tu mensaje?")],
        },
      ),
    ],
    6: () => [
      slide(
        "agilidad",
        "Tres palabras, una historia",
        `${game("Tres palabras, una historia")} Prueba con «disciplina», «espejo» y «equipo».`.trim(),
        { references: [annexB], goal: [30, 30] },
      ),
      slide(
        "historia",
        "Encuentra el sentido de tu historia",
        "Recuerda un momento concreto. Cuenta qué pasaba, qué aprendiste y cómo ese aprendizaje sostiene la idea que vas a compartir.",
        {
          fields: [
            field("situacion", "Situación"),
            field("aprendizaje", "Aprendizaje"),
            field("conexion", "Conexión con tu mensaje"),
          ],
        },
      ),
      slide(
        "fuente",
        "Documenta un dato verificable",
        "Completa esta ficha de trabajo del Anexo D. Abre la fuente original y verifica a qué población se refiere la cifra antes de usarla en el certamen.",
        {
          references: [annexD],
          fields: [
            field("cifra", "Cifra"),
            field("fuente", "Fuente original"),
            { id: "enlace", label: "Enlace a la fuente", type: "url" },
            field("ano", "Año"),
            field("poblacion", "Población y alcance"),
            field("significado", "¿Qué significa el dato y qué sostiene?"),
          ],
        },
      ),
      slide(
        "dos-versiones",
        "Compara una historia y un dato",
        "Habla del mismo tema en las dos versiones. En una, abre con tu historia. En la otra, usa tu cifra y atribúyela a su fuente. Reproduce ambas y decide cuál te conviene ante el jurado.",
        {
          recording: record(["Historia", "Dato"], 45, 60),
          fields: [field("eleccion", "¿Cuál usarías y en qué contexto?")],
        },
      ),
      slide(
        "sorpresa",
        "Responde bajo presión",
        "Revela la pregunta cuando estés lista. Usa 15 segundos para pensar una postura y una razón. Después responde sin leer.",
        {
          question: question(30),
          preparation: 15,
          goal: [30, 45],
          references: [annexA],
        },
      ),
    ],
    7: () => [
      slide(
        "recursos",
        "Abre tu mensaje de tres maneras",
        "Un ejemplo vuelve concreta la idea. Una analogía la acerca a algo conocido. Una pregunta invita al público a pensar. Usa el mismo tema para probar los tres recursos.",
        {
          fields: [
            field("ejemplo", "Tu ejemplo"),
            field("analogia", "Tu analogía"),
            field("pregunta-1", "Primera pregunta de apertura"),
            field("pregunta-2", "Segunda pregunta de apertura"),
          ],
        },
      ),
      slide(
        "aperturas",
        "Escucha el efecto de cada apertura",
        "Graba una versión que abra con un ejemplo o analogía y otra que comience con una pregunta. Observa cuál hace avanzar tu idea con mayor claridad.",
        { recording: record(["Ejemplo o analogía", "Pregunta"], 30, 45) },
      ),
      slide(
        "debate",
        "Debate con escucha y criterio",
        `${game("La conexión imposible")} Relaciona «corona» y «responsabilidad». Después resume con respeto una postura distinta sobre los certámenes, identifica un supuesto y responde con una razón.`.trim(),
        {
          references: [annexB],
          question: question(14),
          goal: [30, 30],
          fields: [
            field("otra-postura", "La otra postura, en tus palabras"),
            field("supuesto", "Supuesto o posible sesgo"),
            field("respuesta", "Tu respuesta razonada"),
          ],
        },
      ),
      slide(
        "favorito",
        "Perfecciona tu recurso de impacto",
        "Elige entre frase, historia, dato, ejemplo o analogía, y pregunta. Pruébalo con un cambio concreto y verifica si mejora la comprensión del mensaje.",
        {
          recording: record(["Versión mejorada"], 30, 45),
          fields: [field("favorito", "¿Qué recurso elegiste y qué ajustaste?")],
        },
      ),
    ],
    8: () => [
      slide(
        "adaptacion",
        "Ajusta tu presencia a tres públicos",
        "Conserva la idea. En conversación, mira y escucha a tu interlocutora. En un grupo de diez, reparte la mirada. En un auditorio, proyecta la voz y dirige la mirada por zonas. Observa postura, gestos y expresión en cada contexto.",
        {
          references: [context],
          fields: [
            field("persona", "Una persona"),
            field("grupo", "Un grupo de diez"),
            field("auditorio", "Un auditorio"),
          ],
        },
      ),
      slide(
        "congruencia",
        "Observa tu video sin audio",
        "Reproduce la primera toma en silencio. Mira si tu postura, gestos y expresión transmiten la intención que elegiste. Repite con un solo ajuste: la mirada, la postura, los gestos o la expresión.",
        {
          recording: record(["Primera toma", "Repetición con ajuste"], 30, 45, true),
          fields: [field("ajuste", "¿Qué cambiaste y qué observaste al repetir?")],
        },
      ),
    ],
    9: () => [
      slide(
        "escena",
        "Haz tu entrada y toma la palabra",
        "Ensaya la entrada, decide dónde detenerte y busca una mirada de apoyo antes de empezar. Si usas micrófono de mano, mantenlo a una distancia estable mientras hablas. Ensaya la primera frase después de una pausa.",
        { references: [context], goal: [20, 20] },
      ),
      slide(
        "medios",
        "Adapta tu idea a cada medio",
        "En radio, pinta una imagen con tu voz. En televisión, cuida la expresión y la brevedad. En un directo, deja espacio para escuchar y reaccionar. En un reel, abre con lo esencial y cierra con una idea.",
        {
          fields: [
            field("radio", "Radio"),
            field("tv", "Televisión"),
            field("directo", "Transmisión en vivo"),
            field("reel", "Reel grabado"),
          ],
        },
      ),
      slide(
        "borrador",
        "Prepara el borrador del discurso",
        "Imagina al público y define qué quieres que recuerde o haga. Usa como punto de partida tus respuestas anteriores si están disponibles. Si vas a citar una cifra, verifica tu ficha antes de integrarla.",
        {
          references: [ref("intro-7", "7. Actividad: prepara tu discurso"), source, annexD],
          fields: [
            field("publico", "Público", "intro-7:6"),
            field("tema", "Tema"),
            field("proposito", "Propósito", "intro-7:6:q3"),
            field("idea", "Idea central"),
            field("apertura", "Apertura"),
            field("desarrollo", "Desarrollo"),
            field("cierre", "Cierre"),
            field("recurso", "Recurso de impacto"),
          ],
        },
      ),
      slide(
        "toma-borrador",
        "Graba tu primer borrador",
        "Ensaya con tus notas a la vista. Al revisar, comprueba si tu propósito se entiende desde la apertura y si el cierre retoma tu idea central. Guarda una copia para compararla en la clase 10.",
        {
          recording: record(["Primer borrador"], 90, 120),
          references: [draft],
          fields: [field("primera-revision", "¿Qué quieres mantener y qué revisarás?")],
        },
      ),
    ],
    10: () => [
      slide(
        "entrevista",
        "Entrena preguntas y repreguntas",
        "Responde una pregunta personal, una sobre tu causa y una de postura. Pide precisión si una pregunta resulta ambigua. Si te falta un dato, explica qué puedes afirmar hoy y qué verificarías. Pide una repregunta a partir de una de tus respuestas.",
        {
          question: [
            question(5),
            question(28),
            question(31),
            "Repregunta: ¿Qué evidencia te haría cambiar de opinión?",
          ]
            .filter(Boolean)
            .join("\n"),
          references: [annexA],
          recording: record(["Entrevista con repregunta"], 60, 120),
        },
      ),
      slide(
        "ensayo",
        "Ensaya el discurso completo",
        "Recupera el borrador de la clase 09 y ensáyalo como si tuvieras al jurado delante. Usa tu primera toma como referencia si la guardaste. Si citas un dato, vuelve a comprobar la atribución.",
        {
          references: [
            draft,
            ref("clase-09", "Clase 09 · Primera grabación", "toma-borrador"),
            source,
            annexD,
          ],
          recording: {
            ...record(["Ensayo completo", "Borrador de referencia"], 90, 120, false, 1),
            referenceFrom: { unit: "clase-09", activity: "toma-borrador", take: 0 },
          },
          fields: [
            field("ajuste-contenido", "Un ajuste concreto de contenido"),
            field("ajuste-entrega", "Un ajuste concreto de voz o presencia"),
          ],
        },
      ),
    ],
    11: () => [
      slide(
        "sintesis",
        "Conserva tu postura al acortar",
        "Identifica si la pregunta pide definir, elegir, explicar o proponer. Formula tu postura en una oración. Practica en 60, 45 y 30 segundos. Quita detalles antes de recortar tu razón principal.",
        {
          question: question(43),
          goal: [60, 60],
          fields: [
            field("postura", "Tu postura en una oración"),
            field("razon", "Razón principal"),
          ],
        },
      ),
      slide(
        "45-segundos",
        "Di la misma idea en 45 segundos",
        "Conserva tu postura y la razón principal. Reduce el ejemplo a la parte que demuestra tu argumento.",
        { question: question(43), goal: [45, 45] },
      ),
      slide(
        "30-segundos",
        "Di la misma idea en 30 segundos",
        "Expresa tu postura con precisión, susténtala y cierra con una frase breve.",
        { question: question(43), goal: [30, 30] },
      ),
      slide(
        "nueva-pregunta",
        "Prueba tu síntesis con una pregunta nueva",
        "Responde en 45 segundos. Escucha tu grabación y comprueba si la respuesta va al punto y si se entiende en una sola escucha.",
        {
          references: [annexA],
          question: question(47),
          recording: record(["Respuesta de 45 segundos"], 45),
          fields: [
            field("contenido", "Un ajuste de contenido"),
            field("entrega", "Un ajuste de entrega"),
          ],
        },
      ),
    ],
    12: () => [
      slide(
        "punto-de-partida",
        "Recupera tu referencia inicial",
        "Revisa tu diagnóstico y elige dos comportamientos observables que vas a comparar al terminar. Por ejemplo, cuánto tardas en responder o si tu cierre deja clara tu postura.",
        {
          references: [
            ref("intro-7-diagnostico", "8. Mi diagnóstico de comunicación"),
            ref("intro-3", "b) Mi punto de partida"),
            ref("clase-01", "Clase 01 · Diagnóstico"),
          ],
        },
      ),
      slide(
        "discurso-final",
        "Presenta tu discurso final",
        "Haz tu entrada, mira al público y empieza cuando estés lista. Aplica los dos ajustes del ensayo. Si utilizas un dato, menciona la fuente dentro del discurso.",
        {
          references: [
            draft,
            ref("clase-10", "Clase 10 · Ensayo y ajustes", "ensayo"),
            source,
            annexD,
          ],
          recording: record(["Discurso final"], 90, 120),
        },
      ),
      slide(
        "entrevista-final",
        "Responde la entrevista final",
        "Escucha las dos preguntas completas. En la repregunta, desarrolla una razón y conserva el hilo de tu primera respuesta.",
        {
          question: [
            question(19),
            "Repregunta: ¿Qué acción concreta tomarías primero y cómo medirías su resultado?",
          ]
            .filter(Boolean)
            .join("\n"),
          recording: record(["Entrevista final"], 60, 90),
        },
      ),
      slide(
        "pregunta-final",
        "Responde la pregunta final",
        "Revela esta pregunta cuando estés lista. Formula una postura, susténtala y cierra con la idea que quieres que recuerde el jurado.",
        {
          question: question(48),
          preparation: 15,
          recording: record(["Pregunta final"], 45),
          references: [annexA],
        },
      ),
      slide(
        "evaluacion",
        "Evalúa tu desempeño",
        "Usa la escala de 1 a 4. Marca 1 si necesitas apoyo, 2 si la técnica aparece por momentos, 3 si la sostienes y 4 si la adaptas con intención.",
        {
          fields: [
            "Claridad y estructura",
            "Criterio y sustento",
            "Recursos de impacto",
            "Voz y presencia",
            "Escucha, adaptación y síntesis",
          ].map((label, index) => ({ id: `criterio-${index + 1}`, label, type: "rating" })),
        },
      ),
      slide(
        "continuidad",
        "Diseña tus próximas cuatro semanas",
        "Compara tu referencia inicial con la simulación. Registra dos avances que puedas señalar en tus respuestas o videos y elige una prioridad. Define qué ensayarás cada semana y cómo sabrás que mejoraste.",
        {
          fields: [
            field("avance-1", "Primer avance observable"),
            field("avance-2", "Segundo avance observable"),
            field("prioridad", "Prioridad de mejora"),
            ...[1, 2, 3, 4].map((week) =>
              field(`semana-${week}`, `Semana ${week} · Ejercicio y señal de mejora`),
            ),
          ],
        },
      ),
    ],
  };

  const slides = [
    ...sessions[lesson](),
    slide(
      "bitacora",
      "Anexo C · Bitácora de entrenamiento",
      "Registra lo que ocurrió hoy. Describe algo que puedas localizar en tu respuesta o en la grabación. Si repetiste el ejercicio, anota qué efecto tuvo el ajuste.",
      {
        references: [annexC],
        fields: [
          { id: "fecha", label: "Fecha", type: "date" },
          field("ejercicio", "Ejercicio"),
          field("acierto", "Acierto observable"),
          field("ajuste", "Siguiente ajuste"),
          field("resultado", "Resultado de la repetición, si la hiciste"),
        ],
      },
    ),
  ];
  return slides.map((activity) => {
    const referenceExcerpts: Record<string, string> = {};
    for (const { unit } of activity.references ?? []) {
      if (unit === "anexo-a" && activity.question) {
        referenceExcerpts[unit] = [manual(unit)[0]?.text, activity.question]
          .filter(Boolean)
          .join("\n\n");
      }
      if (unit === "anexo-b") {
        const title = lesson === 6 ? "Tres palabras, una historia" : "La conexión imposible";
        referenceExcerpts[unit] = [title, game(title)].filter(Boolean).join("\n\n");
      }
      if (unit === "anexo-c" && manual(unit)[0]) referenceExcerpts[unit] = manual(unit)[0].text;
      if (unit === "anexo-d" && manual(unit)[1]) referenceExcerpts[unit] = manual(unit)[1].text;
    }
    return { ...activity, referenceExcerpts };
  });
}
