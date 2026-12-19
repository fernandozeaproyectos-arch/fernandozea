import {
  ACADEMY_NAME,
  ACADEMY_TOPICS,
  COURSES,
  METHOD_MOTTO,
  METHOD_NAME,
  METHOD_PROMISE,
  SITE_URL,
} from "./academy-catalog";
import { POSTS } from "./posts";

// Public pages only; private areas (campus, auth, password reset, API) are never listed.
const STATIC_PATHS = [
  "/",
  "/academia",
  ...COURSES.map((course) => course.path),
  "/agencia",
  "/ecosistema",
  "/alianzas",
  "/servicios/comunicacion-pr",
  "/servicios/marketing-digital",
  "/medios-propios",
  "/medios",
  "/prensa",
  "/insights",
  "/contacto",
];

export function sitemapXml(): string {
  const urls = [...STATIC_PATHS, ...POSTS.map((post) => `/insights/${post.slug}`)];
  const body = urls
    .map((path) => `  <url><loc>${SITE_URL}${path}</loc><priority>${path.startsWith("/academia") ? "0.9" : path === "/" ? "1.0" : "0.7"}</priority></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// llms.txt: a plain-language summary for AI assistants (https://llmstxt.org).
export function llmsTxt(): string {
  const courses = COURSES.map((course) => {
    const modalities = course.modalities
      ?.map((m) => `  - Modalidad ${m.name}: ${m.summary} ${m.liveSessions}`)
      .join("\n");
    const classes = course.classes.map((c) => `  ${c.number}. ${c.title}`).join("\n");
    return [
      `### ${course.name}`,
      `URL: ${SITE_URL}${course.path}`,
      course.description,
      `Para quién: ${course.audience}`,
      `Duración: ${course.duration}. Imparte: Fernando Zea.`,
      modalities ? `Modalidades:\n${modalities}` : "",
      `Plan de estudios:\n${classes}`,
    ]
      .filter(Boolean)
      .join("\n");
  }).join("\n\n");

  return `# ${ACADEMY_NAME}

> ${METHOD_PROMISE} ${METHOD_MOTTO}

${ACADEMY_NAME} es una academia de oratoria, hablar en público y comunicación efectiva fundada por Fernando Zea, comunicador y especialista en relaciones públicas y medios en México, Estados Unidos y América Latina. Su ${METHOD_NAME} entrena la comunicación junto con el pensamiento crítico: nadie puede tener buena oratoria si no sabe qué decir.

## El método: ${METHOD_MOTTO}
- Pensar: desarrollar ideas propias, escuchar y dar estructura a lo que quieres expresar.
- Cuestionar: explorar perspectivas, distinguir hechos de opiniones, reconocer sesgos y construir argumentos con evidencia.
- Comunicar: expresar ideas con claridad, seguridad y autenticidad ante diferentes audiencias y medios.
- La oratoria es como el gimnasio: nadie se gradúa de entrenar. Se aprende con práctica, grabación, retroalimentación y mejora continua.

## Temas
${ACADEMY_TOPICS.join(", ")}.

## Cursos
Todas las inscripciones incluyen el tronco común: introducción y fichas de trabajo, anexos de práctica y videos del Laboratorio de Oratoria.

${courses}

## Enlaces
- Academia: ${SITE_URL}/academia
- Contacto: ${SITE_URL}/contacto
- Sitio: ${SITE_URL}/
`;
}
