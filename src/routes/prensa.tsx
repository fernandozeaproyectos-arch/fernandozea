import { publicSeo, personId, siteUrl, structuredData } from "@/lib/public-seo";
import { PressVideos } from "@/components/site/PressVideos";
import {
  PRESS_VIDEOS,
  PRESS_VIDEOS_OUTLET,
  pressVideoIsoDuration,
} from "@/lib/press-videos";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { PageShell, SectionLabel } from "@/components/site/PageShell";

type Cat = "Entrevistas y perfiles" | "Prensa, radio y video" | "Conferencias y eventos" | "Colaboraciones en medios vinculados";

type Ref = {
  medio: string;
  title: string;
  date?: string;
  year?: string;
  role: string;
  url: string;
  cat: Cat;
  tag?: string;
  extra?: { label: string; url: string };
};

const REFS: Ref[] = [
  { cat: "Entrevistas y perfiles", medio: "Aristegui Noticias", date: "8 nov 2016", year: "2016", title: "Verdadera riqueza está más en la libertad que en la posesión", role: "Entrevistado", url: "https://aristeguinoticias.com/0811/mexico/verdadera-riqueza-esta-mas-en-la-libertad-que-en-la-posesion-experto-financiero/" },
  { cat: "Entrevistas y perfiles", medio: "Diario de Querétaro", date: "5 ago 2026", year: "2026", title: "Fernando Zea: que te elijan no es casualidad", role: "Entrevistado / especialista", url: "https://oem.com.mx/diariodequeretaro/tendencias/fernando-zea-que-te-elijan-no-es-casualidad-31442193" },
  { cat: "Entrevistas y perfiles", medio: "Univision Houston", date: "8 ene 2025", year: "2025", title: "Fernando Zea: La fórmula innovadora de Sinergia Empresarial", role: "Entrevistado", url: "https://www.univision.com/local/houston-kxln/fernando-zea-la-formula-innovadora-de-sinergia-empresarial" },
  { cat: "Entrevistas y perfiles", medio: "Latitud Megalópolis", date: "23 ene 2025", year: "2025", title: "Fernando Zea: una visión empresarial con propósito", role: "Entrevistado", url: "https://latitudmegalopolis.com/2025/01/23/fernando-zea-una-vision-empresarial-con-proposito/" },
  { cat: "Entrevistas y perfiles", medio: "Diario Basta!", date: "16 ene 2025", year: "2025", title: "Fernando Zea lanza en plataforma la fórmula innovadora de Sinergia Empresarial", role: "Entrevistado", url: "https://diariobasta.com/2025/01/16/fernando-zea-lanza-en-plataforma-la-formula-innovadora-de-sinergia-empresarial/" },
  { cat: "Entrevistas y perfiles", medio: "NW Noticias", date: "10 ene 2025", year: "2025", title: "Sinergia Empresarial: La visión del ecosistema empresarial de Fernando Zea", role: "Perfilado como fundador y director", url: "https://nwnoticias.com/2025/01/10/sinergia-empresarial-la-vision-del-ecosistema-empresarial-de-fernando-zea", extra: { label: "Republicación en Yahoo", url: "https://es-us.noticias.yahoo.com/sinergia-empresarial-visi%C3%B3n-ecosistema-empresarial-002620629.html" } },
  { cat: "Entrevistas y perfiles", medio: "YouTube · Notitrece de la noche", title: "Katya Reyes entrevistó a Fernando Zea, Experto en Negocios", role: "Entrevistado", url: "https://www.youtube.com/watch?v=McgHIaEeDu4" },
  { cat: "Prensa, radio y video", medio: "Gobierno de Zapopan", date: "22 nov 2018", year: "2018", title: "Llega Rocket Sessions a la Escuela Bancaria y Comercial Campus Guadalajara", role: "Participante y conductor de Capitaliza tu Talento", url: "https://www.zapopan.gob.mx/llega-rocket-sessions-a-la-escuela-bancaria-y-comercial-campus-guadalajara/" },
  { cat: "Prensa, radio y video", medio: "Revista EBC · Ventana núm. 97", title: "Mención de su participación en Rocket Sessions", role: "Participante", url: "https://www.materialesebc.mx/ventana/97/ventana_ebc_num97.pdf" },
  { cat: "Prensa, radio y video", medio: "Players of Life", date: "3 abr 2019", year: "2019", title: "Conferencia “Ventas más eficaces”", role: "Participante", url: "https://playersoflife.com/guadalajara/conferencia-ventas-mas-eficaces/" },
  { cat: "Prensa, radio y video", medio: "MVS Negocios", date: "20 ago 2026", year: "2026", title: "Comercio fronterizo y retos económicos de Jalisco — entrevista a Mauro Garza", role: "Colaborador y entrevistador", url: "https://omny.fm/shows/mvs-negocios/mvs-negocios-con-arlenne-mu-oz-20-agosto-2026-comercio-fronterizo-m-xico-eu-retos-econ-micos-en-jalisco-y-agenda-cultural-mvs-negocios" },
  { cat: "Prensa, radio y video", medio: "MVS Negocios", date: "28 ago 2026", year: "2026", title: "Claves de Sinergia y la propuesta de Bloody Benders", role: "Colaborador especial", url: "https://omny.fm/shows/mvs-negocios/mvs-negocios-con-arlenne-mu-oz-28-agosto-2026-claves-de-sinergia-y-la-propuesta-de-bloody-benders" },
  { cat: "Prensa, radio y video", medio: "MVS Negocios", date: "18 sep 2026", year: "2026", title: "Huawei Connect y retos empresariales de Jalisco — entrevista a Fernando Zea y Luis Beas", role: "Entrevistado / colaborador", url: "https://omny.fm/shows/mvs-negocios/mvs-negocios-con-arlenne-mu-oz-18-septiembre-2026-huawei-connect-retos-empresariales-en-jalisco-y-riesgos-de-pagos-digitales-con-codi-y-dimo" },
  { cat: "Prensa, radio y video", medio: "MVS Negocios", date: "24 sep 2026", year: "2026", title: "Los 10 mejores empresarios de Jalisco", role: "Colaborador", url: "https://omny.fm/shows/mvs-negocios/mvs-negocios-con-arlenne-mu-oz-24-septiembre-2026-energ-as-limpias-los-mejores-empresarios-de-m-xico-y-el-an-lisis-financiero-de-pemex-mvs-negocios" },
  { cat: "Prensa, radio y video", medio: "MVS Negocios", title: "Cumbre WTTC — entrevista con Gustavo Staufert", role: "Presenta la entrevista", url: "https://omny.fm/shows/mvs-negocios/mvs-negocios-con-arlenne-mu-oz-cumbre-wttc-en-malta-gasto-en-conciertos-y-nueva-ley-de-econom-a-digital" },
  { cat: "Conferencias y eventos", medio: "Blockchain Land Nuevo León", year: "2022", title: "Panel “Oportunidades de negocio en la Web 3.0” (2022)", role: "Participante", tag: "Agenda del evento", url: "https://blockchain-land.io/agenda/completa/" },
  { cat: "Conferencias y eventos", medio: "Mundo Ejecutivo Estado de México", date: "8 abr 2025", year: "2025", title: "Conferencia “Inteligencia Artificial vs. Inteligencia Emocional” en Talent Land México 2025", role: "Conferencista anunciado", url: "https://mundoejecutivoedomex.com.mx/marketing/ia-o-ie-el-gran-dilema-del-liderazgo-moderno-en-talent-land-mexico-2025/" },
  { cat: "Conferencias y eventos", medio: "Referéndum", date: "22 abr 2025", year: "2025", title: "Fernando Zea desafía a la IA con inteligencia emocional en Talent Land", role: "Conferencista y entrevistado", url: "https://referendum.com.mx/estilo-de-vida/fernando-zea-desafia-a-la-ia-con-inteligencia-emocional-en-talent-land/" },
  { cat: "Conferencias y eventos", medio: "Innovation Fest Jalisco", year: "2025", title: "Presentación “IA vs Inteligencia Emocional” (2025)", role: "Conferencista", tag: "Agenda del evento", url: "https://innovationfest.jalisco.gob.mx/" },
  { cat: "Conferencias y eventos", medio: "Noti.mx", date: "29 dic 2025", year: "2025", title: "Presentación del libro “Empresas familiares que trascienden” en la FIL Guadalajara 2025", role: "Participante en conversación con el autor", url: "https://noti.mx/2025/12/29/en-el-marco-de-la-feria-internacional-del-libro-de-guadalajara-2025-se-presento-empresas-familiares-que-trascienden-la-obra-mas-reciente-del-asesor-de-empresas-familiares-y-especialista-en-blindaje-p/" },
  { cat: "Colaboraciones en medios vinculados", medio: "Sinergia Empresarial", date: "30 jul 2026", year: "2026", title: "La coherencia genera confianza, no el ruido", role: "Mencionado (artículo firmado por Gabriela Zavala)", tag: "Medio vinculado", url: "https://sinergiaempresarial.mx/noticia/fernando-zea-la-coherencia-genera-confianza-no-el-ruido-vy5a3krs" },
  { cat: "Colaboraciones en medios vinculados", medio: "Sinergia Empresarial", date: "17 feb 2025", year: "2025", title: "Entrevista con Geraldina Herrera, presidenta de Fundación Expo Guadalajara", role: "Entrevistador", tag: "Medio vinculado", url: "https://sinergiaempresarial.mx/2025/02/entrevista-con-geraldina-herrera-el-impacto-social-y-empresarial-de-fundacion-expo-guadalajara/" },
  { cat: "Colaboraciones en medios vinculados", medio: "Dinero & Negocios", date: "enero 2024", year: "2024", title: "Entrevista a José María “Don Chema” Hernández, fundador de Grupo Pepe", role: "Director general y entrevistador", tag: "Medio vinculado", url: "https://www.marcusdantus.com/libraries/sites/7/assets/File/ENE24DYNDIG.pdf" },
  { cat: "Colaboraciones en medios vinculados", medio: "FRANJAL", title: "Agradecimiento por la entrevista a Gabriela Zavala para Dinero & Negocios", role: "Entrevistador", tag: "Medio vinculado", url: "https://www.linkedin.com/posts/asociaci%C3%B3n-de-franquicias-de-jalisco-franjal-624307266_gabriela-zavala-presidenta-franjal-activity-7174950553326628864-z24_" },
];

type PressLogo = {
  file: string;
  treatment?: "light" | "dark" | "silhouette" | "red";
  scale?: "scale-110" | "scale-125" | "scale-150";
};

const LOGOS: Readonly<Record<string, PressLogo>> = {
  "Latitud Megalópolis": { file: "latitud-megalopolis.png", treatment: "silhouette", scale: "scale-110" },
  "Diario Basta!": { file: "diario-basta.png", scale: "scale-110" },
  "NW Noticias": { file: "nw-noticias.png", treatment: "red" },
  "YouTube · Notitrece de la noche": { file: "notitrece.jpg", treatment: "light", scale: "scale-125" },
  "Gobierno de Zapopan": { file: "zapopan.png", treatment: "silhouette" },
  "Revista EBC · Ventana núm. 97": { file: "ebc.png", treatment: "light", scale: "scale-150" },
  "MVS Negocios": { file: "mvs-negocios.jpg", treatment: "light", scale: "scale-110" },
  "Blockchain Land Nuevo León": { file: "blockchain-land.jpg", treatment: "dark", scale: "scale-150" },
  "Mundo Ejecutivo Estado de México": { file: "mundo-ejecutivo.png", treatment: "light", scale: "scale-110" },
  "Referéndum": { file: "referendum.png", treatment: "silhouette" },
  "Innovation Fest Jalisco": { file: "innovation-fest.png" },
  "Noti.mx": { file: "notimx.jpg", treatment: "dark" },
  "Sinergia Empresarial": { file: "sinergia-empresarial.webp", treatment: "silhouette", scale: "scale-110" },
};

const logoTreatment = {
  light: "filter-[grayscale(1)_invert(1)_contrast(1.25)_brightness(1.4)] mix-blend-screen",
  dark: "grayscale contrast-150 mix-blend-screen",
  silhouette: "brightness-0 invert",
  red: "",
};

function PressLogo({ logo }: { logo: PressLogo }) {
  return (
    <div className="flex h-14 w-40 max-w-full items-center justify-start overflow-hidden">
      <img
        src={`/press/${logo.file}`}
        alt=""
        loading="lazy"
        decoding="async"
        style={logo.treatment === "red" ? { filter: "url(#press-remove-red)" } : undefined}
        className={`h-11 w-36 max-w-full origin-center object-contain ${logo.scale ?? ""} ${logo.treatment ? logoTreatment[logo.treatment] : ""}`}
      />
    </div>
  );
}

const CATS: Cat[] = ["Entrevistas y perfiles", "Prensa, radio y video", "Conferencias y eventos", "Colaboraciones en medios vinculados"];

export const Route = createFileRoute("/prensa")({
  head: () => ({
    ...publicSeo("/prensa", "Fernando Zea en Medios | Entrevistas y Trayectoria", "Consulta entrevistas, colaboraciones de radio y televisión, menciones en prensa y participaciones públicas de Fernando Zea, con enlaces a las fuentes."),
    scripts: [
      structuredData({
        "@graph": PRESS_VIDEOS.map((v) => ({
          "@type": "VideoObject",
          name: `${v.title} | Fernando Zea en ${PRESS_VIDEOS_OUTLET}`,
          description: `Fernando Zea participa como especialista financiero en Telediario de Multimedios Guadalajara: ${v.title.toLowerCase()}.`,
          thumbnailUrl: `${siteUrl}/press/multimedios/${v.slug}.webp`,
          contentUrl: `${siteUrl}/press/multimedios/${v.slug}.mp4`,
          uploadDate: `${v.date}T20:00:00-06:00`,
          duration: pressVideoIsoDuration(v.seconds),
          inLanguage: "es",
          actor: { "@id": personId },
        })),
      }),
    ],
  }),
  component: Prensa,
});

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 min-h-10 rounded-sm text-sm border transition ${active ? "border-border text-foreground bg-card" : "border-border text-muted-foreground hover:text-gold"}`}
    >
      {children}
    </button>
  );
}

function Prensa() {
  const [cat, setCat] = useState<string>("Todas");
  const list = REFS.filter((r) => cat === "Todas" || r.cat === cat);

  return (
    <PageShell>
      <section className="py-16 lg:py-24">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Prensa</SectionLabel>
          <h1 className="font-display text-3xl lg:text-5xl leading-tight">Prensa y colaboraciones</h1>
          <p className="mt-4 text-lg text-foreground">Entrevistas, notas y participaciones públicas de Fernando Zea.</p>
          <p className="mt-4 text-muted-foreground max-w-3xl leading-relaxed">
            Un registro de publicaciones y espacios en los que Fernando Zea ha participado como entrevistado, especialista, conferencista, conductor o entrevistador.
          </p>
          <Link to="/medios" className="mt-4 inline-block text-sm text-foreground hover:underline">Consultar casos profesionales →</Link>

          <div className="mt-10 flex flex-wrap gap-2">
            <Chip active={cat === "Todas"} onClick={() => setCat("Todas")}>Todas</Chip>
            {CATS.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
          </div>

          <p className="mt-6 text-sm text-muted-foreground">{list.length} de {REFS.length} referencias</p>

          <svg aria-hidden="true" className="absolute size-0" focusable="false">
            <filter id="press-remove-red" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.6 1.6 0 1 0" />
            </filter>
          </svg>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((r) => (
              <article key={r.url} className="bg-card border border-border rounded-md p-6 flex flex-col">
                {LOGOS[r.medio] && (
                  <div className="mb-3">
                    <PressLogo logo={LOGOS[r.medio]} />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider text-foreground">
                  <span>{r.medio}</span>
                  {r.tag && <span className="px-2 py-0.5 border border-border rounded-sm normal-case tracking-normal">{r.tag}</span>}
                </div>
                <h2 className="mt-3 font-display text-lg leading-snug">{r.title}</h2>
                {r.date && <p className="mt-2 text-sm text-muted-foreground">{r.date}</p>}
                <p className="mt-2 text-sm text-muted-foreground"><span className="text-foreground">Papel:</span> {r.role}</p>
                <p className="mt-1 text-xs text-muted-foreground/80">{r.cat}</p>
                <div className="mt-auto pt-5 flex flex-wrap gap-3">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 min-h-11 px-4 border border-border text-foreground rounded-sm text-sm hover:bg-gold/10 transition">
                    Ver publicación <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {r.extra && (
                    <a href={r.extra.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 min-h-11 px-3 text-sm text-muted-foreground hover:text-gold">
                      {r.extra.label} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
          {list.length === 0 && (
            <p className="mt-6 text-muted-foreground">No hay referencias con estos filtros. <button className="text-foreground underline" onClick={() => setCat("Todas")}>Ver todas</button></p>
          )}

          <PressVideos />
        </div>
      </section>
    </PageShell>
  );
}
