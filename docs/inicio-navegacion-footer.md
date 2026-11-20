# Inicio, navegación y pie de página de FernandoZea.com

## A. Estructura anterior y nueva

La versión que estaba en el entorno de trabajo al iniciar esta tarea tenía trece bloques principales. La Academia aparecía en cuarto lugar y cuatro desarrollos de servicios se mostraban como secciones separadas.

| Posición | Estructura anterior | Estructura nueva |
|---|---|---|
| 1 | Hero | Hero de comunicación corporativa y relaciones estratégicas |
| 2 | Servicios principales | Comunicación corporativa, relaciones públicas, vinculación y presencia institucional |
| 3 | Medios propios | Ecosistema de Medios Propios |
| 4 | Academia | Trayectoria profesional |
| 5 | Trayectoria profesional | Especialidades y soluciones |
| 6 | Venta directa y network marketing | Credibilidad y resultados documentados |
| 7 | Comunicación y PR | Academia Fernando Zea |
| 8 | Manejo de crisis | Contacto corporativo |
| 9 | Web y marketing digital | Integrado en el bloque 5 |
| 10 | IA aplicada | Integrada en el bloque 5 |
| 11 | Testimonios | Sustituidos en la portada por referencias y proyectos con fuentes |
| 12 | Captación de correo para una guía | Retirada de la portada mientras se valida la entrega |
| 13 | CTA corporativa | Integrada en el bloque 8 |

El bloque 5 agrupa las tarjetas de crisis, posicionamiento, web y marketing digital e IA aplicada. También incluye la especialidad de venta directa y network marketing. Los enlaces conducen a las páginas existentes. El bloque 6 apunta a las referencias de Prensa, los proyectos descritos en Medios e Insights.

## B. Academia en la posición 7

**Academia Fernando Zea** es la séptima sección de contenido. El bloque presenta «Pensar. Cuestionar. Comunicar.», el Método Fernando Zea, la práctica en casa y las modalidades individual y semipersonalizada. El botón **Conocer la Academia** conduce a `/academia`. El contacto de la octava sección está dedicado a las consultas corporativas.

## C. Navegación de escritorio y móvil

Escritorio presenta **Servicios · Medios Propios · Sobre Mí · Academia · Contacto**, además del acceso de cuenta. El logotipo lleva a Inicio y tiene nombre accesible. Evitar un enlace de Inicio adicional deja espacio para el botón de contacto y los dos accesos directos.

- **Servicios** reúne comunicación y relaciones públicas, posicionamiento en medios, marketing digital, web e IA, y alianzas estratégicas. Las áreas de marketing siguen disponibles en su submenú.
- **Sobre Mí** reúne trayectoria profesional, presencia en medios e Insights. La etiqueta «Presencia en Medios» apunta a la ruta existente `/prensa`.
- El menú móvil se abre como diálogo modal con submenús expandibles, áreas táctiles de al menos 44 px para los controles y retorno del foco al cerrarlo con Escape.

## D. Pie de página

El pie usa cuatro columnas en escritorio y una distribución adaptable en pantallas más pequeñas. Agrupa la marca, Explorar, Medios Propios y Academia con Contacto. Incluye el año dinámico y los datos de contacto configurados. **Método Fernando Zea** y **Programas de Formación** enlazan con `/academia#metodo` y `/academia#programa`.

## E. Los cuatro medios

Se comprobaron las tarjetas individuales y los enlaces del pie para **Sinergia Empresarial**, **Glamour y Estilo**, **Del Deporte** y **Zona de Autos**. Las tarjetas de la sección 3 usan los archivos originales y el catálogo editorial existente, que aporta nombre, dominio, especialidad y descripción.

## F. Archivos de esta actualización

- `src/routes/index.tsx`
- `src/components/site/Header.tsx`
- `src/components/site/Footer.tsx`
- `docs/inicio-navegacion-footer.md`

La actualización previa de SEO permanece en el mismo entorno de trabajo. Su alcance se detalla en `docs/auditoria-fernandozea.md`.

## G. Validaciones

- TypeScript, compilación y 64 pruebas del repositorio.
- Chromium a 320, 390, 768, 1280 y 1440 px. Se verificaron ocho secciones principales, un H1, la Academia en la séptima posición, los cuatro medios en la tercera sección y el pie de página.
- En móvil se verificaron apertura por teclado, foco inicial, submenús, Escape, retorno del foco, áreas táctiles y navegación a la Academia. En escritorio se probaron los dos desplegables y los accesos directos.
- Se comprobaron los enlaces del pie, los anclajes de Academia, el título SEO de Inicio y su canonical. Se verificaron las cuatro tarifas en la página de Academia.

## H. Problemas encontrados y pendientes

- Los enlaces del pie a privacidad y aviso legal apuntaban a `#`. Se retiraron esos marcadores. Falta disponer de documentos o destinos legales aprobados.
- Los testimonios anónimos de Inicio carecen de atribución comprobable en el repositorio. Quedan para revisión antes de mostrarlos como declaraciones reales. El componente compartido conserva su uso previo en otras páginas.
- La guía promocionada en Inicio tiene una nota pendiente para sustituir el archivo de la guía y su formulario solo marca el estado de éxito. Se retiró el bloque de la portada. Contacto y WhatsApp siguen disponibles desde la sección 8.
- Los destinos de los medios externos quedaron comprobados como URLs configuradas. El proxy bloqueó su comprobación directa en la auditoría previa.
- Los cambios están en la rama actual, pendientes de publicación autorizada.

## I. Recomendaciones adicionales

1. Facilitar los destinos de privacidad y aviso legal aprobados para añadirlos al pie.
2. Revisar fuentes y permisos de los testimonios. Publicar casos documentados conforme se aprueben.
3. Validar la entrega efectiva de la guía o preparar un recurso descargable antes de reincorporar la captación de correo.
