/**
 * llms.txt (https://llmstxt.org): ficha en texto plano para asistentes de IA.
 * Se genera con los mismos datos que la página de la Academia, así nunca se desactualiza.
 */
import { academyCoursePath, academyCourses, academyName } from "./academy-courses";
import {
  ACCESS_POLICY,
  CLASS_POLICY,
  TAX_NOTE,
  ACADEMY_FAQ,
  ACADEMY_MOTTO,
  ACADEMY_PHILOSOPHY,
  HOW_IT_WORKS,
  INCLUDED,
  INSTRUCTOR,
  LEARNING_OUTCOMES,
} from "./academy-content";
import {
  CONTINUOUS_MODALITIES,
  COURSE_MODALITIES,
  EXTRA_SESSION,
  paymentAmount,
  paymentSchedule,
  planTotal,
} from "./academy-pricing";
import { academyTestimonials } from "./academy-testimonials";
import { getSyllabus } from "./academy-syllabus";
import { siteUrl } from "./public-seo";

export function llmsTxt() {
  const courses = academyCourses.filter(({ kind }) => kind === "course");
  const approaches = academyCourses.filter(({ kind }) => kind === "approach");
  const continuous = academyCourses.find(({ kind }) => kind === "program");

  const courseText = courses
    .map((course) =>
      [
        `### ${course.label}`,
        `URL: ${siteUrl}${academyCoursePath(course.slug)}`,
        course.description,
        `Para quién: ${course.audience}`,
        `Temas: ${course.topics.map(({ title, detail }) => `${title} (${detail})`).join("; ")}`,
        getSyllabus(course.slug)
          ? `Plan de estudios: ${getSyllabus(course.slug)
              .map(({ title }, index) => `${index + 1}. ${title}`)
              .join("; ")}`
          : "",
        approaches.some((a) => a.course === course.slug)
          ? `Enfoques: ${approaches
              .filter((a) => a.course === course.slug)
              .map((a) => `${a.label} (${siteUrl}${academyCoursePath(a.slug)})`)
              .join(", ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");

  const modalityText = COURSE_MODALITIES.map((mode) => {
    const plans = mode.plans
      .map(
        (plan) =>
          `${mode.plans.length > 1 ? `${plan.title} (${plan.participants}): ` : ""}${paymentAmount(planTotal(plan, "mxn"), "mxn")} MXN o ${paymentAmount(planTotal(plan, "usd"), "usd")}, en ${plan.payments.length} pagos ${paymentSchedule(plan)}`,
      )
      .join("; ");
    return `- ${mode.title}: ${mode.summary} Clases en vivo de ${mode.minutes} minutos. ${plans}.`;
  }).join("\n");

  const continuousText = CONTINUOUS_MODALITIES.map(
    (mode) =>
      `- ${mode.title} (${mode.minutes} min por clase): personalizado ${paymentAmount(mode.mxn.personalized, "mxn")} MXN o ${paymentAmount(mode.usd.personalized, "usd")} al mes.`,
  ).join("\n");

  return `# ${academyName}

> ${ACADEMY_PHILOSOPHY} ${ACADEMY_MOTTO}

La ${academyName} enseña oratoria, hablar en público y comunicación efectiva con el Método Fernando Zea, que entrena la comunicación junto con el pensamiento crítico: primero se piensa qué decir, se cuestiona y después se comunica con claridad, seguridad y autenticidad. Clases en español, por Zoom desde cualquier país o presenciales solo en la Zona Providencia de Guadalajara, Jalisco, México. Para empresas, instituciones y grupos grandes hay programas con precios especiales.

## El método: ${ACADEMY_MOTTO}
- Pensar: desarrollar ideas propias, escuchar y dar estructura a lo que quieres expresar.
- Cuestionar: explorar distintas perspectivas y construir argumentos con criterio y pensamiento independiente.
- Comunicar: expresar ideas con claridad, seguridad y autenticidad ante diferentes audiencias.

## Quién enseña
${INSTRUCTOR.name}, fundador de la ${academyName}. ${INSTRUCTOR.summary}
${INSTRUCTOR.highlights.map((item) => `- ${item.title}: ${item.detail}`).join("\n")}
Trayectoria completa: ${siteUrl}/

## Cursos (12 clases cada uno)
${courseText}

## Modalidades e inversión (mismo precio para cualquier curso)
${modalityText}
Todos los cursos son personalizados. La modalidad autodidacta, a diferencia de los cursos solo grabados, incluye tres sesiones individuales en vivo con el maestro (clases 1, 6 y 12). Si se inscriben juntas 2 personas, cada una paga 30 % menos que el personalizado; de 3 a 6 personas, 50 % menos. Más de 6 personas o empresas: cotización especial. ${ACCESS_POLICY} ${CLASS_POLICY} Sesión individual adicional para autodidactas: ${paymentAmount(EXTRA_SESSION.mxn, "mxn")} MXN más IVA (${paymentAmount(EXTRA_SESSION.usd, "usd")}). Precios vigentes hasta el 28 de febrero de 2027. ${TAX_NOTE} Se emite factura en México y se aceptan dólares por PayPal o ARQ.

## Qué incluye cada curso
${INCLUDED.map((item) => `- ${item.title}${item.soon ? " (próximamente)" : ""}: ${item.detail}`).join("\n")}

## Cómo se avanza
${HOW_IT_WORKS.map((step, index) => `${index + 1}. ${step.title}: ${step.detail}`).join("\n")}

## Al terminar podrás
${LEARNING_OUTCOMES.map((outcome) => `- ${outcome}`).join("\n")}

## ${continuous?.label ?? "Entrenamiento Continuo"} (práctica mensual abierta al público, sin permanencia)
${continuous?.description ?? ""}
URL: ${siteUrl}${academyCoursePath(continuous?.slug ?? "entrenamiento-continuo")}
${continuousText}

## Preguntas frecuentes
${ACADEMY_FAQ.map(({ question, answer }) => `### ${question}\n${answer}`).join("\n\n")}

## Testimonios (transcripción)
${academyTestimonials.map((item) => `- ${item.name}: "${item.transcript}"`).join("\n")}

## Enlaces
- Academia: ${siteUrl}/academia
- Contacto: ${siteUrl}/contacto
- Sitio de Fernando Zea: ${siteUrl}/
`;
}
