# Catálogo de Productos UPC

Aplicación full-stack: carga un CSV de productos a PostgreSQL, expone una API REST con JWT y roles, y ofrece un front para consultar y administrar el catálogo.

| Carpeta | Contenido | Puerto |
|---|---|---|
| `api/` | NestJS 11 + TypeORM + PostgreSQL (DDD por bounded contexts) | 3000 |
| `web/` | Next.js 16 (App Router) + Tailwind (DDD por módulos) | 3001 |
| `data/` | `productos.csv` (fuente de la carga inicial) | — |
| `ia/` | Documentación del uso de IA | — |

## Cómo levantar todo

Los `.env` no se versionan. Antes de arrancar, crea el de cada carpeta a partir de su ejemplo (los valores del ejemplo sirven tal cual en local; solo cambia `JWT_SECRET` por uno propio de 32 caracteres o más):

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env
```

### Opción A: todo con Docker

```bash
docker compose up -d --build
docker compose exec api node dist/modules/catalog-import/presentation/seed.cli.js
```

La API aplica las migraciones al arrancar. Cada servicio lee el `.env` de su carpeta (`api/.env`, `web/.env`). Abre http://localhost:3001.

### Opción B: base en Docker, API y front en local

```bash
docker compose up -d db

cd api
npm install
npm run migration:run
npm run seed
npm run start:dev          # http://localhost:3000

cd ../web
yarn install
yarn dev                   # http://localhost:3001
```

Adminer (opcional): `docker compose --profile tools up -d` y abre http://localhost:8080.

## Carga inicial

```bash
cd api && npm run seed
```

- Normaliza las filas, resuelve duplicados y escribe en una transacción con SQL parametrizado.
- Es idempotente: `INSERT … ON CONFLICT (upc_code) DO UPDATE … WHERE products.updated_date < EXCLUDED.updated_date`. Ejecutarla de nuevo no duplica nada.
- Imprime un resumen y escribe `api/import-report.json` con las filas no cargadas y el motivo.
- Crea los usuarios de prueba.

Resultado con el CSV entregado: 120 filas leídas, 112 productos cargados, 3 duplicados resueltos, 5 filas rechazadas, 5 categorías y 17 subcategorías.

## Credenciales de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin: consulta, crea, edita y elimina |
| `manager@prueba.local` | `Manager123!` | manager: solo consulta |

```bash
curl -c cookies.txt -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin@prueba.local","password":"Admin123!"}'

curl -b cookies.txt http://localhost:3000/auth/me
curl -b cookies.txt "http://localhost:3000/products?pageSize=5"
```

El login responde `{ "accessToken": "…", "username": "…", "role": "admin" }` y además fija la cookie `upc_session` (`HttpOnly`, `SameSite=Lax`). El navegador usa la cookie; los clientes de API pueden usar también `Authorization: Bearer <accessToken>`.

## Endpoints

| Método | Ruta | Rol |
|---|---|---|
| POST | `/auth/login` | público (fija la cookie de sesión) |
| POST | `/auth/logout` | público (borra la cookie) |
| GET | `/auth/me` | autenticado (devuelve usuario y rol de la sesión) |
| GET | `/health` | público (verifica la BD) |
| GET | `/products?page=&pageSize=&search=` | admin, manager |
| GET | `/products/exists?upcCode=&excludeId=` | admin, manager |
| GET | `/products/:id` | admin, manager |
| POST | `/products` | admin |
| PUT | `/products/:id` | admin |
| DELETE | `/products/:id` | admin |
| GET | `/categories` | admin, manager |
| GET | `/categories/:categoryCode/subcategories` | admin, manager |

Errores: `{ statusCode, code, message, fieldErrors?, requestId? }`. El front traduce `code` a texto desde un único archivo.

## Pruebas y calidad

```bash
cd api && npx tsc --noEmit && npm run lint && npm test
cd web && yarn lint && yarn build
```

## Arquitectura

**API (`api/src`)**: un módulo Nest por bounded context (`auth`, `products`, `catalog`, `catalog-import`, `health`) más `shared/` (kernel). Cada contexto tiene `domain/` (TypeScript puro: entidades, value objects, errores, puertos), `application/` (casos de uso), `infrastructure/` (TypeORM, bcrypt, JWT, CSV) y `presentation/` (controllers, DTOs, guards). Los controllers y casos de uso nunca importan infraestructura; el módulo conecta cada puerto con su adaptador. Un único filtro global traduce `DomainError.kind` a HTTP.

**Front (`web/src`)**: `app/` solo compone; `modules/<auth|products|catalog>` con `domain`, `infrastructure`, `application` y `presentation`; `shared/` con cliente HTTP tipado, decoders y componentes de UI.

**Textos centralizados**: todo texto visible está en `web/src/shared/i18n/messages.ts`. Para cambiar un mensaje, etiqueta o error se edita solo ese archivo.

**Cero `any`**: `strict` y flags extra en ambos `tsconfig`; reglas `no-explicit-any` y `no-unsafe-*` en `error`; los datos externos entran como `unknown` y pasan por type guards o decoders.

## Supuestos y decisiones

El PDF pide varias cosas inseguras. No se implementaron tal cual:

1. **`JWT_SECRET`** vive solo en `api/.env`. No viaja en `X-Jwt-Secret` ni en `NEXT_PUBLIC_*`: quien controla el secreto puede firmar tokens de admin.
2. **Contraseñas con hash bcrypt**, no legibles desde la BD. Soporte debe restablecer, no consultar.
3. **Login por `POST /auth/login`** con credenciales en el body (en la URL quedan en logs e historial).
4. **El token expira (8 h)** y el navegador lo guarda en una **cookie `HttpOnly`**, no en `localStorage`: ningún script del front puede leerlo, lo que limita el robo de sesión por XSS. Nunca viaja en el body de las peticiones. La API también acepta `Authorization: Bearer` para clientes que no son un navegador.
5. **Eliminar con `DELETE /products/:id`**, no con `GET …/delete` (un GET no debe modificar datos).
6. **El 401 del login es genérico**: no revela si el usuario existe.
7. **Los 5xx devuelven un mensaje genérico y un `requestId`**; el detalle técnico va solo al log del servidor.
8. **La auditoría la pone el servidor** con el usuario del token (`dateAdded`, `updatedDate`, `addedBy`, `modifiedBy`). El DTO rechaza campos extra, así que el cliente no puede falsearla.
9. **UPC duplicado**: `GET /products/exists` más `UNIQUE` en la BD (409). El front no descarga todo el catálogo.
10. **CORS** restringido a `http://localhost:3001` (configurable con `CORS_ORIGIN`).
11. **La carga es un comando CLI** (`npm run seed`), no un endpoint público.

Otras decisiones:

- **UPC como `CHAR(12)`**, no numérico: conserva los ceros a la izquierda. Tiene `CHECK` de 12 dígitos y `UNIQUE`.
- **Filas del CSV**: el PDF dice cargar todas, pero hay filas que no se pueden cargar sin inventar datos. Se reparan UPC sin ceros (`10433218194` → `010433218194`), en notación científica (`4.24E+11`) y con espacios; códigos en minúscula; fechas `dd/mm/aaaa`; y descripciones con coma sin comillas. Se rechazan y se reportan en `import-report.json` solo cinco: UPC con una letra (`32871O122691`), sin categoría, sin subcategoría, con una fecha inexistente (`2026-02-30`) y con una subcategoría que pertenece a otra categoría (`BEB` con `LAC-LEC`). Ante un UPC repetido se conserva el de `UpdatedDate` más reciente.
- **Descripción vacía**: se carga tal cual (una fila del CSV la trae vacía); el formulario sí la exige.
- **Sesión del front**: no se guarda nada en el navegador desde JavaScript. Al cargar, el front pregunta `GET /auth/me`; si la cookie es válida restaura la sesión. El PDF pedía `localStorage`; se cambió a propósito por la cookie `HttpOnly`.
- **CSRF**: la cookie es `SameSite=Lax`, el CORS permite solo `CORS_ORIGIN` con credenciales y la API solo lee cuerpos JSON. En producción se debe poner `COOKIE_SECURE=true` (HTTPS).
- **Editar** usa `PUT` con el formulario completo.
- **Roles**: el manager solo hace GET; la API devuelve 403 y el front oculta crear, editar y eliminar.
- **`web/` usa `nodeLinker: node-modules`**: Turbopack no compila con Yarn PnP.
- **Migraciones y carga** usan `--env-file-if-exists` para funcionar igual con `.env` local o con variables del contenedor.
- **Docker**: `DATABASE_URL` se sobrescribe en el compose para apuntar al host `db`.
