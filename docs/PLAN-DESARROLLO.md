# Plan de desarrollo

Encontraloose publica, busca y recupera objetos perdidos o encontrados en universidades, centros comerciales, colonias, comunidades y eventos de El Salvador.

Este documento cubre el estado de las fases 00 y 01. El diseño de la base de datos y las funcionalidades de negocio no están iniciados.

## Fase 00 — Inicialización

Estado: hecha en el directorio raíz del proyecto.

- Aplicación React con Vite, TypeScript y Tailwind CSS.
- React Router para la navegación básica.
- Lucide React como librería de iconos.
- Estructura modular de carpetas, sin módulos de negocio.
- Página inicial provisional con el nombre, la frase y una descripción del propósito.
- Repositorio Git local preparado para el remoto oficial, sin commit ni push.

## Fase 01 — Conexión de infraestructura

Estado: configuración local lista. La verificación remota de solo lectura quedó bloqueada por la autorización de Supabase.

- MCP de Supabase declarado en `.cursor/mcp.json`, con `read_only=true`.
- Variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Cliente oficial centralizado en `src/lib/supabase.ts`.
- `.env.local` excluido de Git.
- Script de lectura `npm run check:supabase`.

Pendiente de esta fase, sin tocar la base de datos:

- Autorizar el servidor MCP en Cursor.
- Confirmar por MCP el identificador del proyecto, la URL, las tablas de `public`, las migraciones y las extensiones.
- Obtener la publishable key por MCP o desde el Dashboard y repetir la prueba del SDK.

## Fuera de estas fases

No se diseña todavía el esquema. Estas líneas solo nombran el trabajo futuro y no lo especifican:

- Modelo de datos de objetos, lugares y reclamos.
- Autenticación y autorización.
- Publicación, búsqueda y recuperación.
- Diseño visual definitivo.

Cada una de esas etapas espera autorización explícita.
