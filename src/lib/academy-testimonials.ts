/**
 * Testimonios en video de la Academia.
 *
 * Para agregar uno nuevo:
 *  1. Sube el video y su portada a public/academia/testimonios/<id>.mp4 y <id>.webp.
 *  2. Guarda los subtítulos en src/content/testimonios/<id>.vtt (WebVTT, en español).
 *  3. Agrega una línea a TESTIMONIALS con el mismo <id>.
 * Los subtítulos se usan en el reproductor y como transcripción legible para buscadores e IA.
 */
import { siteUrl } from "./public-seo";
import { academyName } from "./academy-courses";

const captionText = import.meta.glob<string>("../content/testimonios/*.vtt", {
  query: "?raw",
  import: "default",
  eager: true,
});
const captionUrl = import.meta.glob<string>("../content/testimonios/*.vtt", {
  query: "?url",
  import: "default",
  eager: true,
});

type TestimonialEntry = {
  id: string;
  title: string;
  /** Curso que tomó la persona. */
  course: string;
  /** Fecha de publicación (AAAA-MM-DD). */
  uploadDate: string;
};

const TESTIMONIALS: TestimonialEntry[] = [
  {
    id: "testimonio-2",
    title: "Seguridad y autenticidad al comunicar",
    course: "Clases de oratoria",
    uploadDate: "2026-11-30",
  },
  {
    id: "testimonio-3",
    title: "Más confianza frente al público",
    course: "Clases de oratoria",
    uploadDate: "2026-11-30",
  },
  {
    id: "testimonio-1",
    title: "Mejorar la forma de expresarse",
    course: "Clases de oratoria",
    uploadDate: "2026-11-30",
  },
];

/** Convierte un WebVTT en texto corrido, sin tiempos ni encabezados. */
export function vttToText(vtt: string) {
  return vtt
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split("\n")
        .filter((line) => line && !line.includes("-->") && !/^(WEBVTT|NOTE|\d+$)/.test(line))
        .join(" "),
    )
    .filter(Boolean)
    .join(" ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function vttSeconds(vtt: string) {
  const ends = [...vtt.matchAll(/--> (\d+):(\d+):(\d+)\.(\d+)/g)];
  const last = ends.at(-1);
  if (!last) return 0;
  return Math.ceil(Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]) + Number(last[4]) / 1000);
}

export const academyTestimonials = TESTIMONIALS.map((entry) => {
  const key = `../content/testimonios/${entry.id}.vtt`;
  const vtt = captionText[key] ?? "";
  const asset = `/academia/testimonios/${entry.id}`;
  return {
    ...entry,
    video: `${asset}.mp4`,
    poster: `${asset}.webp`,
    captions: captionUrl[key],
    transcript: vttToText(vtt),
    seconds: vttSeconds(vtt),
  };
});

export type AcademyTestimonial = (typeof academyTestimonials)[number];

export function testimonialSchema(item: AcademyTestimonial) {
  return {
    "@type": "VideoObject",
    "@id": `${siteUrl}/academia#${item.id}`,
    name: `Testimonio: ${item.title}`,
    description: `Testimonio de una alumna de la ${academyName}: ${item.title.toLowerCase()}.`,
    thumbnailUrl: siteUrl + item.poster,
    contentUrl: siteUrl + item.video,
    uploadDate: item.uploadDate,
    duration: `PT${item.seconds}S`,
    inLanguage: "es",
    transcript: item.transcript,
  };
}
