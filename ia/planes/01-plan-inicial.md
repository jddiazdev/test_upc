# Plan inicial aprobado

## Pasos, con commit sugerido en cada uno
1. Configuración estricta sin `any` y limpieza del boilerplate.
2. Kernel compartido, config tipada, conexión a la BD y migración.
3. Dominio de `products` (`UpcCode`, `Product`, `Classification`, errores, puertos) y tests.
4. `auth`: login, JWT, guards y decoradores.
5. Casos de uso e infraestructura de `products`, `catalog` y `health`, con el filtro global.
6. `catalog-import`: normalizador, seed idempotente y `import-report.json`.
7. Tests con repositorios en memoria.
8. Front: base, auth y sesión.
9. Front: productos y catálogo.
10. README, `ia/README.md` y verificación final.

## Estructura
Ver el README principal, sección "Arquitectura".
