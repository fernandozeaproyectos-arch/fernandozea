# FernandoZea.com — Motion Design, fase 1

## Diagnóstico breve

- La portada sí ejecuta una entrada de 800 ms: opacidad y desplazamiento de 20 px. Todo el bloque de texto aparece junto; no existe una secuencia independiente de titular, descripción y botones.
- La fotografía de portada no tiene entrada ni zoom inicial.
- Existen transiciones en botones, enlaces, tarjetas y menú. El menú cambia de apariencia al desplazarse; estos efectos no equivalen a animaciones de aparición de contenido.
- No hay un sistema de aparición al desplazarse ni IntersectionObserver en las páginas. Oferta destacada, presentación personal, servicios, testimonios y páginas interiores permanecen estáticos durante la lectura.
- No hay contadores animados, parallax ni inclinación 3D.
- La animación existente no incluye una adaptación específica a la preferencia de movimiento reducido.
- La entrada del texto se comprobó en computadora y celular. No se encontró un interruptor que desactive accidentalmente las apariciones: el movimiento al desplazarse todavía no está implementado.

## Fase 1 propuesta

1. Reutilizar y adaptar la entrada existente, sin superponer una segunda animación sobre el mismo bloque.
2. Dar a la portada una secuencia de 600–900 ms: titular, descripción y botones con desfases cortos; fotografía con entrada elegante y escala de 1.03 a 1.00. Mantener sus máscaras, proporciones y composición móvil.
3. Incorporar apariciones al desplazarse en las páginas actuales: opacidad y desplazamiento de 20 px; titulares y grupos de tarjetas con escalonamiento breve.
4. Ejecutar cada aparición una sola vez, sin retrasar la lectura ni bloquear enlaces, formularios o navegación.
5. Conservar íntegros textos, cifras, imágenes, logotipos, enlaces, SEO, funciones y paleta oscura.

## Accesibilidad y rendimiento

- Mostrar el contenido normalmente si JavaScript no está disponible.
- Con movimiento reducido, mostrar inmediatamente el estado final sin zoom ni desplazamiento.
- No añadir dependencias, WebGL, Three.js, vídeos ni animaciones continuas.
- No cambiar dimensiones del contenido ni provocar desplazamientos de la página.

## Verificación final

Una comprobación agrupada en computadora y celular: portada, aparición al desplazarse, navegación entre páginas, contenido accesible sin movimiento y ausencia de scroll horizontal.

## Detalles técnicos

- Reutilizar CSS existente para las entradas y las transiciones; priorizar transform y opacity.
- Integrar un mecanismo compartido de IntersectionObserver en el contenedor de páginas existente, con limpieza al cambiar de página y observación de una sola ejecución por elemento.
- Activar el estado previo a la animación únicamente tras inicializar correctamente la observación; no ocultar contenido desde el HTML inicial.
- Evitar animar contenedores y descendientes simultáneamente o interferir con las transformaciones de controles y tarjetas.

## Presupuesto y autorización

- Auditoría y propuesta: estimación inicial de 1–2 créditos.
- Implementación de fase 1 y comprobación final: estimación orientativa de 4–6 créditos, no una garantía de consumo medido.
- Respetar el límite de 7.25 créditos y detenerse para solicitar autorización si pudiera superarse.
- No se ha modificado el sitio ni se publicará automáticamente.

## Fuera de esta autorización

- Fase 2: zoom fotográfico adicional, tarjetas 3D y contadores con las cifras existentes.
- Fase 3: propuesta de una red abstracta de conexiones mediante SVG ligero y movimiento lento, sin nuevas librerías. No implementarla en fase 1.

Esperar autorización antes de modificar el código del sitio.