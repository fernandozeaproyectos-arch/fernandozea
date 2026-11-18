# Campus de oratoria

El público entra por `/academia/campus`. El correo electrónico es el nombre de
usuario. El lector presenta el manual oficial como secciones navegables,
clases, ejercicios y anexos. La app no ofrece registro público. El cuerpo del
manual se carga desde almacenamiento privado y solo después de validar la
identidad y la inscripción vigente en el servidor.

## Activar en el servidor

1. Usa el backend Supabase del proyecto existente en Lovable Cloud. Habilita
   correo con contraseña y desactiva el registro público en Auth. Gestiona
   las invitaciones, la activación y la recuperación desde ese backend.
2. Revisa y aplica de forma explícita
   `database/academy/drafts/001_academy_foundation.sql` en ese proyecto.
   Crea un programa habilitado. Para cada cuenta confirmada, crea su perfil,
   asigna el rol `student` mediante la conexión privilegiada y registra una
   inscripción activa para el programa.
3. Crea el bucket **privado** `academy-private` y sube
   `academy-local/course/manual.json` con el nombre `<UUID del programa>.json`.
   Conserva el bucket sin políticas que permitan lectura a clientes. El
   servicio solo consulta ese objeto después de que el RPC de inscripción
   autoriza la solicitud.
4. Conecta el servidor del sitio a los bindings del backend existente. Si el
   host ya los inyecta en el servidor, reutilízalos. Los secretos de una
   función de Lovable Cloud solo sirven al servidor del sitio si también
   están disponibles en su entorno de ejecución.

| Variable de servidor | Valor |
| --- | --- |
| `SUPABASE_URL` | Origen HTTPS del backend de Lovable Cloud, sin barra final |
| `SUPABASE_PUBLISHABLE_KEY` o `SUPABASE_ANON_KEY` | Clave pública del mismo backend |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave privilegiada del mismo backend, solo en el servidor |
| `ACADEMY_PROGRAM_ID` | UUID del programa habilitado |

Para instalaciones que ya usan los nombres `ACADEMY_SUPABASE_URL`,
`ACADEMY_SUPABASE_PUBLIC_KEY` y `ACADEMY_SUPABASE_SERVICE_KEY`, estos siguen
funcionando como alternativa. Mantén las claves privilegiadas fuera de
cualquier variable `VITE_`.

Usa HTTPS para el sitio alojado. La cookie de sesión es HttpOnly, SameSite
Strict y Secure por HTTPS. Caduca a más tardar en una hora. Al cerrar sesión
se elimina la cookie de este navegador. Tras caducar, se requiere volver a
ingresar. El servicio comprueba el permiso en cada solicitud de contenido.

Antes de incorporar participantes, verifica en un entorno de prueba con una
cuenta confirmada y una inscripción real que el lector abra, que la cuenta sin
inscripción no lo abra y que la suspensión bloquee nuevas lecturas. Comprueba
también que el objeto del bucket no se pueda descargar sin autorización.

## Verificación local

```sh
bun test academy-local/access
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s academy-local/course -p 'test_*.py' -v
npm run build
```

Las pruebas locales de acceso simulan las respuestas del proveedor. La
preparación de invitaciones de `access.server.ts` sigue siendo una función local.
La operación de cuentas e inscripciones se realiza en el proveedor y la base
de datos.
