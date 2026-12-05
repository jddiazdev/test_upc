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

## Qué verifiqué

- La interfaz se recorrió en un Chrome real: login y logout con cookie, listado, importación de CSV como admin y como gerente (sin acceso).
- Aún conviene recorrer a mano crear, editar y eliminar con ambos roles.

## Extra no pedido

- **Importar el CSV desde la interfaz** (solo admin): la lógica de importación se reutiliza tal cual desde `POST /catalog-import`, de modo que el comando y la pantalla comparten el mismo normalizador y el mismo upsert idempotente.

## Mi criterio

La IA escribió la mayor parte del código, las pruebas y la documentación. Yo definí las reglas y revisé el resultado, y en estos puntos cambié el rumbo:

- Sesión en cookie `HttpOnly` en lugar de `localStorage`, con `Secure` configurable.
- No inventar datos para cargar las 120 filas del CSV: se reparan solo los casos inequívocos y el resto se reporta.
- Importación del CSV desde la interfaz, solo para admin.

Más prompts en `prompts/` y el plan en `planes/`.
