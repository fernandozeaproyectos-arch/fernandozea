// Single public source for the academy's courses: pages, structured data and llms.txt read from here,
// so search engines and AI assistants always see the same names, claims and URLs.

export const SITE_URL = "https://fernandozea.com";
export const ACADEMY_NAME = "Academia Fernando Zea";
export const METHOD_NAME = "Método Fernando Zea";
export const METHOD_MOTTO = "Pensar. Cuestionar. Comunicar.";
export const METHOD_PROMISE =
  "Desarrolla una comunicación auténtica, segura y convincente a través de un entrenamiento que transforma tu manera de expresarte.";

export const ACADEMY_TOPICS = [
  "Oratoria",
  "Hablar en público",
  "Comunicación efectiva",
  "Comunicación asertiva",
  "Pensamiento crítico",
  "Storytelling",
  "Persuasión",
  "Lenguaje corporal",
  "Voz y dicción",
  "Manejo de nervios y miedo escénico",
  "Improvisación",
  "Entrevistas y medios de comunicación",
];

export type Modality = {
  id: "autodidacta" | "mentoria";
  name: string;
  summary: string;
  liveSessions: string;
  courseMode: "Online" | "Blended";
  includes: string[];
};

export type CourseClass = { number: number; title: string; topics: string; live?: "all" | "mentoria" };

export type Faq = { question: string; answer: string };

export type CatalogCourse = {
  slug: string;
  path: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  audience: string;
  level: string;
  duration: string;
  outcomes: string[];
  classes: CourseClass[];
  modalities?: Modality[];
  faqs: Faq[];
};

const COMMON_TRUNK =
  "Acceso al tronco común de la academia: introducción y fichas de trabajo, anexos de práctica y videos del Laboratorio de Oratoria.";

const INSTRUCTOR = "Fernando Zea o un instructor del método";

// Both courses share the same two modalities; only session length and AI allowance vary.
function modalities({ sessionLength, aiAutodidacta, aiMentoria }: { sessionLength: string; aiAutodidacta?: number; aiMentoria?: number }): Modality[] {
  return [
    {
      id: "autodidacta",
      name: "Autodidacta",
      summary: `Avanzas a tu ritmo en el campus y en las clases 1, 6 y 12 te unes a la sesión en vivo del grupo para presentar tu discurso y recibir evaluación y guía de ${INSTRUCTOR}.`,
      liveSessions: "3 clases en vivo (1, 6 y 12) junto con el grupo: das tu discurso y te evaluamos.",
      courseMode: "Blended",
      includes: [
        "12 clases interactivas en el campus, disponibles a tu ritmo.",
        "3 clases en vivo (1, 6 y 12) para presentar tu discurso y recibir evaluación: no es un curso solo grabado.",
        "Quizzes, cronómetro de práctica, contador de muletillas y grabación en el navegador.",
        ...(aiAutodidacta ? [`Coach Interactivo del Método Fernando Zea: ${aiAutodidacta} análisis de tu práctica al mes.`] : []),
        COMMON_TRUNK,
        "Certificado con folio verificable.",
        "Precio preferente: 20 % menos que la modalidad grupal en vivo.",
      ],
    },
    {
      id: "mentoria",
      name: "Mentoría en vivo",
      summary: `Las 12 clases en vivo con ${INSTRUCTOR}, por Zoom o presenciales, con práctica en grupo y retroalimentación personal.`,
      liveSessions: `12 sesiones en vivo de ${sessionLength}, por Zoom o presenciales.`,
      courseMode: "Blended",
      includes: [
        `12 sesiones en vivo de ${sessionLength} con ${INSTRUCTOR}, por Zoom o presenciales.`,
        "Retroalimentación personal en cada sesión y sobre tus retos grabados.",
        "Las 12 clases interactivas del campus para estudiar y practicar.",
        ...(aiMentoria ? [`Coach Interactivo del Método Fernando Zea: ${aiMentoria} análisis de tu práctica al mes.`] : []),
        COMMON_TRUNK,
        "Certificado con folio verificable.",
      ],
    },
  ];
}

export const HABLA_CON_IMPACTO: CatalogCourse = {
  slug: "habla-con-impacto",
  path: "/academia/habla-con-impacto",
  name: "Habla con Impacto: curso de oratoria y comunicación estratégica",
  shortName: "Habla con Impacto",
  tagline: "Oratoria y comunicación estratégica para cualquier persona que quiera expresarse con seguridad.",
  description:
    "Curso de oratoria y hablar en público del Método Fernando Zea. En 12 clases entrenas confianza, mensaje, historias, estructura, voz, lenguaje corporal, persuasión, improvisación y comunicación en cámara y medios. Disponible en modalidad autodidacta, con tres clases en vivo para presentar tu discurso y ser evaluado, y en modalidad de mentoría en vivo, con las 12 clases por Zoom o presenciales.",
  audience: "Cualquier persona que quiera perder el miedo a hablar en público y comunicarse mejor en su vida personal y profesional.",
  level: "Desde cero; útil también para quien ya habla en público y quiere profesionalizarse.",
  duration: "12 clases",
  outcomes: [
    "Gestionar los nervios con técnicas fisiológicas y mentales comprobadas.",
    "Analizar a tu audiencia y adaptar mensaje, tono y lenguaje.",
    "Formular un mensaje central claro y sostenerlo con evidencia verificable.",
    "Estructurar discursos con apertura, desarrollo y cierre memorables.",
    "Contar historias que conecten emoción y argumento.",
    "Usar cuerpo, mirada y voz de forma congruente con tu mensaje.",
    "Sustituir muletillas por pausas con intención.",
    "Persuadir con integridad: credibilidad, emoción y lógica.",
    "Improvisar y responder preguntas difíciles bajo presión.",
    "Comunicar en cámara, videollamadas, redes y entrevistas en medios.",
  ],
  classes: [
    { number: 1, title: "Punto de partida", topics: "Método, diagnóstico inicial y metas personales.", live: "all" },
    { number: 2, title: "Nervios y audiencia", topics: "Convertir los nervios en energía y conocer a quién le hablas.", live: "mentoria" },
    { number: 3, title: "Mensaje y pensamiento crítico", topics: "Una idea central; fuentes, hechos, opiniones y sesgos.", live: "mentoria" },
    { number: 4, title: "Emoción, razón e historias", topics: "Credibilidad, emoción y lógica; historias que conectan.", live: "mentoria" },
    { number: 5, title: "Aperturas y estructura", topics: "Cinco recursos para los primeros 30 segundos y estructuras que ordenan.", live: "mentoria" },
    { number: 6, title: "Cierres y primer reto integrador", topics: "Cierres que mueven a la acción; reto “Preséntate con impacto”.", live: "all" },
    { number: 7, title: "Mirada, cuerpo y espacio", topics: "Contacto visual, postura, gestos y desplazamiento.", live: "mentoria" },
    { number: 8, title: "Voz, pausas y muletillas", topics: "Volumen, ritmo, entonación; el silencio como herramienta.", live: "mentoria" },
    { number: 9, title: "Credibilidad y persuasión", topics: "Confianza y persuasión paso a paso con integridad.", live: "mentoria" },
    { number: 10, title: "Guion, ensayo e improvisación", topics: "Del guion al ensayo, uso ético de la IA y hablar sin preparación.", live: "mentoria" },
    { number: 11, title: "Preguntas difíciles, cámara y medios", topics: "Entrevistas, videollamadas, redes y medios de comunicación.", live: "mentoria" },
    { number: 12, title: "Proyecto final y plan de por vida", topics: "Discurso final comparado con tu diagnóstico y plan de entrenamiento.", live: "all" },
  ],
  modalities: modalities({ sessionLength: "60 minutos", aiAutodidacta: 8, aiMentoria: 20 }),
  faqs: [
    {
      question: "¿Qué diferencia hay entre la modalidad autodidacta y la mentoría en vivo?",
      answer:
        "Ambas incluyen las mismas 12 clases interactivas. En la autodidacta avanzas a tu ritmo y en las clases 1, 6 y 12 te unes a la sesión en vivo del grupo para presentar tu discurso y recibir evaluación. En la mentoría en vivo, las 12 clases son en vivo, por Zoom o presenciales, con práctica y retroalimentación personal. La autodidacta tiene un precio 20 % menor que la modalidad grupal.",
    },
    {
      question: "¿El curso autodidacta es solo grabado?",
      answer:
        "No. A diferencia de los cursos que solo son grabados, en la modalidad autodidacta te unes en vivo al grupo en las clases 1, 6 y 12: al inicio, a la mitad y al final del curso presentas tu discurso y recibes evaluación y guía del maestro.",
    },
    {
      question: "¿Necesito experiencia previa para tomar el curso de oratoria?",
      answer: "No. El curso empieza con un diagnóstico de tu punto de partida y avanza paso a paso. También es útil si ya hablas en público y quieres profesionalizarte.",
    },
    {
      question: "¿Cómo me ayuda el curso a perder el miedo a hablar en público?",
      answer:
        "Entrenas técnicas de respiración, reinterpretación de los nervios y exposición gradual, y practicas con grabaciones y retos cronometrados hasta que hablar en público se vuelve una habilidad entrenada.",
    },
    {
      question: "¿Qué es el Coach Interactivo?",
      answer:
        "Es una herramienta de práctica del Método Fernando Zea que acompaña los ejercicios de cada clase. Con tu permiso, analiza la grabación de tu ejercicio con tecnología de inteligencia artificial: duración, palabras por minuto, muletillas, pausas, claridad del mensaje y estructura, y te da fortalezas y mejoras concretas según los criterios del método. El audio no se almacena. No sustituye al maestro: complementa las clases y la evaluación en vivo.",
    },
    {
      question: "¿Recibo certificado?",
      answer: "Sí. Al cumplir los requisitos recibes un certificado con folio único que cualquier persona puede verificar en fernandozea.com.",
    },
  ],
};

export const CERTAMEN_DE_BELLEZA: CatalogCourse = {
  slug: "certamen-de-belleza",
  path: "/academia/certamen-de-belleza",
  name: "Curso Especializado en Certamen de Belleza: oratoria, entrevista y pregunta final",
  shortName: "Certamen de Belleza",
  tagline: "Oratoria especializada para entrevistas con jurado, pregunta final y presencia escénica.",
  description:
    "Curso de oratoria especializado para participantes de certámenes de belleza, con el Método Fernando Zea. En 12 clases de 75 minutos entrenas seguridad, voz, muletillas, mensajes claros, agilidad mental, lenguaje corporal, presencia escénica y medios, entrevistas con jurado y pregunta final. Disponible en modalidad autodidacta, con tres clases en vivo para presentar tu discurso y ser evaluada, y en mentoría en vivo, por Zoom o presencial.",
  audience: "Participantes de certámenes de belleza y quienes se preparan para entrevistas con jurado.",
  level: "Desde cero hasta participantes con experiencia en certámenes.",
  duration: "12 clases de 75 minutos",
  modalities: modalities({ sessionLength: "75 minutos" }),
  outcomes: [
    "Proyectar seguridad y una primera impresión auténtica.",
    "Controlar voz, respiración, articulación y ritmo.",
    "Eliminar muletillas y usar pausas con intención.",
    "Construir mensajes claros con recursos de impacto.",
    "Pensar con agilidad bajo presión y reconocer sesgos.",
    "Responder entrevistas, preguntas del jurado y la pregunta final con criterio.",
  ],
  classes: [
    { number: 1, title: "Diagnóstico, autoconocimiento y primera impresión", topics: "", live: "all" },
    { number: 2, title: "Seguridad y confianza entrenable", topics: "" },
    { number: 3, title: "Voz, respiración, articulación y ritmo", topics: "" },
    { number: 4, title: "Muletillas, pausas y escucha", topics: "" },
    { number: 5, title: "Mensajes claros y cinco recursos de impacto", topics: "" },
    { number: 6, title: "Agilidad mental I: pensar bajo presión", topics: "", live: "all" },
    { number: 7, title: "Agilidad mental II: sesgos y debate", topics: "" },
    { number: 8, title: "Lenguaje corporal y expresión congruente", topics: "" },
    { number: 9, title: "Presencia escénica y adaptación a medios", topics: "" },
    { number: 10, title: "Entrevistas y preguntas del jurado", topics: "" },
    { number: 11, title: "Pregunta final: criterio, impacto y síntesis", topics: "" },
    { number: 12, title: "Simulación final y plan de continuidad", topics: "", live: "all" },
  ],
  faqs: [
    {
      question: "¿Para quién es el curso de oratoria para certámenes de belleza?",
      answer: "Para participantes de certámenes de belleza que quieren prepararse para la entrevista con el jurado, la pregunta final, la presencia escénica y las entrevistas en medios.",
    },
    {
      question: "¿Qué incluye el curso?",
      answer: `12 clases de 75 minutos, cuaderno de trabajo interactivo en el campus con tus respuestas guardadas y ${COMMON_TRUNK.charAt(0).toLowerCase()}${COMMON_TRUNK.slice(1)}`,
    },
    {
      question: "¿En qué modalidades se imparte el curso para certámenes de belleza?",
      answer:
        "En dos: autodidacta, a tu ritmo en el campus y con las clases 1, 6 y 12 en vivo junto al grupo para presentar tu discurso y recibir evaluación; y mentoría en vivo, con las 12 clases por Zoom o presenciales. La autodidacta tiene un precio 20 % menor que la modalidad grupal.",
    },
    {
      question: "¿Cómo se prepara la pregunta final de un certamen?",
      answer:
        "El curso entrena agilidad mental, pensamiento crítico y síntesis para responder con criterio, impacto y autenticidad en pocos segundos, con un banco de preguntas para practicar y simulaciones.",
    },
  ],
};

export const COURSES: CatalogCourse[] = [HABLA_CON_IMPACTO, CERTAMEN_DE_BELLEZA];

const absolute = (path: string) => `${SITE_URL}${path}`;

export const ORGANIZATION_LD = {
  "@type": "EducationalOrganization",
  "@id": `${SITE_URL}/academia#organization`,
  name: ACADEMY_NAME,
  url: absolute("/academia"),
  slogan: METHOD_MOTTO,
  description: `${METHOD_PROMISE} Academia de oratoria, hablar en público, comunicación efectiva y pensamiento crítico fundada por Fernando Zea.`,
  founder: { "@type": "Person", name: "Fernando Zea", url: SITE_URL },
  knowsAbout: ACADEMY_TOPICS,
  areaServed: ["México", "Estados Unidos", "América Latina"],
  inLanguage: "es",
};

export function courseLd(course: CatalogCourse) {
  const instances = course.modalities?.map((modality) => ({
    "@type": "CourseInstance",
    name: `${course.shortName} · Modalidad ${modality.name}`,
    courseMode: modality.courseMode,
    courseWorkload: course.duration,
    description: `${modality.summary} ${modality.liveSessions}`,
    instructor: { "@type": "Person", name: "Fernando Zea" },
    inLanguage: "es",
  })) ?? [
    {
      "@type": "CourseInstance",
      courseMode: "Blended",
      courseWorkload: course.duration,
      instructor: { "@type": "Person", name: "Fernando Zea" },
      inLanguage: "es",
    },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${absolute(course.path)}#course`,
    name: course.name,
    description: course.description,
    url: absolute(course.path),
    inLanguage: "es",
    educationalLevel: course.level,
    audience: { "@type": "Audience", audienceType: course.audience },
    teaches: course.outcomes,
    about: ACADEMY_TOPICS.slice(0, 6),
    syllabusSections: course.classes.map((item) => ({
      "@type": "Syllabus",
      name: `Clase ${item.number}: ${item.title}`,
      ...(item.topics ? { description: item.topics } : {}),
    })),
    provider: ORGANIZATION_LD,
    hasCourseInstance: instances,
  };
}

export function faqLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}
