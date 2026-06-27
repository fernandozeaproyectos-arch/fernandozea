import { createFileRoute } from "@tanstack/react-router";
import {
  Mail, Globe, Radio, ShieldAlert, Sparkles, Code2, Search,
  Gauge, Palette, Brain, Workflow, Share2, Megaphone, BarChart3,
  ShoppingCart, BookOpen, Compass, Users, Building2,
  Mic, Crown, Landmark, FileText, PackageCheck, Network, ArrowRight,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FloatingContact } from "@/components/site/FloatingContact";
import { ContactForm } from "@/components/site/ContactForm";
import fzPortraitHero from "@/assets/fz-portrait-hero.png.asset.json";
import fzPortraitAbout from "@/assets/fz-portrait-about.png.asset.json";

import logoForbes from "@/assets/medios/forbes.png.asset.json";
import logoExpansion from "@/assets/medios/expansion.png.asset.json";
import logoRollingStone from "@/assets/medios/rolling-stone.png.asset.json";
import logoMsn from "@/assets/medios/msn.png.asset.json";
import logoTelemundo from "@/assets/medios/telemundo.png.asset.json";
import logoUnivision from "@/assets/medios/univision.png.asset.json";
import logoNewsweek from "@/assets/medios/newsweek.png.asset.json";
import logoChicagoTribune from "@/assets/medios/chicago-tribune.png.asset.json";
import logoTvAzteca from "@/assets/medios/tv-azteca.png.asset.json";
import logoCaracolRadio from "@/assets/medios/caracol-radio.png.asset.json";
import logoTelevisa from "@/assets/medios/televisa.png.asset.json";
import logoWRadio from "@/assets/medios/w-radio.png.asset.json";
import logoSdpNoticias from "@/assets/medios/sdp-noticias.png.asset.json";
import logoSemana from "@/assets/medios/semana.png.asset.json";
import logoElUniversal from "@/assets/medios/el-universal.png.asset.json";
import logoMundoEjecutivo from "@/assets/medios/mundo-ejecutivo.png.asset.json";
import logoQuien from "@/assets/medios/quien.png.asset.json";
import logoCanal13 from "@/assets/medios/canal-13.png.asset.json";
import logoReporteIndigo from "@/assets/medios/reporte-indigo.png.asset.json";
import logoMilenio from "@/assets/medios/milenio.png.asset.json";
import logoLaLista from "@/assets/medios/la-lista.png.asset.json";
import logoQuiero from "@/assets/medios/quiero.png.asset.json";
import logoLaNacion from "@/assets/medios/la-nacion.png.asset.json";
import logoExcelsior from "@/assets/medios/excelsior.png.asset.json";
import logoElHeraldo from "@/assets/medios/el-heraldo.png.asset.json";
import logoImagen from "@/assets/medios/imagen.png.asset.json";
import logoElSol from "@/assets/medios/el-sol-de-mexico.png.asset.json";
import logoTelediario from "@/assets/medios/telediario.png.asset.json";
import logoElEconomista from "@/assets/medios/el-economista.png.asset.json";
import logoCronica from "@/assets/medios/cronica.png.asset.json";
import logoDiarioAmericas from "@/assets/medios/diario-las-americas.png.asset.json";
import logoDdmx from "@/assets/medios/diario-de-mexico.png.asset.json";
import logoContrareplica from "@/assets/medios/contrareplica.png.asset.json";
import logoElOccidental from "@/assets/medios/el-occidental.png.asset.json";
import logoLaJornada from "@/assets/medios/la-jornada.png.asset.json";
import logoHola from "@/assets/medios/hola.png.asset.json";
import logoBasta from "@/assets/medios/basta.png.asset.json";
import logoYahooNews from "@/assets/medios/yahoo-news.png.asset.json";
import logoEspacioTv from "@/assets/medios/espacio-television.png.asset.json";
import logoReferendum from "@/assets/medios/referendum.png.asset.json";
import logoRadioFormula from "@/assets/medios/radio-formula.png.asset.json";
import logoGoogleNews from "@/assets/medios/google-news.png.asset.json";
import logoSinergia from "@/assets/medios/sinergia-empresarial.png.asset.json";
import logoDineroNegocios from "@/assets/medios/dinero-y-negocios.png.asset.json";
import logoP from "@/assets/medios/p-logo.png.asset.json";

const MEDIA_OUTLETS: { name: string; url: string; logo: string }[] = [
  { name: "Forbes", url: "https://www.forbes.com.mx", logo: logoForbes.url },
  { name: "Expansión", url: "https://expansion.mx", logo: logoExpansion.url },
  { name: "Rolling Stone", url: "https://www.rollingstone.com", logo: logoRollingStone.url },
  { name: "MSN", url: "https://www.msn.com", logo: logoMsn.url },
  { name: "Telemundo", url: "https://www.telemundo.com", logo: logoTelemundo.url },
  { name: "Univision", url: "https://www.univision.com", logo: logoUnivision.url },
  { name: "Newsweek en Español", url: "https://newsweekespanol.com", logo: logoNewsweek.url },
  { name: "Chicago Tribune", url: "https://www.chicagotribune.com", logo: logoChicagoTribune.url },
  { name: "TV Azteca", url: "https://www.tvazteca.com", logo: logoTvAzteca.url },
  { name: "Caracol Radio", url: "https://caracol.com.co", logo: logoCaracolRadio.url },
  { name: "Televisa", url: "https://www.televisa.com", logo: logoTelevisa.url },
  { name: "W Radio", url: "https://wradio.com.mx", logo: logoWRadio.url },
  { name: "SDP Noticias", url: "https://www.sdpnoticias.com", logo: logoSdpNoticias.url },
  { name: "Semana", url: "https://www.semana.com", logo: logoSemana.url },
  { name: "El Universal", url: "https://www.eluniversal.com.mx", logo: logoElUniversal.url },
  { name: "Mundo Ejecutivo", url: "https://mundoejecutivo.com.mx", logo: logoMundoEjecutivo.url },
  { name: "Quién", url: "https://www.quien.com", logo: logoQuien.url },
  { name: "Canal 13", url: "https://www.albavision.tv", logo: logoCanal13.url },
  { name: "Reporte Índigo", url: "https://www.reporteindigo.com", logo: logoReporteIndigo.url },
  { name: "Milenio", url: "https://www.milenio.com", logo: logoMilenio.url },
  { name: "La-Lista", url: "https://la-lista.com", logo: logoLaLista.url },
  { name: "Quiero", url: "https://quiero.tv", logo: logoQuiero.url },
  { name: "La Nación", url: "https://www.lanacion.com.ar", logo: logoLaNacion.url },
  { name: "Excélsior", url: "https://www.excelsior.com.mx", logo: logoExcelsior.url },
  { name: "El Heraldo de México", url: "https://heraldodemexico.com.mx", logo: logoElHeraldo.url },
  { name: "Imagen", url: "https://www.imagentv.com", logo: logoImagen.url },
  { name: "El Sol de México", url: "https://www.elsoldemexico.com.mx", logo: logoElSol.url },
  { name: "Telediario", url: "https://www.telediario.mx", logo: logoTelediario.url },
  { name: "El Economista", url: "https://www.eleconomista.com.mx", logo: logoElEconomista.url },
  { name: "Crónica", url: "https://www.cronica.com.mx", logo: logoCronica.url },
  { name: "Diario Las Américas", url: "https://www.diariolasamericas.com", logo: logoDiarioAmericas.url },
  { name: "Diario de México", url: "https://www.diariodemexico.com", logo: logoDdmx.url },
  { name: "ContraRéplica", url: "https://www.contrareplica.mx", logo: logoContrareplica.url },
  { name: "El Occidental", url: "https://www.eloccidental.com.mx", logo: logoElOccidental.url },
  { name: "La Jornada", url: "https://www.jornada.com.mx", logo: logoLaJornada.url },
  { name: "¡Hola!", url: "https://www.hola.com", logo: logoHola.url },
  { name: "Diario Basta!", url: "https://www.diariobasta.com", logo: logoBasta.url },
  { name: "Yahoo News", url: "https://news.yahoo.com", logo: logoYahooNews.url },
  { name: "Espacio Televisión", url: "https://espaciotelevision.com", logo: logoEspacioTv.url },
  { name: "Referéndum", url: "https://referendum.com.mx", logo: logoReferendum.url },
  { name: "Radio Fórmula", url: "https://www.radioformula.com.mx", logo: logoRadioFormula.url },
  { name: "Google News", url: "https://news.google.com", logo: logoGoogleNews.url },
  { name: "Sinergia Empresarial", url: "https://sinergiaempresarial.com.mx", logo: logoSinergia.url },
  { name: "Dinero y Negocios TV", url: "https://dineroynegocios.tv", logo: logoDineroNegocios.url },
  { name: "Publimetro", url: "https://www.publimetro.com.mx", logo: logoP.url },
];

function MediaLogosGrid() {
  return (
    <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
      {MEDIA_OUTLETS.map((o) => (
        <a
          key={o.name}
          href={o.url}
          target="_blank"
          rel="noopener noreferrer"
          title={o.name}
          aria-label={o.name}
          className="group relative bg-[#0a1f2a] rounded-md border border-border overflow-hidden flex items-center justify-center aspect-[5/3] p-4 transition-all hover:border-gold hover:shadow-lg"
        >
          <img
            src={o.logo}
            alt={`Logo de ${o.name}`}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        </a>
      ))}
    </div>
  );
}


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fernando Zea | Relaciones Públicas, Comunicación Integral, Marketing Digital e IA · Américas" },
      {
        name: "description",
        content:
          "Agencia de relaciones públicas, comunicación integral, marketing digital avanzado e inteligencia artificial con cobertura en México, EUA y América Latina. Posicionamiento en medios, manejo de crisis, desarrollo web, SEO y estrategia digital para empresas y líderes.",
      },
      {
        name: "keywords",
        content:
          "relaciones públicas México, agencia de comunicación, manejo de crisis, contención de crisis, posicionamiento en medios, relaciones corporativas, relaciones estratégicas, medios de comunicación, marketing digital avanzado, inteligencia artificial marketing, posicionamiento web, SEO México, desarrollo web profesional, diseño web avanzado, automatización marketing, comunicación integral, agencia digital Latinoamérica, Fernando Zea",
      },
      { name: "author", content: "Fernando Zea" },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Fernando Zea | Relaciones Públicas · Marketing Digital · IA · Américas" },
      { property: "og:description", content: "Agencia de comunicación integral, relaciones públicas y marketing avanzado con IA. Cobertura en México, EUA y América Latina." },
      { property: "og:url", content: "/" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_MX" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Fernando Zea | Relaciones Públicas & Marketing Digital con IA" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "Fernando Zea — Comunicación Integral, Relaciones Públicas & Marketing Digital",
          url: "https://fernandozea.com",
          email: "contacto@fernandozea.com",
          description:
            "Agencia de relaciones públicas, comunicación estratégica, manejo de crisis, marketing digital avanzado e inteligencia artificial con cobertura continental en las Américas.",
          founder: {
            "@type": "Person",
            name: "Fernando Zea",
            jobTitle: "Estratega de Comunicación Integral, Relaciones Públicas y Marketing Digital",
            knowsAbout: [
              "Relaciones Públicas", "Manejo de Crisis", "Posicionamiento en Medios",
              "Comunicación Corporativa", "Marketing Digital", "SEO", "Desarrollo Web",
              "Inteligencia Artificial aplicada al Marketing", "Relaciones Estratégicas",
            ],
          },
          areaServed: ["México", "Estados Unidos", "Colombia", "América Latina"],
          serviceType: [
            "Relaciones Públicas", "Comunicación Corporativa", "Manejo de Crisis",
            "Posicionamiento en Medios", "Relaciones Corporativas", "Relaciones Estratégicas",
            "Marketing Digital", "SEO y Posicionamiento Web", "Desarrollo Web",
            "Diseño Digital", "Inteligencia Artificial para Marketing", "Automatización de Marketing",
          ],
        }),
      },
    ],
  }),
  component: Home,
});



const PILLARS = [
  { icon: Globe, t: "Cobertura Continental", d: "Red activa en México, EUA, Colombia y +10 países de América." },
  { icon: Radio, t: "Acceso Directo a Medios", d: "Relaciones directas con TV, radio, prensa y medios digitales." },
  { icon: ShieldAlert, t: "Manejo de Crisis", d: "Protocolos de respuesta y contención mediática en tiempo real." },
  { icon: Sparkles, t: "Marketing Digital Avanzado", d: "Estrategias data-driven con tecnología de punta." },
  { icon: Code2, t: "Desarrollo Web & Diseño", d: "Sitios web de alto rendimiento y diseño premium." },
  { icon: Brain, t: "Inteligencia Artificial Aplicada", d: "IA al servicio de la comunicación y el marketing." },
];

const PR_SERVICES = [
  { icon: Megaphone, t: "Relaciones Públicas y Posicionamiento en Medios", d: "Colocación estratégica en medios impresos, digitales, radio y televisión. Construimos la autoridad y visibilidad de empresas, marcas y empresarios a través de relaciones directas con los principales medios de comunicación en México, Estados Unidos y América Latina. Comunicados de prensa, entrevistas, artículos de opinión y cobertura mediática de impacto." },
  { icon: ShieldAlert, t: "Manejo de Crisis y Contención Mediática", d: "Protocolos de respuesta para situaciones de tensión mediática y crisis corporativas. Monitoreo de percepción en tiempo real, construcción de mensajes de contención, coordinación con medios y estrategias de recuperación de imagen. Respondemos con rapidez porque en una crisis, cada hora define el resultado." },
  { icon: Building2, t: "Relaciones Corporativas y Comunicación Institucional", d: "Gestión de la comunicación oficial entre empresas y sus públicos estratégicos: sector privado, organismos gubernamentales, cámaras empresariales y socios comerciales. Redacción, validación y transmisión de comunicaciones de alto nivel con autoridad institucional." },
  { icon: Network, t: "Relaciones Estratégicas y Alianzas Empresariales", d: "Facilitamos la construcción de relaciones estratégicas entre líderes del sector privado, sector público y organismos empresariales. Con una red activa desde Washington hasta Buenos Aires, abrimos puertas que aceleran el crecimiento y la influencia de nuestros clientes." },
  { icon: Compass, t: "Posicionamiento de Marca y Narrativa Corporativa", d: "Diseñamos la narrativa que posiciona a empresas y empresarios como referentes en sus industrias. Desde el mensaje fundacional hasta los materiales de comunicación, construimos una historia coherente, diferenciadora y de largo plazo." },
  { icon: Mic, t: "Producción y Conducción de Eventos Corporativos", d: "Conducción profesional y producción comunicacional para lanzamientos, convenciones internacionales, cenas de gala y ceremonias ejecutivas. Guiones maestros, escaletas y manejo de escena para audiencias nacionales e internacionales." },
  { icon: Users, t: "Gestión de Campañas con Influencers", d: "Diseño y coordinación de campañas oficiales con influencers y creadores de contenido. Criterios de elegibilidad, términos de colaboración, alineación con políticas de imagen y supervisión de cumplimiento. Alcance real con credibilidad de marca." },
  { icon: Crown, t: "Posicionamiento de Empresarios y Marca Personal", d: "Construcción de autoridad y visibilidad para CEOs, fundadores y figuras públicas. Estrategia de aparición en medios, posicionamiento en eventos y narrativa de liderazgo que convierte a empresarios en referentes de opinión en sus mercados." },
  { icon: Landmark, t: "Comunicación con Sector Público y Relaciones Gubernamentales", d: "Representación y comunicación formal ante organismos gubernamentales, dependencias públicas y legisladores. Gestión de relaciones con el sector público bajo los estándares institucionales más altos." },
  { icon: FileText, t: "Elaboración de Documentación Corporativa", d: "Redacción de manuales operativos, guías de procedimientos, comunicados oficiales, presentaciones ejecutivas y documentación institucional. Claridad, precisión y apego a los estándares corporativos de cada organización." },
  { icon: PackageCheck, t: "Marketing de Producto y Cumplimiento Regulatorio", d: "Redacción de copy para materiales y etiquetas de producto en español e inglés, con apego a normativas internacionales. Comunicación que convierte sin comprometer el cumplimiento regulatorio." },
];

const TECH_SERVICES = [
  { icon: Code2, t: "Desarrollo Web Profesional y Avanzado", d: "Diseño y desarrollo de sitios web corporativos, landing pages de alto impacto, plataformas de contenido y portales institucionales. Tecnología de vanguardia, arquitectura escalable, rendimiento optimizado y experiencia de usuario que convierte visitantes en clientes. Mobile-first, rápidos y seguros." },
  { icon: Search, t: "Posicionamiento Web (SEO) y Visibilidad en Google", d: "Estrategias de SEO técnico y de contenido para posicionar sitios web en los primeros resultados de Google y otros buscadores. Auditorías de SEO, investigación de palabras clave, optimización on-page, construcción de autoridad (link building) y reportes de rendimiento." },
  { icon: Gauge, t: "Optimización de Sitios Web (CRO y Rendimiento)", d: "Análisis y optimización de sitios existentes para mejorar velocidad de carga, experiencia de usuario y tasa de conversión. Auditorías técnicas (Core Web Vitals), optimización de código, mejora de UX/UI y tests A/B para maximizar el rendimiento de cada página." },
  { icon: Palette, t: "Diseño Digital y Branding Visual", d: "Identidad visual corporativa, diseño de logotipos, manuales de marca, diseño de materiales digitales e impresos, presentaciones ejecutivas y activos gráficos de alto impacto. Diseño que comunica autoridad, coherencia y diferenciación desde el primer vistazo." },
  { icon: Brain, t: "Inteligencia Artificial Aplicada al Marketing", d: "Integración de herramientas de IA para automatizar, escalar y potenciar las estrategias de marketing y comunicación. Generación de contenido asistida por IA, análisis predictivo de audiencias, chatbots inteligentes para atención y ventas, y personalización masiva de mensajes." },
  { icon: Workflow, t: "Automatización de Marketing (Marketing Automation)", d: "Diseño e implementación de flujos automatizados de comunicación y marketing: secuencias de email, nurturing de leads, automatización de redes sociales, CRM inteligente y workflows que mantienen el contacto con clientes y prospectos en piloto automático." },
  { icon: Share2, t: "Gestión de Redes Sociales y Contenido Digital", d: "Estrategia, producción y gestión de contenido para plataformas digitales: Instagram, LinkedIn, Facebook, TikTok, YouTube y X. Calendarios editoriales, copywriting, diseño de piezas, gestión de comunidad y análisis de métricas." },
  { icon: Megaphone, t: "Publicidad Digital (SEM, Meta Ads, Programática)", d: "Gestión de campañas de publicidad digital en Google Ads, Meta Ads, LinkedIn Ads y redes programáticas. Segmentación precisa, creatividades de alto impacto y optimización continua para maximizar el retorno de inversión." },
  { icon: BarChart3, t: "Analítica Digital y Reportes de Inteligencia", d: "Implementación de sistemas de analítica avanzada (GA4, Looker Studio, dashboards personalizados) para que las empresas tomen decisiones basadas en datos reales. Reportes ejecutivos periódicos con insights accionables." },
  { icon: ShoppingCart, t: "E-commerce y Estrategia de Ventas Online", d: "Desarrollo e implementación de tiendas en línea, estrategias de conversión para e-commerce y optimización de embudos de venta digital. Integración de pasarelas de pago, catálogos de producto y experiencias de compra que convierten." },
  { icon: BookOpen, t: "Estrategia de Contenido y Marketing de Atracción", d: "Diseño de estrategias de contenido (Inbound Marketing) que atraen, educan y convierten prospectos a través de blogs, videos, podcasts, infografías y recursos de valor. Construcción de autoridad digital a largo plazo." },
  { icon: Compass, t: "Consultoría en Transformación Digital", d: "Diagnóstico y hoja de ruta para la transformación digital de empresas y organizaciones. Identificación de oportunidades de digitalización, selección de herramientas y tecnologías, formación del equipo e implementación progresiva." },
];

const MEDIA_PLATFORMS = [
  { name: "Sinergia Empresarial", url: "https://sinergiaempresarial.mx", domain: "sinergiaempresarial.mx", tag: "Negocios", desc: "Plataforma de referencia para el ecosistema empresarial mexicano. Cubre las actividades de las principales cámaras y asociaciones empresariales. Reconocida por Univisión, Newsweek y Yahoo. Organiza reuniones presenciales de networking de alto impacto." },
  { name: "Glamour & Estilo", url: "https://glamouryestilo.com", domain: "glamouryestilo.com", tag: "Lifestyle", desc: "Plataforma editorial especializada en moda, belleza, lifestyle e influencers en América Latina. Cubre certámenes internacionales, reinas de belleza y activaciones con influencers. Funciona también como agencia de imagen y oratoria." },
  { name: "Del Deporte", url: "https://deldeporte.com", domain: "deldeporte.com", tag: "Deportes", desc: "Plataforma digital especializada en cobertura deportiva de alto nivel, con énfasis en fútbol nacional e internacional y las principales disciplinas y figuras del deporte mundial." },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-3 mb-6">
      <span className="h-px w-10 bg-gold" />
      <span className="text-xs uppercase tracking-[0.25em] text-gold">{children}</span>
    </div>
  );
}

function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <FloatingContact />

      <h1 className="sr-only">
        Agencia de Relaciones Públicas, Comunicación Integral y Marketing Digital con IA en Estados Unidos, México y América Latina — Fernando Zea
      </h1>

      {/* HERO — cinematic, built around the rim-lit full-body portrait */}
      <section id="inicio" className="relative bg-gradient-hero grain overflow-hidden">
        {/* Atmospheric layer: soft smoke + signature horizontal light streak echoing the portrait */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {/* Cool ambient blooms */}
          <div className="absolute top-[20%] left-[40%] w-[600px] h-[600px] rounded-full bg-tech/15 blur-[140px]" />
          <div className="absolute bottom-[10%] right-[-10%] w-[480px] h-[480px] rounded-full bg-gold/10 blur-[140px]" />
          {/* Horizontal neon light bar — same motif as the portrait backdrop */}
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[3px] bg-gradient-to-r from-transparent via-white/15 to-transparent blur-md" />
          {/* Page-level vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,oklch(0.08_0_0)_90%)]" />
        </div>

        {/* Mobile full-bleed portrait — covers the entire hero on mobile */}
        <div className="lg:hidden absolute inset-0 z-0">
          <img
            src={fzPortraitHero.url}
            alt="Fernando Zea — estratega de comunicación integral"
            className="w-full h-full object-cover object-top"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_35%_50%,oklch(0.08_0_0/0.85)_0%,transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,oklch(0.08_0_0)_90%)]" />
        </div>

        <div className="container-px mx-auto max-w-7xl pt-28 lg:pt-32 pb-20 lg:pb-28 relative z-20">
          <div className="grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-16 items-center">
            {/* TEXT */}
            <div className="max-w-2xl fade-in-up order-2 lg:order-1 min-w-0">
              <SectionLabel>Comunicación Integral</SectionLabel>
              <p className="text-muted-foreground text-sm mb-1 tracking-wide">Hola, soy</p>
              <p className="font-display text-2xl text-foreground mb-3">Fernando Zea</p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight">
                <span className="text-gold">Estratega</span> en Comunicación,<br />
                <span className="text-gold">PR</span> &amp; <span className="text-gold">Marketing Digital</span>
              </h2>
              <p className="mt-6 text-base lg:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Relaciones públicas, posicionamiento en medios, manejo de crisis, desarrollo web,
                marketing digital e inteligencia artificial para empresas y líderes con presencia
                en todo el continente americano.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href="mailto:contacto@fernandozea.com" className="inline-flex items-center gap-2 bg-gradient-gold text-primary-foreground px-7 py-4 rounded-sm font-medium shadow-gold hover:opacity-90 transition">
                  <Mail className="h-4 w-4" /> Habla con nosotros
                </a>
                <a href="#la-agencia" className="inline-flex items-center gap-2 border border-gold/40 text-gold px-7 py-4 rounded-sm font-medium hover:bg-gold/10 transition">
                  Conoce la Agencia <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-10 grid grid-cols-3 gap-3 max-w-md">
                {[["3","Medios de comunicación fundados"],["12","Años de experiencia"],["+50","Medios aliados en América"]].map(([n,l]) => (
                  <div key={l} className="bg-card/60 border border-border rounded-md px-3 py-3 backdrop-blur">
                    <div className="font-display text-2xl text-gold">{n}</div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 leading-tight">{l}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* PORTRAIT — full-body, edge-blended, with its own light bar + smoke halo */}
            <div className="hidden lg:flex relative items-center justify-center lg:justify-end order-1 lg:order-2 min-w-0">
              <div className="relative w-full max-w-[360px] sm:max-w-[440px] lg:max-w-[520px] aspect-[3/4]">
                {/* Cool rim-light bloom behind subject */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[110%] h-[55%] rounded-full bg-white/[0.06] blur-[80px]" />
                  <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[2px] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
                  <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[14px] bg-gradient-to-r from-transparent via-white/20 to-transparent blur-md" />
                  <div className="absolute bottom-[5%] left-[10%] w-[35%] h-[35%] rounded-full bg-tech/30 blur-[70px]" />
                  <div className="absolute top-[5%] right-[10%] w-[30%] h-[30%] rounded-full bg-gold/20 blur-[70px]" />
                </div>

                {/* Vignette plate */}
                <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_45%,oklch(0.18_0_0)_0%,transparent_75%)]" />

                {/* The portrait — top-aligned for full-body framing, edges softly masked into background */}
                <img
                  src={fzPortraitHero.url}
                  alt="Fernando Zea — estratega de comunicación integral"
                  className="relative w-full h-full object-cover object-top rounded-[2rem] [mask-image:radial-gradient(ellipse_75%_88%_at_50%_50%,black_55%,transparent_98%)]"
                  loading="eager"
                  fetchPriority="high"
                />

                {/* Bottom fade into page */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 pointer-events-none bg-[linear-gradient(180deg,transparent_0%,oklch(0.12_0_0)_95%)] rounded-b-[2rem]" />
              </div>
            </div>
          </div>
        </div>

        {/* Media categories strip — in normal flow (no overlap on mobile) */}
        <div className="relative z-10 border-t border-border/50 bg-background/80 backdrop-blur">
          <div className="container-px mx-auto max-w-7xl py-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-4">
              Alcance en medios nacionales e internacionales:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-sm text-muted-foreground/90">
              {[
                "Televisión",
                "Radio",
                "Periódicos y Prensa Escrita",
                "Revistas Especializadas",
                "Portales Informativos",
                "Medios Digitales",
                "Podcasts",
                "Plataformas de Contenido y Streaming",
              ].map((m) => (
                <div key={m} className="flex items-center gap-2 px-3 py-2 rounded-sm border border-border/50 bg-card/40 hover:border-gold/40 hover:text-gold transition-colors">
                  <span className="text-gold">•</span>
                  <span className="text-xs">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AGENCIA */}
      <section id="la-agencia" className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>La Agencia</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Agencia de Comunicación Integral, Relaciones Públicas y Marketing Digital con Cobertura en las Américas
          </h2>
          <div className="grid lg:grid-cols-2 gap-12 mt-12">
            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p>Somos una agencia de comunicación integral con dos grandes fortalezas: la profundidad de nuestras relaciones en medios, sector privado y sector público, y la capacidad tecnológica para ejecutar estrategias de marketing digital de alto impacto con inteligencia artificial.</p>
              <p>Operamos en México, Estados Unidos, Colombia y los principales mercados de América Latina. Trabajamos con empresas, marcas y líderes que necesitan construir autoridad, gestionar su narrativa, posicionarse en medios y acelerar su crecimiento digital.</p>
              <p>Contamos con alianzas estratégicas con agencias, medios de comunicación, desarrolladores, diseñadores, líderes de opinión e influencers en todo el continente americano, lo que nos permite ofrecer cobertura e impacto real desde Washington hasta Buenos Aires.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {PILLARS.map((p) => (
                <div key={p.t} className="bg-card border border-border p-5 rounded-md hover:border-gold/40 transition">
                  <p.icon className="h-7 w-7 text-gold mb-3" />
                  <h3 className="font-display text-base mb-2">{p.t}</h3>
                  <p className="text-sm text-muted-foreground">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-border pt-8">
            <p className="text-foreground">¿Tienes un reto de comunicación o marketing?</p>
            <a href="mailto:contacto@fernandozea.com" className="text-gold hover:underline">contacto@fernandozea.com</a>
          </div>
        </div>
      </section>

      {/* ESTRATEGA */}
      <section id="el-estratega" className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>El estratega detrás de la agencia</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Fernando Zea — Estratega de Relaciones Públicas, Comunicación Integral y Marketing Digital con Presencia en las Américas
          </h2>
          <div className="grid lg:grid-cols-5 gap-12 mt-14">
            <div className="lg:col-span-2">
              <div className="aspect-[3/4] bg-gradient-to-br from-card to-background border border-border rounded-md relative overflow-hidden shadow-elevated">
                <img
                  src={fzPortraitAbout.url}
                  alt="Fernando Zea — fotografía editorial"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="font-display text-xl text-foreground">Fernando Zea</p>
                  <p className="text-xs uppercase tracking-widest text-gold mt-1">Estratega · Conductor · Fundador</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4 text-muted-foreground leading-relaxed text-[15px]">
              <p>Fernando Zea es Ingeniero Industrial, agente de negocios y estratega de comunicación integral con una trayectoria que atraviesa la industria manufacturera, los medios de comunicación, el sector público y la alta dirección corporativa con clientes en Estados Unidos, Latinoamérica y Europa.</p>
              <p>Ha construido una de las redes de contacto más sólidas y diversas en el continente americano: vínculos con líderes del sector privado, tomadores de decisión en organismos públicos, directores de medios de comunicación, presidentes de cámaras empresariales, y figuras de primer nivel en entretenimiento, deporte y política.</p>
              <p>Durante más de seis años ha operado a nivel corporativo en la industria global del Network Marketing, liderando de forma integral la comunicación estratégica, el marketing digital y el posicionamiento de marca en mercados como México, Estados Unidos y Colombia.</p>
              <p>Su presencia en medios como Grupo Radio Fórmula (más de 350 emisiones en vivo), Tv Azteca, Telediario de Multimedios, Canal 13 de AlbaVisión, Periódico Mural de Grupo Reforma y plataformas internacionales como Univisión, Newsweek y Yahoo lo consolidan como una voz de autoridad reconocida en comunicación de negocios, relaciones públicas y relaciones corporativas.</p>
              <p>Ha sido Maestro de Ceremonias en Talent Land y Blockchain Land, Premio Adolf Horn, AEM, conductor del programa Capitaliza tu Talento en Grupo Radio Fórmula, y juez y coach en certámenes internacionales como Miss Universe, Mexicana Universal, Miss Earth y Teen Universe.</p>
              <p>Inició su trayectoria en manufactura electrónica, dirigió comercialmente una firma de Fideicomisos de Inversión en Bienes Raíces, colaboró con la Secretaría de Desarrollo Económico de Jalisco y el Instituto Jalisciense del Emprendedor, y ha participado en mesas legislativas en el Congreso. Es miembro del Consejo Editorial del Periódico Mural.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mt-14 pt-10 border-t border-border">
            {[
              ["+10", "países de presencia en América"],
              ["350+", "emisiones de radio en vivo"],
              ["+20", "años de trayectoria"],
              ["3", "plataformas de medios fundadas"],
              ["M+", "personas alcanzadas"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-4xl lg:text-5xl text-gold">{n}</div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mt-2">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMUNICACIÓN PR */}
      <section id="comunicacion-pr" className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Comunicación & Relaciones Públicas</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Servicios de Relaciones Públicas, Comunicación Estratégica y Manejo de Crisis
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Construimos narrativas que posicionan, protegen y generan valor. Con relaciones directas en
            los principales medios de comunicación del continente americano y experiencia comprobada en
            manejo de crisis, diseñamos estrategias de comunicación que generan resultados reales.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {PR_SERVICES.map((s) => (
              <article key={s.t} className="group bg-card border border-border p-6 rounded-md hover:border-gold/50 hover:-translate-y-1 transition-all">
                <s.icon className="h-8 w-8 text-gold mb-4" />
                <h3 className="font-display text-lg mb-3 leading-snug">{s.t}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 bg-card border border-border rounded-md">
            <p className="text-foreground flex-1">¿Cuál es tu reto de comunicación? Escríbenos.</p>
            <a href="mailto:contacto@fernandozea.com" className="text-gold hover:underline">contacto@fernandozea.com</a>
            <a href="#contacto" className="bg-gradient-gold text-primary-foreground px-5 py-2.5 rounded-sm text-sm font-medium shadow-gold">Contactar ahora</a>
          </div>
        </div>
      </section>

      {/* MARKETING & TECNOLOGÍA */}
      <section id="marketing-tecnologia" className="py-24 lg:py-32 relative overflow-hidden border-y border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-tech/5 via-background to-background pointer-events-none" />
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-tech/10 rounded-full blur-3xl pointer-events-none" />
        <div className="container-px mx-auto max-w-7xl relative z-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <span className="h-px w-10 bg-tech" />
            <span className="text-xs uppercase tracking-[0.25em] text-tech font-mono">Marketing · Tech · IA</span>
          </div>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Marketing Digital Avanzado, Desarrollo Web y Servicios con Inteligencia Artificial para Empresas
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            La comunicación sin tecnología es incompleta. Integramos las herramientas más avanzadas de
            marketing digital, desarrollo web e inteligencia artificial para que nuestros clientes no solo
            construyan una narrativa poderosa, sino que la distribuyan, posicionen y escalen.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {TECH_SERVICES.map((s) => (
              <article key={s.t} className="group bg-card border border-border p-6 rounded-md hover:border-tech/60 hover:-translate-y-1 transition-all">
                <div className="inline-flex p-2 rounded bg-tech/10 mb-4">
                  <s.icon className="h-6 w-6 text-tech" />
                </div>
                <h3 className="font-display text-lg mb-3 leading-snug">{s.t}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 bg-card border border-tech/30 rounded-md">
            <p className="text-foreground flex-1">¿Listo para llevar tu empresa al siguiente nivel digital?</p>
            <a href="mailto:contacto@fernandozea.com" className="text-tech hover:underline">contacto@fernandozea.com</a>
            <a href="#contacto" className="bg-gradient-tech text-tech-foreground px-5 py-2.5 rounded-sm text-sm font-medium">Solicitar diagnóstico</a>
          </div>
        </div>
      </section>

      {/* ALIANZAS */}
      <section id="alianzas" className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Alianzas Estratégicas</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Alianzas Estratégicas en Medios, Agencias, Tecnología y Sector Empresarial · Américas
          </h2>
          <div className="grid lg:grid-cols-2 gap-12 mt-12">
            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p>La fortaleza de nuestra agencia reside tanto en la experiencia de Fernando Zea como en la red estratégica construida durante más de dos décadas de trabajo en medios de comunicación, negocios, tecnología y relaciones corporativas.</p>
              <p>Contamos con alianzas activas con agencias de relaciones públicas, directores de medios, desarrolladores y diseñadores web, especialistas en IA, influencers de alto impacto, líderes de opinión, representantes del sector público y organizaciones empresariales desde Estados Unidos hasta Argentina.</p>
              <div className="bg-card border border-gold/30 p-6 rounded-md mt-8">
                <h3 className="font-display text-xl text-gold mb-3">¿Tu agencia busca un socio estratégico?</h3>
                <p className="text-sm text-muted-foreground">Invitamos a agencias de comunicación, relaciones públicas, marketing digital y desarrollo tecnológico de todo el mundo a explorar oportunidades de colaboración. Si tus clientes necesitan presencia, ejecución o tecnología en el mercado latinoamericano, somos el socio que estabas buscando.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href="#contacto" className="bg-gradient-gold text-primary-foreground px-5 py-2.5 rounded-sm text-sm font-medium shadow-gold">Proponer una alianza</a>
                  <a href="mailto:contacto@fernandozea.com" className="text-gold self-center hover:underline text-sm">contacto@fernandozea.com</a>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {[
                "Red activa en México, EUA y Colombia",
                "Relaciones directas con +50 medios en América",
                "Red de influencers con alcance de millones de seguidores",
                "Alianzas con desarrolladores, diseñadores y especialistas en IA",
                "Vínculos con cámaras empresariales y organismos públicos",
              ].map((b, i) => (
                <div key={b} className="bg-card border border-border p-5 rounded-md flex items-center gap-4">
                  <span className="font-display text-2xl text-gold w-10">0{i + 1}</span>
                  <span className="text-sm">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ECOSISTEMA */}
      <section id="ecosistema" className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Ecosistema Editorial Propio</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Tres Plataformas de Medios Fundadas por Fernando Zea
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Una ventaja que distingue a nuestra agencia: Fernando Zea es fundador y director de tres
            plataformas digitales de medios con amplio alcance, lo que nos da capacidad editorial propia
            para amplificar el posicionamiento de nuestros clientes.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {MEDIA_PLATFORMS.map((p) => (
              <article key={p.name} className="bg-card border border-gold/30 p-7 rounded-md flex flex-col hover:shadow-gold transition">
                <span className="text-xs uppercase tracking-widest text-gold font-mono">{p.tag}</span>
                <h3 className="font-display text-2xl mt-3 mb-2">{p.name}</h3>
                <p className="text-xs text-muted-foreground font-mono mb-4">{p.domain}</p>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">{p.desc}</p>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 text-gold hover:gap-3 transition-all text-sm font-medium"
                >
                  Visitar {p.name} <ArrowRight className="h-4 w-4" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MEDIOS */}
      <section id="medios" className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Presencia en Medios</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Presencia en Medios de Comunicación Nacionales e Internacionales
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Nuestra trayectoria está respaldada por presencia en los principales medios de comunicación de
            México y el continente americano. Cuando los medios necesitan una voz especializada en
            comunicación corporativa, negocios y relaciones públicas, nos buscan a nosotros.
          </p>
          <MediaLogosGrid />
          <p className="mt-8 text-sm text-muted-foreground italic">
            Apariciones como fuente especializada, conductor, entrevistado y analista en comunicación,
            negocios, tecnología y relaciones corporativas.
          </p>
        </div>
      </section>

      {/* RESULTADOS */}
      <section id="resultados" className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Resultados y Clientes</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Casos de Éxito en Relaciones Públicas, Comunicación Corporativa y Marketing Digital
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Trabajamos con empresas, marcas y líderes que entienden que la comunicación y el marketing son
            inversiones estratégicas. Nuestros clientes han logrado visibilidad real en medios,
            posicionamiento consolidado, crecimiento digital medible y manejo efectivo de sus narrativas
            ante sus públicos clave.
          </p>
          <div className="mt-10 bg-card border border-gold/30 p-8 rounded-md">
            <span className="text-xs uppercase tracking-widest text-gold font-mono">Caso destacado</span>
            <h3 className="font-display text-2xl mt-3 mb-4">
              Dirección de Comunicación Corporativa · Celion International
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Diseño y ejecución de la estrategia integral de comunicación corporativa para Celion International,
              empresa de nutrición y bienestar con operaciones en México, Estados Unidos y Colombia. Servicios:
              transmisión de la visión del fundador hacia distribuidores y socios, conducción de eventos
              internacionales, producción de documentación corporativa oficial, gestión de comunicación con el
              sector público, coordinación de campañas con influencers y supervisión de cumplimiento regulatorio
              bajo estándares FDA, FTC, Cofepris e Invima.
            </p>
            <a href="https://celionworld.com" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-gold text-sm hover:underline">
              celionworld.com <ArrowRight className="h-3 w-3" />
            </a>
          </div>
          <div className="mt-6 p-6 border border-dashed border-border rounded-md text-center text-sm text-muted-foreground">
            [Espacio para logotipos de clientes adicionales · Se actualiza progresivamente]
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <p className="text-foreground">¿Quieres ser el próximo caso de éxito?</p>
            <a href="mailto:contacto@fernandozea.com" className="text-gold hover:underline">contacto@fernandozea.com</a>
          </div>
        </div>
      </section>

      {/* CONTACTO */}
      <section id="contacto" className="py-24 lg:py-32">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Contacto</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Contacta Nuestra Agencia — Comunicación, Relaciones Públicas y Marketing Digital · Respuesta en 24 Horas
          </h2>
          <div className="grid lg:grid-cols-2 gap-12 mt-12">
            <div>
              <h3 className="font-display text-2xl mb-5">¿Listo para construir tu estrategia de comunicación o marketing?</h3>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Ya sea que necesites posicionarte en medios, manejar una crisis, desarrollar tu sitio web,
                implementar IA en tu marketing o diseñar tu narrativa de marca, estamos aquí para escucharte
                y diseñar la estrategia correcta para tu negocio.
              </p>
              <p className="text-sm text-muted-foreground mb-8">Atendemos en español e inglés. Respondemos en máximo 24 horas hábiles.</p>

              <div className="bg-card border border-gold/30 p-6 rounded-md mb-6">
                <p className="text-xs uppercase tracking-widest text-gold mb-2">Email</p>
                <a href="mailto:contacto@fernandozea.com" className="font-display text-2xl text-foreground hover:text-gold transition break-all">
                  contacto@fernandozea.com
                </a>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Cobertura</p>
                  <p>México · Estados Unidos · Colombia · América Latina</p>
                </div>
                <div className="pt-4">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Consultas que atendemos</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>· Relaciones públicas y posicionamiento en medios</li>
                    <li>· Manejo y contención de crisis corporativa</li>
                    <li>· Relaciones corporativas y estratégicas</li>
                    <li>· Desarrollo web y optimización de sitios</li>
                    <li>· Posicionamiento web y SEO</li>
                    <li>· Marketing digital con inteligencia artificial</li>
                    <li>· Diseño digital y branding</li>
                    <li>· Conducción y producción de eventos corporativos</li>
                    <li>· Colaboración entre agencias (B2B)</li>
                  </ul>
                </div>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* PERSPECTIVAS / BLOG */}
      <section id="perspectivas" className="py-24 lg:py-32 bg-card/30 border-y border-border">
        <div className="container-px mx-auto max-w-7xl">
          <SectionLabel>Perspectivas</SectionLabel>
          <h2 className="font-display text-3xl lg:text-5xl max-w-4xl leading-tight">
            Comunicación, Marketing y Tecnología para Líderes y Empresas
          </h2>
          <p className="mt-6 text-muted-foreground max-w-3xl leading-relaxed">
            Compartimos conocimiento porque creemos que un cliente informado toma mejores decisiones.
            Encuentra análisis, tendencias y estrategias sobre comunicación corporativa, relaciones
            públicas, marketing digital e inteligencia artificial.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {[
              { c: "Relaciones Públicas", t: "¿Qué hace realmente una agencia de relaciones públicas y por qué tu empresa necesita una?" },
              { c: "Manejo de Crisis", t: "Manejo de crisis corporativa en redes sociales: protocolo de las primeras 4 horas" },
              { c: "Inteligencia Artificial", t: "Cómo la inteligencia artificial está transformando el marketing y la comunicación en 2025" },
            ].map((a) => (
              <article key={a.t} className="bg-card border border-border rounded-md overflow-hidden hover:border-gold/40 transition group">
                <div className="aspect-video bg-gradient-to-br from-gold/10 to-tech/10 flex items-center justify-center">
                  <BookOpen className="h-10 w-10 text-gold/40" />
                </div>
                <div className="p-6">
                  <span className="text-xs uppercase tracking-widest text-gold">{a.c}</span>
                  <h3 className="font-display text-lg mt-3 leading-snug group-hover:text-gold transition">{a.t}</h3>
                  <p className="text-xs text-muted-foreground mt-4">Próximamente</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
