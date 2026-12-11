# Encontraloose

Plataforma digital para publicar, buscar y recuperar objetos perdidos o encontrados en universidades, centros comerciales, colonias, comunidades y eventos de El Salvador.

Esta fase deja el frontend inicializado y el cliente de Supabase preparado. Todavía no hay modelo de datos ni funcionalidades de publicación, búsqueda o reclamos.

## Tecnologías

Versiones instaladas en esta fase:

| Pieza | Versión |
| --- | --- |
| Node.js | 24.14.0 |
| npm | 11.9.0 |
| Git | 2.53.0 |
| React | 19.3.1 |
| React Router | 8.5.4 |
| Vite | 8.4.2 |
| TypeScript | 7.0.2 |
| Tailwind CSS | 4.3.5 |
| Lucide React | 1.89.0 |
| @supabase/supabase-js | 2.120.0 |
| Oxlint | 1.97.0 |

## Requisitos

- Node.js 24
- npm 11
- Git

## Puesta en marcha

```bash
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

Copia `.env.example` a `.env.local` si ese archivo no existe. La URL del proyecto ya está definida. La publishable key se completa a mano:

1. Abre [API Keys del proyecto](https://supabase.com/dashboard/project/zawaucyamleskcwgwlrj/settings/api-keys).
2. Copia la **publishable key**. En proyectos antiguos puede aparecer como clave `anon` / `public` en [Settings → API](https://supabase.com/dashboard/project/zawaucyamleskcwgwlrj/settings/api).
3. Pégala en `VITE_SUPABASE_PUBLISHABLE_KEY` dentro de `.env.local`.

No uses la secret key, la clave `service_role`, la contraseña de PostgreSQL ni un token personal. Esas credenciales no van en React.

## Scripts

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprobación de TypeScript y build de producción |
| `npm run typecheck` | Solo TypeScript (`tsc -b`) |
| `npm run lint` | Oxlint |
| `npm run check:supabase` | Lectura de prueba con el SDK, sin crear tablas |
| `npm run preview` | Sirve el build local |

`npm run check:supabase` termina con código 2 si falta la publishable key. No inventa credenciales ni modifica la base de datos. Con una key válida, consulta una tabla que no existe y trata la respuesta «tabla no encontrada» de PostgREST como prueba de que el SDK se comunicó con el proyecto.

## Estructura

```text
src/
  assets/
  components/
  layouts/
  pages/
  features/
    auth/
    objects/
    claims/
  hooks/
  lib/
  services/
  types/
  routes/
  utils/
supabase/migrations/
docs/
.cursor/
```

El cliente de Supabase vive en `src/lib/supabase.ts`. Si falta la URL o la publishable key, `supabase` es `null` y la página inicial sigue renderizando.

## Recursos oficiales

- Repositorio: https://github.com/m1s-Proyectos/Encontraloose
- Proyecto Supabase: `zawaucyamleskcwgwlrj`
- URL: `https://zawaucyamleskcwgwlrj.supabase.co`
- Dashboard: https://supabase.com/dashboard/project/zawaucyamleskcwgwlrj/settings/general

El detalle de infraestructura y el plan de fases están en `docs/INFRAESTRUCTURA.md` y `docs/PLAN-DESARROLLO.md`.
