# Laboratorio de Retórica e Impacto — esquema del contenido

Contenido privado del campus: se sirve solo a alumnado con sesión, desde el servidor.
Cada ficha vive en `recursos/<id>.json`; los bancos, en `bancos/<nombre>.json`.
Valida todo con: `python3 academy-local/retorica/validar.py`

## Reglas de redacción (obligatorias)

- Español de México, de **tú**, claro, cálido y profesional. Nada infantil.
- Nunca uses las palabras «persuadir», «persuasión», «persuasivo/a». Usa convencer, conectar,
  inspirar, argumentar, comunicar, influir positivamente.
- Todo es **original**. No cites frases célebres, no atribuyas frases a personas reales o famosas,
  no menciones marcas, políticos ni celebridades.
- **No inventes estadísticas, estudios ni datos del mundo real.** Cuando un ejemplo necesite un dato,
  usa datos del propio hablante («en mi equipo», «de mis 40 clientes del mes») o hechos generales
  verificables y no numéricos. Nada de «según Harvard», «un estudio demostró», «el 80 % de las personas».
- Ejemplos variados de verdad: no repitas una frase cambiando una palabra.
- Definiciones exactas según la retórica clásica y la lingüística. Si un término tiene matices
  (p. ej. antimetábole es un tipo de quiasmo; símil vs. metáfora), explícalos en `differences`.
- Adecuado para cualquier edad: sin violencia gráfica, sexo, insultos ni temas que ridiculicen a nadie.

## Contextos válidos (`context`)

`cotidiano`, `certamen`, `entrevista`, `liderazgo`, `negocios`, `ventas`, `conferencia`,
`presentacion`, `redes`, `debate`.

## Perfiles válidos (`profiles`)

`general`, `certamen`, `liderazgo`, `empresarial`, `comercial`, `interpersonal`, `conferencias`,
`medios`, `digital`.

## Ficha: `recursos/<id>.json`

```json
{
  "id": "antitesis",                       // igual al catálogo
  "level": "principiante",                 // principiante | intermedio | avanzado
  "pronunciation": null,                   // p. ej. "e-pi-ZEU-xis" solo si ayuda; si no, null
  "alsoIn": ["claridad"],                  // otras categorías donde también sirve (puede ir vacío)
  "simple": "Una o dos frases que entienda cualquiera.",
  "technical": "Definición técnica precisa (1–3 frases).",
  "purpose": "Para qué sirve (1–2 frases).",
  "when": "Cuándo usarlo y cuándo no (1–3 frases).",
  "how": ["Paso 1", "Paso 2", "Paso 3"],   // 3 a 5 pasos concretos para construirlo
  "formula": "No es X, es Y.",             // fórmula práctica o null si no aplica
  "formulaNote": "Es una forma de construirla, no la única…", // obligatoria si hay fórmula
  "ordinary": { "before": "Mensaje ordinario.", "after": "El mismo mensaje con el recurso." },
  "examples": [                            // mínimo 5, al menos 5 contextos distintos
    { "context": "certamen", "text": "…", "note": "Qué lo hace funcionar (breve)." }
  ],
  "incorrect": [                           // mínimo 2 usos incorrectos
    { "text": "…", "why": "Por qué no funciona o no es este recurso." }
  ],
  "mistakes": ["…", "…", "…"],             // mínimo 3 errores frecuentes
  "differences": [                         // mínimo 1; vs = id del catálogo
    { "vs": "paradoja", "text": "En qué se parecen y en qué se distinguen." }
  ],
  "naturalness": ["…", "…", "…"],          // mínimo 3 consejos para usarlo con naturalidad
  "identify": [                            // exactamente 3 ejercicios de identificación
    {
      "type": "single",                    // single: una correcta | multi: varias correctas
      "prompt": "¿Cuál de estas frases contiene una antítesis?",
      "options": ["…", "…", "…", "…"],     // exactamente 4
      "answers": [2],                      // índices (0–3) de las correctas
      "explanation": "Por qué la correcta lo es.",
      "optionNotes": ["…", "…", "…", "…"]  // por qué cada opción es o no es (4)
    }
  ],
  "practice": [                            // exactamente 3; al menos 1 transform y 1 construct
    {
      "type": "transform",                 // transform: reescribe una frase | construct: crea una nueva
      "instruction": "Transforma la frase usando una antítesis.",
      "original": "Debemos aprender de nuestros errores.",   // obligatorio en transform; null en construct
      "hints": ["Pista 1", "Pista 2"],      // 2 pistas graduales
      "solutions": ["Solución posible 1", "Solución posible 2"]  // mínimo 2 respuestas válidas distintas
    }
  ],
  "oral": [                                // exactamente 3 retos orales, dificultad creciente
    {
      "prompt": "Habla 45 segundos sobre el miedo al fracaso usando al menos dos antítesis.",
      "context": "cotidiano",
      "prepSeconds": 15,                   // 0 a 60
      "speakSeconds": 45,                  // 30 a 180
      "minUses": 2                         // cuántas veces usar el recurso
    }
  ],
  "professional": {                        // aplicación profesional (etapa Domina)
    "context": "certamen",
    "prompt": "Un jurado te pregunta: ¿qué significa para ti el éxito? Construye tu respuesta con una antítesis."
  },
  "combinesWith": ["anafora", "tricolon"], // 2 a 4 ids que combinan bien (etapa Domina)
  "selfCheck": [                           // 4 o 5 afirmaciones de autoevaluación en primera persona
    "Puedo explicar con mis palabras qué es una antítesis."
  ]
}
```

## Bancos (`bancos/`)

- `fundamentos.json`: `{ "pillars": [5 × {id: ethos|pathos|logos|kairos|topos, name, label, simple, why, everyday, professional, signals:[3]}], "combined": {text, example, breakdown:[{pillar, part}]}, "classify": [≥15 × {text, answer: pillarId, explanation}] }`
- `temas.json`: 150 × `{ id, topic, profiles:[…] }` — temas de improvisación variados.
- `presion.json`: 150 × `{ id, scenario, profiles:[…], question, tip }` — scenario ∈ `trabajo, periodistica, prensa, certamen, comercial, reunion, conferencia, dificil`.
- `argumentos.json`: 60 × `{ id, claim, profiles:[…], pro:[3 ideas], con:[3 ideas], evidence:[2–3 tipos de evidencia que conviene buscar], objection, concession }` — afirmaciones debatibles y respetuosas; sin datos inventados.
- `combinaciones.json`: 50 × `{ id, level: principiante|intermedio|avanzado|dominio, resources:[2–6 ids], topic, context, seconds, prompt }`.
- `discursos.json`: 30 × `{ id, title, context, profiles:[…], parts:[ {kind:"text", text} | {kind:"gap", gap: apertura|transicion|argumento|analogia|frase|cierre, instruction, sample} ] }` — cada discurso con 2–4 huecos.
- `detectives.json`: ≥60 × `{ id, text, context, resources:[1–3 ids], explanation }` — fragmentos de discursos, frases o respuestas; varios pueden tener más de un recurso.
- `fabrica.json`: ≥60 × `{ id, idea, resources:[2–3 ids], samples:[{resource, text}] }` — ideas ordinarias para convertir en frases memorables.
- `ideas.json`: ≥30 × `{ id, idea, versions:[{resource, text} × 10] }` — «una idea, diez maneras».
