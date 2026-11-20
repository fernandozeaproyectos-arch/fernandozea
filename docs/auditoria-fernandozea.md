# Auditoría y optimización de fernandozea.com

## A. Diagnóstico inicial

| Prioridad | Hallazgo | Evidencia |
|---|---|---|
| Alta | La portada posicionaba principalmente una agencia de relaciones públicas, con poca visibilidad para la marca personal y la Academia. | Título SEO y secciones de la portada. La Academia figuraba en el menú. |
| Alta | La oferta comercial de los medios usaba expresiones como «entrevista editorial» y «enlace permanente indexable». La página de PR anunciaba presencia garantizada. | Textos de `/medios-propios` y `/servicios/comunicacion-pr`. |
| Alta | Siete rutas públicas carecían de canonical y varios metadatos sociales heredaban texto genérico. | Comparación del HTML de las 21 URLs del sitemap. |
| Media | Los cuatro medios se definían en tres catálogos con descripciones y nombres divergentes. | Inicio, Medios Propios y Ecosistema. |
| Media | El formulario indicaba un envío exitoso tras abrir una URL de correo. Sus etiquetas visuales no estaban asociadas a sus campos. | Componente ContactForm y flujo `mailto:`. |
| Media | La Agencia mostraba «M+ personas alcanzadas» sin un dato numérico o una fuente. | Bloque de indicadores de `/agencia`. |
| Media | Los recursos visuales y las fuentes dependen de solicitudes externas. El paquete utiliza SSR y mantiene carga diferida donde ya estaba configurada. | Vite, TanStack Start, assets de Lovable y Google Fonts. |

TanStack Start y React renderizan el HTML público. Vite y Tailwind generan el frontend. Supabase gestiona el campus y sus sesiones. El menú desktop y móvil comparten destinos. El sitemap contiene 12 páginas fijas y 9 artículos. La revisión también cubrió registro, campus, administración, cuenta, recuperación y dos rutas inexistentes. Los recursos de contacto existentes son WhatsApp, enlaces de correo y un formulario que prepara un mensaje.

## B. Cambios implementados

- `src/lib/public-seo.ts` centraliza canonical, Open Graph, Twitter Cards y la serialización del JSON-LD nuevo.
- `src/lib/owned-media.ts` centraliza nombre, dominio, logotipo y descripción de cada medio.
- `src/routes/index.tsx` actualiza el posicionamiento de la portada, fortalece el bloque editorial y añade accesos visibles a la Academia y a la trayectoria en medios.
- `src/routes/medios-propios.tsx` presenta las cuatro marcas y detalla las opciones comerciales. `src/routes/ecosistema.tsx` presenta la trayectoria y las especialidades editoriales.
- `src/routes/agencia.tsx`, `src/routes/servicios.comunicacion-pr.tsx` y `src/routes/academia.tsx` ajustan el contenido y los metadatos de sus respectivas ofertas.
- `src/routes/alianzas.tsx`, `src/routes/contacto.tsx`, `src/routes/medios.tsx`, `src/routes/prensa.tsx`, `src/routes/servicios.marketing-digital.tsx`, `src/routes/insights.index.tsx` y `src/routes/insights.$slug.tsx` aplican metadatos coherentes por ruta y la canonical absoluta.
- `src/components/site/Header.tsx` precisa el destino «Ecosistema editorial» en el menú compartido. `src/components/site/ContactForm.tsx` asocia las etiquetas a sus campos y muestra un enlace con el correo preparado.

## C. Comparativo SEO

El punto de partida es el HTML publicado. El resultado corresponde al HTML del entorno local. Las etiquetas sociales de las páginas públicas reproducen el título y la descripción por ruta.

### `/`

- **Título anterior** · Agencia de Relaciones Públicas en Guadalajara y México | Fernando Zea
- **Título nuevo** · Fernando Zea | Comunicación y Relaciones Estratégicas
- **Descripción anterior** · Relaciones públicas y comunicación estratégica en Guadalajara y México. 20 años de trayectoria, más de 500 emisiones de radio en vivo y 4 medios propios.
- **Descripción nuevo** · Comunicación corporativa, relaciones públicas y vinculación empresarial. Fundador de cuatro medios digitales en México, Estados Unidos y Latinoamérica.

### `/academia`

- **Título anterior** · Curso de comunicación, oratoria y hablar en público | Academia Fernando Zea
- **Título nuevo** · Academia Fernando Zea | Método de Oratoria y Comunicación
- **Descripción anterior** · Curso de comunicación y oratoria de Fernando Zea. Aprende a hablar en público, estructurar discursos, improvisar y comunicar con claridad y seguridad.
- **Descripción nuevo** · Desarrolla tu seguridad, oratoria y comunicación con el Método Fernando Zea. Formación personalizada, ejercicios prácticos y herramientas para seguir aprendiendo.

### `/agencia`

- **Título anterior** · Nuestra Agencia y Trayectoria en Comunicación | Fernando Zea
- **Título nuevo** · Agencia de Comunicación y Relaciones Públicas | Fernando Zea
- **Descripción anterior** · Conoce la agencia de Fernando Zea: 20 años de trayectoria, 4 plataformas de medios fundadas y más de 500 emisiones de radio en vivo. Guadalajara, México y América.
- **Descripción nuevo** · Agencia de comunicación corporativa, relaciones públicas y vinculación empresarial. Estrategia, vocería y posicionamiento para organizaciones y líderes.

### `/alianzas`

- **Título anterior** · Alianzas Estratégicas — Fernando Zea
- **Título nuevo** · Alianzas Estratégicas y Vinculación Empresarial | Fernando Zea
- **Descripción anterior** · Alianzas en medios, agencias, tecnología y sector empresarial en las Américas.
- **Descripción nuevo** · Explora colaboraciones entre agencias, empresas, medios y equipos de tecnología con Fernando Zea en México y las Américas.

### `/contacto`

- **Título anterior** · Contacto — Fernando Zea | Respuesta en 24 horas
- **Título nuevo** · Contacto | Fernando Zea
- **Descripción anterior** · Contáctanos para relaciones públicas, comunicación, manejo de crisis, marketing digital, desarrollo web e IA.
- **Descripción nuevo** · Consulta a Fernando Zea sobre comunicación corporativa, relaciones públicas, proyectos digitales o alianzas por WhatsApp o correo.

### `/ecosistema`

- **Título anterior** · Ecosistema Editorial — Fernando Zea
- **Título nuevo** · Ecosistema Editorial y Especialidades | Fernando Zea
- **Descripción anterior** · Cuatro plataformas de medios fundadas por Fernando Zea: Sinergia Empresarial, Glamour & Estilo, Del Deporte y Zona de Autos.
- **Descripción nuevo** · Explora el origen y las especialidades editoriales de las cuatro plataformas digitales fundadas y dirigidas por Fernando Zea.

### `/insights`

- **Título anterior** · Insights — Relaciones Públicas, Crisis y Marketing | Fernando Zea
- **Título nuevo** · Insights — Relaciones Públicas, Crisis y Marketing | Fernando Zea
- **Descripción anterior** · Artículos prácticos sobre relaciones públicas en México, manejo de crisis de reputación y marketing digital para empresas y líderes.
- **Descripción nuevo** · Artículos de Fernando Zea sobre relaciones públicas, vocería, reputación, marketing digital y desarrollo de negocios.

### `/medios`

- **Título anterior** · Presencia en Medios — Fernando Zea
- **Título nuevo** · Proyectos de Comunicación y Presencia en Medios | Fernando Zea
- **Descripción anterior** · Presencia en medios de comunicación nacionales e internacionales en México, EUA y América Latina.
- **Descripción nuevo** · Conoce proyectos de comunicación corporativa, desarrollo de negocios y presencia en medios en la trayectoria de Fernando Zea.

### `/medios-propios`

- **Título anterior** · Publica tu Marca en Nuestra Red Editorial Propia | Fernando Zea
- **Título nuevo** · Medios Digitales Propios | Fernando Zea
- **Descripción anterior** · Espacios editoriales, cobertura y colaboraciones en cuatro medios digitales propios: SinergiaEmpresarial.mx, DelDeporte.com, GlamouryEstilo.com y ZonaDeAutos.com. México, EUA y Colombia.
- **Descripción nuevo** · Conoce los cuatro medios digitales fundados por Fernando Zea: Sinergia Empresarial, Glamour y Estilo, Del Deporte y Zona de Autos.

### `/prensa`

- **Título anterior** · Prensa y colaboraciones — Fernando Zea
- **Título nuevo** · Fernando Zea en Medios | Entrevistas y Trayectoria
- **Descripción anterior** · Entrevistas, notas y participaciones públicas de Fernando Zea.
- **Descripción nuevo** · Consulta entrevistas, colaboraciones de radio, menciones en prensa y participaciones públicas de Fernando Zea, con enlaces a las fuentes.

### `/servicios/comunicacion-pr`

- **Título anterior** · Comunicación y PR — Fernando Zea | Relaciones Públicas y Manejo de Crisis
- **Título nuevo** · Relaciones Públicas y Comunicación Corporativa | Fernando Zea
- **Descripción anterior** · Servicios de relaciones públicas, comunicación estratégica, posicionamiento en medios y manejo de crisis en las Américas.
- **Descripción nuevo** · Servicios de comunicación corporativa, relaciones públicas, preparación de voceros y manejo de crisis para empresas, marcas y líderes.

El título de Inicio queda en 53 caracteres y su descripción se acortó para priorizar el mensaje principal. Los buscadores pueden mostrar fragmentos distintos. Las 21 páginas tienen una canonical absoluta localmente. En la línea base publicada se encontraron 14 canonicals, incluidas 11 relativas.

## D. Ecosistema de medios

| Medio | Dominio | Especialidad destacada |
|---|---|---|
| Sinergia Empresarial | sinergiaempresarial.mx | Empresas, economía, liderazgo y emprendimiento, con entrevistas, encuentros y vinculación. |
| Glamour y Estilo | glamouryestilo.com | Moda, belleza, entretenimiento, tendencias y certámenes. |
| Del Deporte | deldeporte.com | Noticias y análisis deportivos, fútbol y competiciones internacionales. |
| Zona de Autos | zonadeautos.com | Industria automotriz, vehículos, movilidad, innovación y lanzamientos. |

La portada conserva las tarjetas de medios. Sus nombres completos, dominios, especialidades y enlaces proceden del mismo catálogo que las otras dos páginas. Se conservaron los archivos de logotipo. Sinergia y Del Deporte usan un fondo claro de contraste para mostrar sus colores sin filtros. El JSON-LD de Medios Propios lista los cuatro sitios con `ItemList` y `WebSite`.

La descripción editorial habla de noticias, entrevistas y cobertura sectorial. Los botones comerciales conducen a consultas sobre publicidad y colaboraciones identificadas como contratadas. Se retiraron las promesas de plazos de publicación, indexación y cobertura garantizada.

## E. Academia Fernando Zea

La portada incorpora un bloque propio para la Academia. Su página pública explica el diagnóstico, el sello personal y los cinco recursos del Método Fernando Zea. Presenta el material interactivo, las respuestas escritas y las prácticas orales en video, funciones que ya existen en el campus. Conserva los cuatro precios, la periodicidad, la duración y las parcialidades. Se mantiene el marcado `Course` y se identifica a la Academia como proveedor y a Fernando Zea como creador.

## F. Agencia Fernando Zea

La Agencia prioriza comunicación corporativa, relaciones públicas, vocería y vinculación empresarial. Marketing digital, desarrollo web e IA mantienen sus páginas y su disponibilidad como servicios complementarios. La ruta de comunicación distingue gestión de prensa y opciones publicitarias. La ruta de Alianzas mantiene un punto de entrada específico. El contacto mantiene el número de WhatsApp y el correo configurados.

## G. Trayectoria profesional

Inicio presenta a Fernando Zea como ingeniero industrial, empresario y estratega de comunicación, con un enlace a las fuentes de Prensa. Los indicadores de 20 años, más de 500 emisiones y cuatro medios se conservaron conforme al repositorio. Se retiró el indicador genérico de personas alcanzadas. Las cifras existentes corresponden a los datos publicados por la marca. Su certificación documental queda fuera de esta revisión.

## H. Validaciones técnicas

- El HTML local de las 21 rutas del sitemap devolvió HTTP 200, un H1, una canonical absoluta y títulos y descripciones únicos. Open Graph y Twitter Cards incluyen título por ruta.
- Las cinco rutas de cuenta y campus mantienen `noindex`. La ruta inexistente general y el artículo inexistente devuelven HTTP 404. El sitemap y las reglas de rastreo se conservaron.
- Se preservó el grafo de identidad de la Agencia y el BreadcrumbList de su página. Inicio identifica a la Persona, la Agencia y el sitio. PR incorpora marcado Service y Academia mantiene Course.
- Se ejecutaron TypeScript, compilación y 64 pruebas del repositorio.
- Chromium recorrió las 21 rutas del sitemap a 320, 390 y 1440 px. Verificó ausencia de desbordamiento horizontal, rutas de los enlaces internos, atributos ALT en las imágenes de contenido y lectura del JSON-LD. El entorno bloqueó solicitudes externas durante la prueba local.
- En móvil se comprobó el menú, la creación del enlace de correo con los datos ingresados y las cuatro tarifas con sus botones de WhatsApp. La prueba no envió mensajes.
- Los archivos de logos, fotografías y demás recursos gráficos permanecen intactos. Los cuatro PNG de medios suman aproximadamente 1,19 MB según los manifiestos y conservan la carga diferida.

## I. Pendientes

La actualización está en la rama local actual. Queda pendiente autorización para publicar. El proxy devolvió 403 al intentar consultar los cuatro destinos editoriales externos. Se verificaron sus URLs en el sitio local. La entrega real de correo, las posiciones en Google, los datos de audiencia y los Core Web Vitals de campo requieren datos o acceso de producción. No se encontraron media kits públicos referenciados en el repositorio.

## J. Recomendaciones futuras

| Prioridad | Oportunidad | Impacto | Esfuerzo |
|---|---|---|---|
| Alta | Tras publicar, inspeccionar las principales URL en Search Console y comprobar el sitemap y la canonical elegida. | Alto | Bajo |
| Media | Revisar LCP, INP y CLS de campo por ruta y dispositivo. Priorizar las imágenes de portada y el coste de las fuentes si los datos lo justifican. | Alto | Medio |
| Media | Incorporar media kits cuando existan métricas y formatos comerciales aprobados por cada medio. | Medio | Medio |
| Media | Sustituir el flujo de correo preparado por un envío confirmado si se requiere medir consultas recibidas. | Medio | Medio |
