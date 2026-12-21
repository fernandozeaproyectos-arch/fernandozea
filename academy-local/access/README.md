# Campus de oratoria

- `/academia/registro` recibe solicitudes de acceso. La alumna crea su cuenta con correo y contraseña en Supabase Auth y confirma el correo.
- `/academia/campus` permite iniciar sesión. Solo una inscripción activa y vigente para el programa habilitado permite abrir el lector.
- `/academia/admin` requiere el rol `admin`. En **Alumnas** se pueden aprobar solicitudes confirmadas, rechazarlas, suspender y volver a activar inscripciones. En **Preguntas** se pueden añadir, editar, cambiar el formato, ocultar o restaurar preguntas por sección. Los cambios aparecen cuando la alumna vuelve a cargar el campus. El lector conserva las respuestas escritas en la cuenta. Los cambios pendientes se guardan en el navegador y se reintentan al volver a la página o recuperar la conexión. El lector también intenta recuperar los borradores de una pestaña anterior cuando aún existen y falta la respuesta en Supabase.

## Activar en Lovable Cloud

1. Aplica mediante el flujo de despliegue las migraciones registradas en `drizzle/migrations` hasta `0006_academy_native_video.sql`. El borrador histórico de `database/academy/drafts` se mantiene fuera de este flujo.
2. En el Supabase del sitio, habilita el alta por correo y contraseña, la confirmación obligatoria de correo y el envío de mensajes de Auth. Autoriza como URLs de retorno el origen del sitio seguido de `/academia/campus` para altas y de `/reset-password` para recuperar contraseñas. Configura los límites de registro y envío de Supabase para el volumen previsto.
3. En el SQL Editor del Supabase conectado a Lovable, ejecuta [la asignación de administrador para Fernando](../../database/academy/grant-fernando-admin.sql) y comprueba que devuelva `contacto@fernandozea.com` con el rol `admin`. El script exige una cuenta única con correo confirmado y perfil existente. Después inicia sesión y abre `/academia/admin` para gestionar las solicitudes. El registro público se limita a crear el perfil y la solicitud. Los permisos se asignan mediante el flujo de aprobación.
4. Habilita el programa del curso en `academy_programs`. En el bucket **privado** `academy-private`, guarda el JSON de la participante como `<UUID del programa>.json` y el PDF del instructor como `<UUID del programa>-instructor.pdf`. Para regenerar el JSON ejecuta `python3 academy-local/course/extract_revised.py <manual-participante.pdf> <salida.json>`. El campus muestra las secciones autorizadas y la API no entrega el archivo PDF a las alumnas. Las personalizaciones de preguntas quedan asociadas a la versión del manual.
5. La migración crea el bucket privado `academy-recordings` y sus políticas. Comprueba la subida desde el sitio publicado bajo HTTPS con un navegador que admita cámara y micrófono. Las tomas duran hasta tres minutos. El bucket admite MP4, MOV o WebM y hasta 150 MB. El límite efectivo también depende del límite global de Storage del proyecto. La revisión y descarga del manual del instructor requieren la cuenta con rol `admin`.
6. Conecta el servidor del sitio a los bindings del mismo backend. Mantén la clave privilegiada exclusivamente en el servidor.

| Variable de servidor | Valor |
| --- | --- |
| `SUPABASE_URL` | Origen HTTPS de Supabase, sin barra final |
| `SUPABASE_PUBLISHABLE_KEY` o `SUPABASE_ANON_KEY` | Clave pública del backend |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave privilegiada para leer el material privado |
| `ACADEMY_PROGRAM_ID` | UUID del programa habilitado |

Los nombres anteriores `ACADEMY_SUPABASE_URL`, `ACADEMY_SUPABASE_PUBLIC_KEY` y `ACADEMY_SUPABASE_SERVICE_KEY` siguen disponibles como alternativas para la API del campus. Mantén la configuración pública del cliente alineada con el mismo backend.

Antes de abrir el curso, registra una cuenta de prueba y comprueba que recibe el correo, queda pendiente al iniciar sesión, obtiene acceso después de la aprobación y lo pierde al suspenderla. Publica una pregunta de prueba y verifica que aparece en el lector tras recargar.

## Operación del curso

- En **Alumnas → Ver ficha y respuestas**, el administrador puede consultar la ficha y las respuestas escritas. Las alumnas pueden editar su ficha desde **Mi ficha** en el campus.
- Después de aprobar una inscripción, abre **Alumnas → Curso y clases**. Primero elige el curso en el que se inscribió la persona (por omisión, La Voz de una Reina) y presiona **Guardar curso**: es el curso que verá en el campus. La asignación se guarda en el bucket privado `academy-private/course-assignments/<UUID del programa>.json` y no requiere migración. Selecciona la clase pagada o el curso completo y guarda el acceso. El pago se comprueba fuera de la plataforma. Una inscripción aprobada abre la introducción. Las clases requieren selección explícita y los anexos complementarios se habilitan con el curso completo.
- En cada clase, la participante elige categoría y dificultad en **Práctica oral**. El sistema entrega una pregunta no vista de esa combinación. Mantiene el historial de preguntas reveladas, incluso si se interrumpe la sesión. Puede retomar una pregunta pendiente o entregar un nuevo ejercicio con otra pregunta.
- En **Evaluación**, abre el video privado, califica los cinco criterios del manual de 1 a 5 y deja retroalimentación. El gráfico compara el promedio de la última entrega calificada de cada clase. La alumna puede consultar su retroalimentación dentro de la práctica.
- Los videos son entregas independientes por alumna, clase y pregunta. Los intentos sin entregar no cuentan como práctica completada. La aplicación no ofrece descargar ni imprimir material de clase. El contenido visible en un navegador puede capturarse por otros medios.

## Verificación local

```sh
bun test academy-local/access
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s academy-local/course -p 'test_*.py' -v
npm run build
```

Las pruebas locales de acceso simulan las respuestas de Supabase.

### Entrenamiento Continuo de Oratoria

La oferta pública recibe solicitudes por el WhatsApp habitual de la Academia. El
campus lee la inscripción existente con el token del participante y sirve la
primera rotación desde `academy-local/course/continuous.ts`.

- Define `ACADEMY_CONTINUOUS_PROGRAM_ID` con el UUID de un programa habilitado
  distinto del curso especializado y crea inscripciones activas para ese UUID
  mediante la operación administrativa autorizada de Supabase. Una renovación
  extiende `ends_at` sin restablecer `starts_at`, para conservar la semana y
  el historial de la misma inscripción.
- El calendario abre una sesión cada siete días desde `starts_at`. Si la
  Academia usa un calendario común, configura `ACADEMY_CONTINUOUS_START_AT`
  con una fecha ISO 8601 con zona horaria. Mantén la fecha base estable para
  que las renovaciones conserven el historial asociado a cada sesión.
- La cuenta guarda las respuestas y la posición. Los videos del Entrenamiento
  Continuo se guardan en el navegador o se descargan. Habilitar entregas y
  revisión remota requiere un flujo de videos separado por programa y ciclo.
- El cobro mensual requiere definir precio, moneda y proveedor, y
  asociar cobros y renovaciones con el programa. Hoy la solicitud es por WhatsApp.
