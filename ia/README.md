# Uso de IA

## Herramientas

- **Claude Code** (modelo Claude Sonnet 5.5) en terminal: planificación, generación de código, ejecución de comandos y verificación.

## Cómo la usé

1. Le di un prompt con las reglas no negociables (DDD estricto, cero `any`), la estructura de bounded contexts y las decisiones de seguridad. Ver `prompts/`.
2. Pedí primero un plan y lo aprobé antes de escribir código. Ver `planes/`.
3. La IA leyó el PDF y el CSV antes de implementar, y detectó que el entorno no coincidía con el prompt (carpeta `api-upc`, Nest 11, Jest y ESLint, Yarn PnP).
4. Verificó cada capa ejecutando `tsc`, lint, tests, la migración, la carga dos veces y llamadas `curl` reales.

## Qué acepté

- La estructura DDD por contexto con puertos y tokens `Symbol`.
- El normalizador del CSV como dominio puro, con la deduplicación y la regla de subcategoría por mayoría de votos.
- El escritor SQL idempotente con `ON CONFLICT … WHERE`.
- El filtro global de errores y los códigos de error estables que el front traduce.
- El archivo único de mensajes `messages.ts`.

## Qué modifiqué

- **Stack de la API**: el prompt pedía Nest 12, Vitest y oxlint; el proyecto era Nest 11 con Jest y ESLint. Adapté reglas equivalentes (`no-unsafe-*` en `error`).
- **Raíz del repo**: renombré `api-upc` a `api` y quité el `.git` interno de `web/` para un único repositorio.
- **Archivos `.env`**: uno por carpeta, con `docker-compose` leyendo cada uno. A petición del usuario no se versionan (se reescribió el historial para quitarlos); se documentan en `.env.example`.
- **Sesión en cookie `HttpOnly`**: a petición del usuario sustituí el `localStorage` del front por una cookie `HttpOnly` fijada por la API, con `GET /auth/me` y `POST /auth/logout`.
- **Validación del UPC en el DTO** (`Matches`) para que el formulario muestre todos los errores a la vez.

## Qué descarté

- **`web/` con Yarn PnP**: lo dejé al principio, pero `next build` falla con Turbopack. Cambié a `node-modules`.
- **Las trampas de seguridad del PDF** (secreto en el front, contraseñas legibles, login por GET, token que no expira, borrado por GET, token en el body, 5xx con detalle técnico, CORS abierto, carga por endpoint público). Ver "Supuestos y decisiones" en el README principal.
- **Cargar las 120 filas del CSV sin excepción**: cinco no se pueden guardar sin inventar datos.
- **`cacheComponents` y `partialPrefetching`** que traía el scaffold de Next: no aportan a un front 100 % cliente y añaden restricciones.

## Qué no verifiqué

- No probé la interfaz en un navegador real: las herramientas de Chrome no estaban disponibles. El front se validó con `yarn lint`, `tsc`, `yarn build` y respuestas 200 de las páginas. Conviene recorrer a mano login, listado, crear, editar y eliminar con ambos roles.
