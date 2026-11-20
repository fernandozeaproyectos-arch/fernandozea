import sinergia from "@/assets/logo-sinergia.png.asset.json";
import glamour from "@/assets/logo-glamour.png.asset.json";
import deporte from "@/assets/logo-deldeporte.png.asset.json";
import autos from "@/assets/logo-zonaautos.png.asset.json";

export const OWNED_MEDIA = [
  {
    name: "Sinergia Empresarial",
    domain: "SinergiaEmpresarial.mx",
    url: "https://sinergiaempresarial.mx",
    tag: "Negocios y economía",
    logo: sinergia.url,
    lightPanel: true,
    desc: "Empresas, liderazgo, emprendimiento e innovación. También desarrolla entrevistas, encuentros y actividades de vinculación empresarial.",
  },
  {
    name: "Glamour y Estilo",
    domain: "GlamouryEstilo.com",
    url: "https://glamouryestilo.com",
    tag: "Moda y estilo de vida",
    logo: glamour.url,
    lightPanel: false,
    desc: "Moda, belleza, entretenimiento y tendencias. Cubre certámenes, personalidades y acontecimientos del sector.",
  },
  {
    name: "Del Deporte",
    domain: "DelDeporte.com",
    url: "https://deldeporte.com",
    tag: "Actualidad deportiva",
    logo: deporte.url,
    lightPanel: true,
    desc: "Noticias, análisis y protagonistas del deporte, con énfasis en el fútbol y las competiciones internacionales.",
  },
  {
    name: "Zona de Autos",
    domain: "ZonaDeAutos.com",
    url: "https://zonadeautos.com",
    tag: "Industria automotriz",
    logo: autos.url,
    lightPanel: false,
    desc: "Vehículos, lanzamientos, movilidad y tecnología. Sigue las tendencias y la transformación de la industria automotriz.",
  },
] as const;
