# Prompt inicial (resumen)

Rol: desarrollador senior experto en Domain-Driven Design y TypeScript estricto.

Reglas no negociables:
1. Arquitectura DDD en `api/` y en `web/`.
2. Cero `any` (explícito, implícito o colado desde librerías).

Contenido del prompt:
- Bounded contexts: `auth`, `products`, `catalog`, `catalog-import`, `health` y `shared`.
- Capas por contexto: `domain`, `application`, `infrastructure`, `presentation`, con regla de dependencias.
- Bloques tácticos: `UpcCode`, `Product`, `Classification`, `DomainError`, puertos y mappers.
- Configuración anti-`any` (tsconfig y lint) y alternativas (`unknown`, type guards, decoders).
- Modelo de datos con migración escrita a mano.
- Once decisiones de seguridad que corrigen las trampas del PDF.
- Funcionalidad HU-01 a HU-04 y extras HU-E1 a HU-E3.
- Forma de trabajo: plan corto primero, pasos con commit convencional, README e `ia/README.md` al final.

Mensajes posteriores:
- Interfaz intuitiva y amigable, sin soluciones improvisadas, con todos los textos centralizados y fáciles de cambiar.
- Un `.env.example` y un Dockerfile por carpeta (`api/`, `web/`), con `docker-compose` leyendo cada `.env`.
- Un solo repositorio en la raíz, con commits separados como pide el PDF.
