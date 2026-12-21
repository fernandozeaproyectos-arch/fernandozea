export type CtaTo =
  "/servicios/comunicacion-pr" | "/servicios/marketing-digital" | "/medios-propios";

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

const PR = {
  label: "Ver servicio de Comunicación y PR",
  to: "/servicios/comunicacion-pr",
} as const;
const MD = {
  label: "Ver servicio de Marketing Digital",
  to: "/servicios/marketing-digital",
} as const;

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
  {
    slug: "medios-ganados-propios-pagados",
    title: "Medios ganados, propios y pagados: qué aporta cada canal",
    category: "Posicionamiento en Medios",
    summary:
      "Cobertura editorial, publicaciones en medios propios y publicidad cumplen funciones distintas. Entenderlas evita expectativas equivocadas y mezclas poco transparentes.",
    cta: { label: "Conocer los medios propios", to: "/medios-propios" },
    body: [
      "Muchas empresas hablan de “salir en medios” como si fuera una sola cosa. En realidad hay tres caminos distintos, con reglas, costos y beneficios diferentes. Confundirlos lleva a pagar por lo que no se obtiene o a prometer lo que no se puede garantizar.",
      "## Medios ganados: credibilidad prestada",
      "Son notas, entrevistas o menciones que un medio decide publicar por criterio editorial propio. Su valor principal es la credibilidad: un tercero considera que tu historia es relevante. A cambio, no controlas si se publica, cuándo, ni con qué enfoque. Sirven para construir reputación, posicionar voceros y respaldar decisiones de compra de alto valor.",
      "## Medios propios: control y constancia",
      "Son los canales que tú operas o en los que contratas un espacio identificado: tu sitio, tu blog, tu boletín o una publicación comercial en un medio digital. Aquí controlas el mensaje y los tiempos. Funcionan para explicar a fondo tu oferta, mantener presencia constante y tener contenido propio que compartir con prospectos.",
      "## Medios pagados: alcance inmediato",
      "Es la publicidad: anuncios en buscadores, redes sociales, banners o espacios patrocinados. Compras alcance y segmentación, y puedes medir el resultado con bastante precisión. Su límite es que el público sabe que es publicidad, por lo que la confianza se construye más lento.",
      "## Cómo combinarlos",
      "Una combinación sensata suele empezar por contenido propio sólido, que después se amplifica con pauta y se respalda con cobertura ganada cuando hay una historia genuina. Lo que se gana en un canal puede reutilizarse en otro: una entrevista puede citarse en tu sitio y promoverse con anuncios.",
      "## Transparencia ante todo",
      "Una publicación comercial debe identificarse como tal. Presentarla como cobertura editorial independiente daña la confianza del lector, del medio y, a la larga, de tu marca. Lo profesional es elegir el canal adecuado para cada objetivo y comunicarlo con claridad.",
      "Antes de invertir, define qué necesitas: credibilidad, control del mensaje o alcance. La respuesta te dirá qué canal priorizar.",
    ],
  },
  {
    slug: "preparar-vocero-entrevista-medios",
    title: "Cómo preparar a un vocero para una entrevista en medios",
    category: "Relaciones Públicas",
    summary:
      "Una guía práctica para definir mensajes clave, anticipar preguntas difíciles y responder con claridad sin especular.",
    cta: PR,
    body: [
      "Una entrevista puede fortalecer la reputación de una empresa o generar un problema que tarda meses en corregirse. La diferencia casi siempre está en la preparación, no en el carisma del vocero.",
      "## Define tres mensajes clave",
      "Antes de cualquier entrevista, el vocero debe saber qué quiere que el público recuerde. Tres mensajes son suficientes: más se diluyen. Cada uno debe poder decirse en una frase y respaldarse con un dato verificable o un ejemplo concreto.",
      "## Conoce al medio y al periodista",
      "Revisa qué ha publicado el medio sobre el tema y sobre tu sector. Entender su enfoque y su audiencia ayuda a ajustar el nivel de detalle y el lenguaje. No es lo mismo una sección de negocios que un programa de radio de interés general.",
      "## Anticipa las preguntas difíciles",
      "Haz una lista honesta de las preguntas que preferirías no recibir: resultados negativos, competencia, polémicas del sector. Prepara respuestas breves y veraces. Ensayarlas en voz alta reduce la improvisación.",
      "## Responde con claridad",
      "Respuestas cortas, ejemplos concretos y lenguaje sin tecnicismos. Si una pregunta se desvía, responde lo que corresponde y regresa con naturalidad a un mensaje clave, sin evadir de forma evidente.",
      "## No especules",
      "Si no tienes la información o no está confirmada, dilo: “No tengo ese dato en este momento; lo verifico y se lo comparto”. Especular para llenar un silencio es una de las fuentes más comunes de titulares no deseados. Tampoco existe el “fuera de micrófono” garantizado.",
      "## Después de la entrevista",
      "Agradece, envía la información que quedó pendiente y registra lo aprendido. Cada entrevista mejora la siguiente.",
      "Un vocero preparado no recita un guion: conoce sus mensajes, sus límites y el contexto. Esa preparación es parte central del posicionamiento de una empresa en medios.",
    ],
  },
  {
    slug: "sitio-con-visitas-sin-prospectos",
    title: "Tu sitio recibe visitas, pero no genera prospectos: qué revisar",
    category: "Desarrollo Web y SEO",
    summary:
      "Antes de invertir más en tráfico, revisa la oferta, la navegación, las llamadas a la acción, los formularios, la experiencia móvil y la medición.",
    cta: MD,
    body: [
      "Cuando un sitio tiene visitas pero no genera contactos, la reacción habitual es comprar más tráfico. Casi siempre conviene lo contrario: primero entender por qué quienes ya llegan no avanzan.",
      "## Claridad de la oferta",
      "En los primeros segundos, el visitante debe entender qué haces, para quién y por qué elegirte. Si el encabezado habla de valores genéricos en lugar de un problema concreto que resuelves, muchos se irán sin leer más.",
      "## Navegación",
      "Menús con demasiadas opciones o nombres internos que el cliente no entiende generan confusión. Agrupa los servicios por la necesidad del cliente y asegúrate de que cualquier página importante esté a uno o dos clics.",
      "## Llamadas a la acción",
      "Cada página debería invitar a un siguiente paso claro: solicitar propuesta, agendar una llamada o escribir por WhatsApp. Un botón visible y con texto específico funciona mejor que un “Enviar” al final de la página.",
      "## Formularios",
      "Pide solo lo indispensable. Cada campo adicional es una razón para abandonar. Confirma el envío con un mensaje claro y responde en el tiempo que prometes.",
      "## Experiencia móvil",
      "Revisa el sitio en un teléfono real: velocidad de carga, tamaño de los textos, botones fáciles de tocar y formularios que no se desacomoden. Una buena parte de las visitas llega desde móvil.",
      "## Medición",
      "Sin medición no hay diagnóstico. Configura eventos para envíos de formulario, clics en WhatsApp y llamadas. Así sabrás qué páginas y qué fuentes de tráfico generan contactos reales, y cuáles no.",
      "## SEO con intención",
      "Atraer búsquedas que no se relacionan con lo que vendes infla las visitas sin generar prospectos. Prioriza términos que reflejen una necesidad real de tu cliente.",
      "Corregir estos puntos suele mejorar el rendimiento del tráfico que ya tienes. Después, invertir en atraer más visitas tiene mucho más sentido.",
    ],
  },
  {
    slug: "campanas-digitales-que-medir",
    title: "Campañas digitales: qué medir además de clics e impresiones",
    category: "Publicidad Digital",
    summary:
      "Clics e impresiones dicen poco por sí solos. Conectar inversión, prospectos, conversiones y calidad de oportunidades permite decidir mejor.",
    cta: MD,
    body: [
      "Los reportes de campañas suelen abrir con impresiones y clics porque son fáciles de obtener. Pero un anuncio con muchos clics puede no generar un solo cliente. Medir bien significa conectar la inversión con lo que realmente importa al negocio.",
      "## Empieza por el objetivo",
      "No se mide igual una campaña de reconocimiento de marca que una de generación de prospectos o de ventas en línea. Define el objetivo antes de lanzar y elige las métricas que lo reflejan. Las métricas solo tienen sentido según el objetivo y el modelo de negocio.",
      "## Prospectos y conversiones",
      "Cuenta las acciones que acercan a una venta: formularios enviados, mensajes por WhatsApp, llamadas, registros o compras. Configurar estas conversiones correctamente es el paso que más cambia la calidad de las decisiones.",
      "## Costo por resultado",
      "Divide la inversión entre el resultado que buscas: costo por prospecto, por cita agendada o por venta. Esta cifra permite comparar campañas y canales con un mismo criterio.",
      "## Calidad de las oportunidades",
      "Diez prospectos que nunca responden valen menos que dos que sí compran. Pide al equipo comercial que registre qué contactos resultaron en conversaciones serias y cuáles no. Esa retroalimentación permite ajustar segmentación y mensajes.",
      "## Ciclo de venta",
      "Si tu venta tarda semanas o meses, el resultado de una campaña no se verá al día siguiente. Evalúa en ventanas de tiempo acordes a tu ciclo y evita apagar campañas antes de que tengan oportunidad de madurar.",
      "## Cuidado con las comparaciones",
      "Los promedios de otras industrias rara vez aplican a tu caso. Compara contra tu propio historial y mejora a partir de ahí.",
      "Clics e impresiones siguen siendo útiles para diagnosticar anuncios, pero la pregunta final es otra: ¿cuánto cuesta conseguir una oportunidad real y cuántas se convierten en clientes?",
    ],
  },
  {
    slug: "automatizar-seguimiento-comercial-ia",
    title: "Automatizar el seguimiento comercial con IA sin perder el trato humano",
    category: "IA y Automatización",
    summary:
      "Un flujo práctico para recibir, clasificar y dar seguimiento a prospectos con apoyo de IA, manteniendo revisión humana, privacidad y control de errores.",
    cta: MD,
    body: [
      "La inteligencia artificial puede ayudar a que ningún prospecto se quede sin respuesta. Bien implementada, libera tiempo del equipo; mal implementada, genera mensajes fríos, errores y desconfianza.",
      "## 1. Recibir en un solo lugar",
      "Centraliza los contactos que llegan por formulario, WhatsApp, correo o redes en una misma lista o sistema. Sin este paso, cualquier automatización trabaja con información incompleta.",
      "## 2. Clasificar",
      "La IA puede ayudar a identificar el tipo de solicitud, el servicio de interés y la urgencia a partir del mensaje. Esa clasificación es una sugerencia: una persona debe poder corregirla fácilmente.",
      "## 3. Responder primero, rápido y con claridad",
      "Un acuse de recibo inmediato, que diga qué sigue y cuándo, mejora la experiencia. Evita que el mensaje automático simule ser una persona o haga promesas que el equipo no ha validado.",
      "## 4. Seguimiento con revisión humana",
      "La IA puede redactar borradores de seguimiento o resumir conversaciones, pero las propuestas, precios y compromisos deben revisarse antes de enviarse. El juicio comercial sigue siendo humano.",
      "## Privacidad",
      "Recaba solo los datos necesarios, informa cómo se usarán y verifica qué hacen las herramientas con la información que les compartes. Evita cargar datos sensibles en servicios sin revisar sus condiciones.",
      "## Control de errores",
      "Revisa periódicamente una muestra de clasificaciones y respuestas. Define qué hacer cuando la automatización falla y quién lo detecta. Un error repetido en automático afecta a muchos contactos a la vez.",
      "## Qué no conviene automatizar",
      "Quejas, situaciones delicadas, negociaciones y clientes de alto valor merecen atención directa. Si una respuesta equivocada puede dañar la relación, déjala en manos de una persona.",
      "La meta no es reemplazar al equipo, sino que dedique su tiempo a las conversaciones que más lo requieren.",
    ],
  },
  {
    slug: "reporte-marketing-para-decidir",
    title: "Qué debe mostrar un reporte de marketing para ayudar a decidir",
    category: "Analítica y E-commerce",
    summary:
      "Una estructura sencilla para relacionar objetivos, canales, tráfico, conversiones, ventas y próximos pasos, sin reportes llenos de métricas sin contexto.",
    cta: MD,
    body: [
      "Un buen reporte de marketing no es el más largo, sino el que permite tomar una decisión. Muchos reportes acumulan gráficas sin explicar qué significan ni qué hacer después.",
      "## 1. Objetivo del periodo",
      "Abre recordando qué se buscaba: más prospectos, más ventas en línea, mayor reconocimiento. Todo lo demás se lee en relación con ese objetivo.",
      "## 2. Resultado principal",
      "Una o dos cifras que respondan directamente al objetivo, comparadas con el periodo anterior o con la meta. Si el objetivo eran prospectos, el número de prospectos va primero, no las visitas.",
      "## 3. Canales",
      "Muestra qué aportó cada canal: búsqueda orgánica, anuncios, redes, correo, referidos. Incluye inversión y resultado por canal para ver dónde rinde mejor cada peso.",
      "## 4. Del tráfico a la venta",
      "Relaciona las etapas: visitas, conversiones (formularios, mensajes, carritos) y ventas o cierres. En e-commerce, añade ticket promedio y tasa de abandono de carrito. Ver el recorrido completo ayuda a ubicar dónde se pierde la oportunidad.",
      "## 5. Contexto",
      "Explica lo que influyó: temporadas, cambios en el sitio, campañas nuevas, problemas técnicos. Una cifra sin contexto se presta a conclusiones equivocadas.",
      "## 6. Próximos pasos",
      "Cierra con tres o cuatro acciones concretas: qué se mantiene, qué se ajusta y qué se prueba. Este es el apartado que convierte el reporte en una herramienta de decisión.",
      "## Cómo evitar el exceso de métricas",
      "Si una métrica no cambia ninguna decisión, probablemente no necesita estar en el resumen. Puede ir en un anexo para quien quiera profundizar.",
      "Un reporte útil se puede leer en cinco minutos y deja claro qué funcionó, qué no y qué sigue.",
    ],
  },
  {
    slug: "adaptar-comunicacion-nuevo-mercado",
    title: "Cómo adaptar la comunicación de una empresa al entrar en otro mercado",
    category: "Comunicación Internacional",
    summary:
      "Entrar a otro país exige ajustar mensajes, referencias, voceros y canales, no solo traducir. Claves para hacerlo con criterio.",
    cta: PR,
    body: [
      "Cuando una empresa llega a un nuevo mercado, es tentador traducir sus materiales y replicar lo que funcionó en casa. Pero un mensaje correcto en un país puede sonar lejano, confuso o incluso inadecuado en otro, aunque se comparta el idioma.",
      "## Más allá de la traducción",
      "Entre México, Estados Unidos y Colombia hay diferencias de vocabulario, tono y formalidad. Incluso dentro de un mismo país cambian según la región o el sector. Conviene que alguien familiarizado con el mercado revise cada mensaje, no solo la gramática.",
      "## Ajusta las referencias",
      "Ejemplos, casos, unidades, fechas comerciales y referencias culturales deben tener sentido para el nuevo público. Un argumento que se apoya en algo conocido en un país puede no significar nada en otro.",
      "## Revisa la propuesta de valor",
      "Lo que diferencia a tu empresa en un mercado puede ser común en otro. Investiga qué ofrece la competencia local y qué valora el cliente antes de definir tus mensajes principales.",
      "## Elige voceros con credibilidad local",
      "Un vocero que conoce el mercado, o que se apoya en aliados locales, suele generar más confianza. Prepáralo con el contexto del país y con las preguntas que probablemente harán los medios locales.",
      "## Canales y medios",
      "El peso de la televisión, la radio, los medios digitales, los podcasts y las redes varía en cada mercado. Identifica los medios relevantes para tu sector y cómo prefieren recibir información.",
      "## Consistencia de marca",
      "Adaptar no significa cambiar de identidad. Define qué elementos son fijos (valores, promesa, identidad visual) y cuáles se ajustan localmente (tono, ejemplos, canales).",
      "## Escucha antes de hablar",
      "Monitorea la conversación del sector en el nuevo mercado durante un tiempo antes del lanzamiento. Así detectarás temas sensibles y oportunidades.",
      "Entrar bien comunicado a otro mercado ahorra correcciones costosas y acelera la construcción de confianza.",
    ],
  },
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}
