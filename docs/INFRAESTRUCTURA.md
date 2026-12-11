# Infraestructura

## Proyecto Supabase

| Dato | Valor |
| --- | --- |
| Project ID | `zawaucyamleskcwgwlrj` |
| URL | `https://zawaucyamleskcwgwlrj.supabase.co` |
| Dashboard | https://supabase.com/dashboard/project/zawaucyamleskcwgwlrj/settings/general |
| API Keys | https://supabase.com/dashboard/project/zawaucyamleskcwgwlrj/settings/api-keys |

No hay otro proyecto Supabase asociado a este repositorio.

La URL responde en `/auth/v1/health` con HTTP 401 cuando no se envía una API key. Eso indica que el host del proyecto está activo. No sustituye una consulta MCP ni una llamada del SDK con la publishable key.

## MCP

Archivo: `.cursor/mcp.json`.

```json
{
  "mcpServers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp?project_ref=zawaucyamleskcwgwlrj&read_only=true&features=database,docs,development"
    }
  }
}
```

El modo `read_only=true` permanece activo. No se crean, editan ni eliminan tablas, registros, funciones, políticas, buckets ni configuración remota desde este repositorio en la fase actual.

El endpoint MCP respondió HTTP 401 con `WWW-Authenticate: Bearer`. Hace falta iniciar sesión con Supabase desde Cursor:

1. Abre Cursor Settings y entra en MCP.
2. Recarga la ventana si el servidor `supabase` no aparece.
3. Pulsa Connect en ese servidor y autoriza el proyecto `zawaucyamleskcwgwlrj`.
4. Comprueba que la URL sigue incluyendo `read_only=true`.

Hasta completar ese inicio de sesión no se pueden listar tablas, migraciones ni extensiones, ni leer la publishable key por MCP.

## Cliente React

SDK: `@supabase/supabase-js` 2.120.0.

Archivo: `src/lib/supabase.ts`.

Variables, solo en entorno local:

```env
VITE_SUPABASE_URL=https://zawaucyamleskcwgwlrj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=
```

`.env.example` documenta los nombres. `.env.local` contiene la URL y deja la key vacía hasta que exista una publishable key real. `.gitignore` excluye `.env`, `.env.*` y `*.local`, y vuelve a incluir `.env.example`.

El cliente se crea una sola vez. Si falta la URL o la key, la exportación `supabase` es `null`. La interfaz no muestra datos de ejemplo para simular una conexión.

Tres estados distintos:

| Estado | Significado |
| --- | --- |
| MCP conectado | Cursor autenticado contra el servidor MCP y capaz de leer el proyecto. Ahora mismo no está conectado. |
| Cliente configurado | `src/lib/supabase.ts` y las variables existen. La URL está puesta. La publishable key todavía no. |
| SDK comunicado | `npm run check:supabase` recibió una respuesta real de PostgREST. Ahora mismo no se ejecutó esa llamada porque no hay key. |

## GitHub

Remoto oficial: https://github.com/m1s-Proyectos/Encontraloose

`origin` debe apuntar a `https://github.com/m1s-Proyectos/Encontraloose.git`. No se hace push en esta fase.

## Lecturas permitidas

Con la publishable key, la prueba del SDK hace `select` sobre la tabla inexistente `__encontraloose_connection_probe__`. Una respuesta de tabla no encontrada confirma que PostgREST aceptó la key. No crea la tabla ni escribe filas.
