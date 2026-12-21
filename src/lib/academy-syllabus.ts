/**
 * Plan de estudios público de cada curso: 12 clases.
 *
 * Todos los cursos comparten la misma arquitectura: en la modalidad autodidacta las clases 1, 6 y 12
 * son en vivo (diagnóstico, evaluación intermedia y discurso final); en la mentoría las 12 son en vivo.
 * El contenido completo de cada clase vive en el campus, solo para personas inscritas.
 */
export type SyllabusClass = { title: string; detail: string };

/** Clases en vivo también para la modalidad autodidacta. */
export const LIVE_FOR_ALL = [1, 6, 12] as const;

export function isLiveForAll(classNumber: number) {
  return (LIVE_FOR_ALL as readonly number[]).includes(classNumber);
}

export const academySyllabus: Record<string, SyllabusClass[]> = {
  "habla-con-impacto": [
    {
      title: "Punto de partida",
      detail:
        "Conoce el método, graba un diagnóstico de 60 segundos y define metas que puedas observar.",
    },
    {
      title: "Nervios y audiencia",
      detail:
        "Convierte la activación en energía con respiración y exposición gradual, y estudia a quién le hablas.",
    },
    {
      title: "Mensaje y pensamiento crítico",
      detail:
        "Resume tu idea en una frase y distingue hechos, opiniones, fuentes y sesgos antes de hablar.",
    },
    {
      title: "Emoción, razón e historias",
      detail: "Une credibilidad, emoción y lógica, y cuenta historias que sostengan un argumento.",
    },
    {
      title: "Aperturas y estructura",
      detail: "Practica cinco formas de abrir y ordena el discurso con estructuras probadas.",
    },
    {
      title: "Cierres y primer reto integrador",
      detail:
        "Diseña cierres que llamen a actuar y presenta en vivo tu reto “Preséntate con impacto”.",
    },
    {
      title: "Mirada, cuerpo y espacio",
      detail: "Ajusta postura, gestos, mirada y desplazamiento para que acompañen tu mensaje.",
    },
    {
      title: "Voz, pausas y muletillas",
      detail:
        "Trabaja ritmo, volumen y énfasis, y cambia las muletillas por silencios con intención.",
    },
    {
      title: "Credibilidad y persuasión",
      detail: "Construye un discurso persuasivo paso a paso sin perder la honestidad.",
    },
    {
      title: "Guion, ensayo e improvisación",
      detail:
        "Del guion al ensayo, uso ético de la IA y respuestas con temas al azar bajo presión.",
    },
    {
      title: "Preguntas difíciles, cámara y medios",
      detail: "Responde preguntas incómodas y comunica en videollamadas, redes y entrevistas.",
    },
    {
      title: "Proyecto final y plan de por vida",
      detail:
        "Presenta un discurso de cinco minutos, compáralo con tu diagnóstico y diseña tu práctica.",
    },
  ],
  "certamen-de-belleza": [
    {
      title: "Diagnóstico, autoconocimiento y primera impresión",
      detail: "Preséntate con autenticidad, reconoce tus fortalezas y graba tu punto de partida.",
    },
    {
      title: "Seguridad y confianza entrenable",
      detail: "Distingue los nervios normales de las conductas que puedes entrenar con repetición.",
    },
    {
      title: "Voz, respiración, articulación y ritmo",
      detail: "Ajusta volumen, dicción, énfasis y ritmo según el espacio y el momento.",
    },
    {
      title: "Muletillas, pausas y escucha",
      detail: "Reduce las muletillas, usa pausas naturales y escucha la pregunta completa.",
    },
    {
      title: "Mensajes claros y cinco recursos de impacto",
      detail:
        "Responde primero y desarrolla tu idea con una frase, historia, dato, analogía o pregunta.",
    },
    {
      title: "Agilidad mental I: pensar bajo presión",
      detail:
        "Organiza tus ideas sin depender de guiones memorizados y presenta tu avance en vivo.",
    },
    {
      title: "Agilidad mental II: sesgos y debate",
      detail: "Distingue hechos de opiniones, argumenta y considera la postura contraria.",
    },
    {
      title: "Lenguaje corporal y expresión congruente",
      detail: "Usa mirada, manos, sonrisa, postura y desplazamiento con naturalidad.",
    },
    {
      title: "Presencia escénica y adaptación a medios",
      detail:
        "Adapta tu comunicación al escenario, la radio, la televisión, el directo y los videos cortos.",
    },
    {
      title: "Entrevistas y preguntas del jurado",
      detail: "Escucha la pregunta exacta, responde con claridad y sostén las repreguntas.",
    },
    {
      title: "Pregunta final: criterio, impacto y síntesis",
      detail: "Construye respuestas memorables, pertinentes y respetuosas en tiempo limitado.",
    },
    {
      title: "Simulación final y plan de continuidad",
      detail: "Compara tu diagnóstico con tu actuación final y diseña una práctica sostenible.",
    },
  ],
  "comunicacion-que-conecta": [
    {
      title: "Mi mapa de comunicación",
      detail:
        "Evalúa ocho competencias, graba un diagnóstico de dos minutos y define metas observables.",
    },
    {
      title: "Cómo nos comunicamos hoy",
      detail:
        "Entiende los modelos de la comunicación, el ruido y la batalla por la atención digital.",
    },
    {
      title: "Claridad: por qué no nos entendemos",
      detail:
        "Detecta suposiciones y ambigüedades, y comprueba que el otro entendió lo que quisiste decir.",
    },
    {
      title: "Lo que dice tu cuerpo, sin mitos",
      detail:
        "Usa la congruencia entre palabras, voz y cuerpo, y deja atrás la falsa regla del 7-38-55.",
    },
    {
      title: "Escuchar para comprender",
      detail:
        "Parafrasea, pregunta y valida antes de responder: la base de cualquier conversación.",
    },
    {
      title: "Asertividad: firmeza con respeto",
      detail:
        "Pide, di que no y expresa desacuerdos; presenta en vivo la conversación que venías posponiendo.",
    },
    {
      title: "Hablar sin herir",
      detail:
        "Convierte reproches en peticiones con hechos, emociones, necesidades y acuerdos concretos.",
    },
    {
      title: "Emociones en la conversación",
      detail:
        "Nombra lo que sientes, reinterpreta la tensión y cuestiona las creencias que te limitan.",
    },
    {
      title: "Conversaciones difíciles y retroalimentación",
      detail:
        "Prepara, abre y cierra conversaciones difíciles, y da retroalimentación que ayude a mejorar.",
    },
    {
      title: "Confianza auténtica",
      detail:
        "Construye seguridad con práctica gradual, autocompasión y una vulnerabilidad con criterio.",
    },
    {
      title: "Marca personal y reputación",
      detail:
        "Alinea lo que dices, haces y muestras, en persona y en línea, y preséntate con claridad.",
    },
    {
      title: "Proyecto final: la conversación que transforma",
      detail:
        "Simula una conversación difícil, compárala con tu diagnóstico y diseña tu práctica de por vida.",
    },
  ],
  "el-arte-de-convencer": [
    {
      title: "Punto de partida: el arte de persuadir",
      detail:
        "Distingue persuadir de manipular, conoce credibilidad, emoción y lógica, y graba tu diagnóstico.",
    },
    {
      title: "Conoce a quien quieres convencer",
      detail: "Descubre qué le importa a tu audiencia, qué objeta y quién decide.",
    },
    {
      title: "La arquitectura del mensaje",
      detail: "Pon la conclusión primero y agrupa tus ideas para que la audiencia las recuerde.",
    },
    {
      title: "Argumentar con solidez",
      detail:
        "Sostén cada afirmación con evidencia y un razonamiento explícito, y evalúa tus fuentes.",
    },
    {
      title: "Cuestiona: falacias y trampas del lenguaje",
      detail:
        "Detecta falacias, encuadres y palabras cargadas en la política, la publicidad y tus propios mensajes.",
    },
    {
      title: "Historias que convencen",
      detail: "Construye historias que sostienen una idea y presenta en vivo tu reto integrador.",
    },
    {
      title: "Tu banco de historias",
      detail:
        "Captura historias de tu vida, clasifícalas por mensaje y cuéntalas en 30 segundos o 5 minutos.",
    },
    {
      title: "Psicología de la influencia ética",
      detail:
        "Usa los principios de la influencia sin manipular y defiéndete cuando los usan contigo.",
    },
    {
      title: "Estructuras que mueven a la acción",
      detail:
        "Elige la secuencia persuasiva adecuada, formula tu propuesta de valor y responde objeciones.",
    },
    {
      title: "Lenguaje que se recuerda",
      detail: "Usa figuras retóricas, ejemplos concretos y precisión para que tu idea se quede.",
    },
    {
      title: "Influir en el día a día",
      detail: "Debate sin romper relaciones, conduce reuniones efectivas y persuade en línea.",
    },
    {
      title: "Proyecto final: tres registros",
      detail:
        "Presenta el mismo tema para inspirar, enseñar y proponer, y compáralo con tu diagnóstico.",
    },
  ],
  "comunica-como-lider": [
    {
      title: "Punto de partida: tu voz en el trabajo",
      detail:
        "Descubre cómo te perciben en el trabajo y graba un diagnóstico de dos minutos de un proyecto real.",
    },
    {
      title: "La conclusión primero",
      detail:
        "Ordena cualquier mensaje con la conclusión primero y responde preguntas de pasillo en 30 segundos.",
    },
    {
      title: "Habla para quien decide",
      detail: "Haz un mapa de quién decide, influye y ejecuta, y traduce tu lenguaje técnico.",
    },
    {
      title: "Datos que se entienden",
      detail: "Traduce cifras a comparaciones que se imaginan y diseña gráficas con una sola idea.",
    },
    {
      title: "Diapositivas que ayudan",
      detail:
        "Diseña diapositivas de afirmación y evidencia y separa el detalle en un documento de respaldo.",
    },
    {
      title: "Reto intermedio: presenta resultados ante un comité",
      detail: "Presenta resultados ante un comité, nombra el riesgo y responde sus preguntas.",
    },
    {
      title: "Presentar en línea y en formato híbrido",
      detail:
        "Prepara tu espacio, mira a la cámara y planea la interacción en línea y en formato híbrido.",
    },
    {
      title: "Reuniones que sirven",
      detail: "Decide cuándo reunirte, escribe la agenda en preguntas y cierra con acuerdos.",
    },
    {
      title: "Tu idea en 60 segundos: el pitch",
      detail: "Presenta una idea en 60 segundos y en cinco minutos con una petición concreta.",
    },
    {
      title: "Preguntas difíciles y objeciones",
      detail: "Anticipa objeciones y responde preguntas difíciles sin evadir ni inventar.",
    },
    {
      title: "Comunicar cambios y malas noticias",
      detail:
        "Da malas noticias, anuncia cambios y ofrece retroalimentación con claridad y respeto.",
    },
    {
      title: "Proyecto final: presentación ejecutiva y plan de liderazgo",
      detail:
        "Presenta tu proyecto ante un comité, compáralo con tu diagnóstico y diseña tu plan de 90 días.",
    },
  ],
  "comunicacion-que-vende": [
    {
      title: "Punto de partida: vender es ayudar a decidir",
      detail:
        "Distingue vender con presión de vender con confianza y graba tu diagnóstico de dos minutos.",
    },
    {
      title: "Mentalidad y hábitos de quien vende",
      detail:
        "Interpreta el rechazo como información y sostén hábitos comerciales que dependen de ti.",
    },
    {
      title: "Conversa antes de proponer",
      detail:
        "Pregunta por la situación, el problema, el impacto y el resultado deseado antes de proponer.",
    },
    {
      title: "Tu propuesta de valor en una frase",
      detail: "Expresa tu propuesta de valor en una frase y acompáñala de una prueba verificable.",
    },
    {
      title: "Influencia ética en las ventas",
      detail:
        "Usa los principios de la influencia con verdad y recuerda al cliente que es libre de decidir.",
    },
    {
      title: "Reto intermedio: tu presentación de venta completa",
      detail: "Presenta tu oferta completa en cuatro minutos y responde la objeción más probable.",
    },
    {
      title: "Objeciones y cierre sin presión",
      detail:
        "Responde las cinco objeciones más comunes y cierra con un siguiente paso sin presión.",
    },
    {
      title: "Marca personal y contenido que atrae",
      detail: "Define tu marca personal y crea contenido útil que atrae a tu cliente ideal.",
    },
    {
      title: "Llena tus eventos, talleres y cursos",
      detail: "Cuida el recorrido de tus asistentes con invitaciones personales y recordatorios.",
    },
    {
      title: "Experiencias que se recuerdan y se recomiendan",
      detail: "Diseña talleres y eventos con un momento cumbre, práctica y un cierre memorable.",
    },
    {
      title: "Vender desde el escenario y en línea, con ética",
      detail: "Enseña de verdad y presenta una oferta transparente desde el escenario y en línea.",
    },
    {
      title: "Proyecto final: tu presentación de venta y tu plan de 90 días",
      detail:
        "Presenta tu venta final con objeciones, compárala con tu diagnóstico y planea 90 días.",
    },
  ],
};

export function getSyllabus(slug: string) {
  return academySyllabus[slug];
}

/** Datos estructurados: cada clase como sección del plan de estudios (schema.org Syllabus). */
export function syllabusSchema(slug: string) {
  const classes = getSyllabus(slug);
  if (!classes) return {};
  return {
    numberOfLessons: classes.length,
    syllabusSections: classes.map((item, index) => ({
      "@type": "Syllabus",
      name: `Clase ${index + 1}: ${item.title}`,
      description: item.detail,
    })),
  };
}
