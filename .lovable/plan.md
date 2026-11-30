# Práctica guiada: resultado de la verificación (solo lectura)

## Estado
- No aplicada todavía: no existen la columna `guided_title` ni la función `academy_practice_guided`.
- Lista para aplicarse: no encontré incompatibilidades.

## Comprobaciones
- Restricción `academy_practice_questions_prompt_key` UNIQUE(prompt): existe (la usa ON CONFLICT).
- `category` permite 'certamen'; `difficulty` 1–3 (usa 1); `lesson` 1–12 (usa 2–12); `id` es identity.
- UNIQUE(student_id, question_id) en intentos: existe.
- Firmas de draw, history y submit coinciden con la migración; submit no se modifica.
- Draw actual = versión de la migración sin el filtro `guided_title IS NULL`; history actual = sin `COALESCE(guided_title, prompt)`.
- Datos: 720 preguntas (360 certamen / 360 criterio), 1 intento, 0 prompts 'guided:%'.
- Bucket `academy-recordings`: privado, 45 MB, solo video/webm y video/mp4.
- service_role: sin permisos directos sobre tablas academy_*; no es problema porque la función nueva corre como dueño y la migración le da EXECUTE solo a service_role.

## Siguiente paso (requiere tu autorización)
Aplicar el archivo exacto del commit 406fdc1. Nada cambiado ni publicado.
