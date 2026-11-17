# FernandoZea.com — Dark Luxury Motion

## Diagnóstico breve
- «Qué hacemos» en Inicio e Insights usan fondos claros mediante `surface-light`.
- Los controles compartidos de WhatsApp, incluido el flotante, conservan verde.
- La paleta global aún usa champagne y tonos secundarios del encargo anterior.
- La portada ya tiene máscaras fotográficas y entrada del texto, pero no entrada cinematográfica de la foto ni un sistema de apariciones al desplazarse.
- Algunas fotos de servicios y Agencia mantienen borde y sombra; las tarjetas solo tienen elevación convencional.

## Primera fase propuesta: identidad oscura
**Complejidad baja–media. Estimación: 3–5 créditos, incluida comprobación final; no es un bloqueo técnico del consumo.**

1. Aplicar la paleta definitiva: carbón como base, dos azules marinos para profundidad, champagne envejecido para acentos, blanco cálido y gris plata para texto.
2. Eliminar fondos claros en Inicio e Insights y en cualquier estado compartido que los produzca.
3. Unificar botones, WhatsApp y acceso flotante: primarios champagne con texto carbón; secundarios y WhatsApp oscuros con borde discreto e ícono monocromático.
4. Revisar menús desplegables, formularios, tarjetas, navegación, pie y estados de foco y paso del cursor, manteniendo contraste accesible.
5. Comprobar todas las páginas y los nueve artículos en computadora y celular, incluyendo ambos casos del carrusel y estados interactivos. Comparar el sitio publicado, sin publicar automáticamente.

**No incluye todavía nuevas animaciones, profundidad 3D ni recurso tecnológico.** Fotografías, textos, enlaces, formularios, SEO e integraciones permanecen intactos.

## Prioridades posteriores — no autorizadas
| Prioridad | Alcance | Complejidad |
|---|---|---|
| 2. Portada cinematográfica | Entrada de foto y titular, zoom inicial máximo 1.03× y profundidad mínima; conservar máscaras, rostro y proporciones. | Media |
| 3. Desplazamiento inmersivo e integración fotográfica | Apariciones una sola vez, 12–20 px y 500–700 ms; zoom fotográfico máximo 1.04×; ajustar bordes artificiales sin cambiar originales. | Media |
| 4. Microinteracciones | Inclinación de tarjetas hasta 2–3°, transición 250–350 ms, subrayado discreto y respuesta táctil sin depender del cursor. | Media |
| 5. Conexiones estratégicas | Proponer una sola composición ligera de líneas y nodos en Alianzas; incorporar únicamente si aporta valor y se autoriza. | Baja–media, opcional |

Estas prioridades no se ejecutarán automáticamente ni se dividirán para eludir el límite. Implementarlas todas requiere una nueva estimación y autorización; no se presume que caben en 7.25 créditos.

## Detalles técnicos
- Reutilizar tokens en `src/styles.css`, componentes de botones y controles existentes; sin dependencias nuevas.
- Primera fase: estilos globales, `WhatsAppButton`, `FloatingContact` y excepciones cromáticas de Inicio e Insights.
- Animaciones posteriores con CSS e IntersectionObserver; transforms y opacity, sin WebGL ni Three.js.
- Respetar `prefers-reduced-motion`, desactivar profundidad innecesaria en táctil y garantizar contenido visible si la animación no se activa.
- No modificar arquitectura, datos, servicios externos ni lógica comercial.

## Autorización solicitada
Aprobar únicamente la primera fase: identidad oscura y controles coherentes, con estimación de 3–5 créditos y límite de 7.25. Detenerse antes de ampliar el alcance o si pudiera superarse el límite.