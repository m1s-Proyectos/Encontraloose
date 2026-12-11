# Modelo de datos del MVP

Diseño para PostgreSQL en Supabase. Esta fase no crea tablas ni aplica migraciones.

El correo y la contraseña permanecen en `auth.users`. `perfiles` solo guarda datos públicos complementarios. La evidencia de pertenencia y los mensajes no salen del círculo de la solicitud.

## Orden de creación

1. `perfiles`
2. `roles_usuario`
3. `categorias`
4. `ubicaciones`
5. `publicaciones`
6. `imagenes_publicacion`
7. `solicitudes_reclamacion`
8. `mensajes_solicitud`
9. `notificaciones`
10. `reportes`

Las funciones de transición de estado se crean después de las tablas que modifican.

## Cardinalidades

| Relación | Cardinalidad |
| --- | --- |
| `auth.users` — `perfiles` | 1 a 1 |
| `perfiles` — `roles_usuario` | 1 a 1 |
| `perfiles` — `publicaciones` | 1 a N |
| `categorias` — `publicaciones` | 1 a N |
| `ubicaciones` — `publicaciones` | 1 a N, opcional |
| `publicaciones` — `imagenes_publicacion` | 1 a N, máximo 5 |
| `publicaciones` — `solicitudes_reclamacion` | 1 a N |
| `perfiles` — `solicitudes_reclamacion` | 1 a N, como solicitante |
| `solicitudes_reclamacion` — `mensajes_solicitud` | 1 a N |
| `perfiles` — `notificaciones` | 1 a N |
| `publicaciones` — `reportes` | 1 a N |
| `perfiles` — `reportes` | 1 a N |

## perfiles

Datos públicos del usuario autenticado.

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK, FK a `auth.users(id)` al eliminar en cascada |
| `nombre` | `text` | obligatorio, 1 a 80 caracteres |
| `apellido` | `text` | obligatorio, 1 a 80 caracteres |
| `avatar_url` | `text` | opcional |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |
| `fecha_actualizacion` | `timestamptz` | obligatorio, default `now()` |

## roles_usuario

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `usuario_id` | `uuid` | único, FK a `perfiles(id)` al eliminar en cascada |
| `rol` | `text` | `usuario` o `administrador` |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |

Un trigger al registrar en `auth.users` crea el perfil y asigna `usuario`. No hay política que permita a un usuario autenticado insertar o cambiar su rol. La primera asignación de `administrador` queda reservada a una función ejecutable solo por el rol de base de datos, no por la API pública.

## categorias

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `nombre` | `text` | único, obligatorio, 2 a 80 caracteres |
| `descripcion` | `text` | opcional |
| `icono` | `text` | obligatorio, nombre de icono |
| `activo` | `boolean` | obligatorio, default `true` |

Catálogo inicial, en una migración posterior: Documentos, Billeteras, Llaves, Teléfonos, Electrónica, Mochilas y bolsos, Ropa y accesorios, Mascotas, Material académico, Otros.

## ubicaciones

Lugares reutilizables. El catálogo nace vacío: no se insertan instituciones ficticias.

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `nombre` | `text` | obligatorio, 2 a 160 caracteres |
| `departamento` | `text` | uno de los 14 departamentos de El Salvador |
| `municipio` | `text` | obligatorio, 2 a 120 caracteres |
| `tipo` | `text` | `universidad`, `centro_comercial`, `colonia`, `evento`, `espacio_publico`, `otro` |
| `activo` | `boolean` | obligatorio, default `true` |

Índice por `departamento` y `activo`.

## publicaciones

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `usuario_id` | `uuid` | FK a `perfiles(id)`, no nulo |
| `categoria_id` | `uuid` | FK a `categorias(id)`, no nulo |
| `ubicacion_id` | `uuid` | FK a `ubicaciones(id)`, opcional |
| `departamento` | `text` | obligatorio, uno de los 14 departamentos |
| `tipo` | `text` | `perdido` o `encontrado` |
| `titulo` | `text` | obligatorio, 8 a 120 caracteres |
| `descripcion_publica` | `text` | obligatorio, 20 a 2000 caracteres |
| `referencia_ubicacion` | `text` | opcional, hasta 200 caracteres |
| `fecha_suceso` | `date` | obligatorio, no posterior al día actual en El Salvador |
| `estado` | `text` | `activo`, `en_proceso`, `recuperado` o `cerrado`; default `activo` |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |
| `fecha_actualizacion` | `timestamptz` | obligatorio, default `now()` |

`fecha_suceso` es una fecha civil. El resto de las fechas usan `timestamptz`.

Índices: `(estado, fecha_creacion desc)`, `(tipo, estado)`, `(categoria_id)`, `(departamento)`, `(ubicacion_id)`, `(usuario_id)`.

El cliente no cambia `estado` ni `usuario_id` con un `UPDATE` directo. Un trigger lo rechaza salvo que la transacción la haya marcado una función de transición.

## imagenes_publicacion

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `publicacion_id` | `uuid` | FK a `publicaciones(id)` al eliminar en cascada |
| `storage_path` | `text` | único, obligatorio |
| `orden` | `smallint` | 1 a 5 |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |

Único `(publicacion_id, orden)`. Un trigger impide la sexta imagen de la misma publicación. Las rutas del bucket público siguen `{usuario_id}/{publicacion_id}/{archivo}`.

## solicitudes_reclamacion

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `publicacion_id` | `uuid` | FK a `publicaciones(id)` |
| `solicitante_id` | `uuid` | FK a `perfiles(id)` |
| `mensaje` | `text` | obligatorio, 20 a 2000 caracteres |
| `evidencia_privada` | `text` | obligatorio, 20 a 2000 caracteres |
| `estado` | `text` | `pendiente`, `aprobada`, `rechazada`, `cancelada` o `completada`; default `pendiente` |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |
| `fecha_actualizacion` | `timestamptz` | obligatorio, default `now()` |
| `fecha_resolucion` | `timestamptz` | opcional |

Restricciones:

- El solicitante no puede ser el autor de la publicación. Lo valida un trigger.
- Índice único parcial `(publicacion_id, solicitante_id)` donde `estado` es `pendiente` o `aprobada`.
- Índice único parcial `(publicacion_id)` donde `estado` es `aprobada`. Solo una solicitud aprobada a la vez.
- La publicación debe estar `activo` para crear una solicitud.
- Transiciones permitidas: pendiente → aprobada, rechazada o cancelada; aprobada → completada.

Funciones previstas, con `SECURITY DEFINER`, `search_path` fijo y `EXECUTE` solo para `authenticated` donde corresponda:

- `aprobar_solicitud`: solo el autor, con la solicitud pendiente y la publicación bloqueada. Pasa la solicitud a `aprobada` y la publicación a `en_proceso`.
- `rechazar_solicitud`: solo el autor, desde `pendiente`.
- `cancelar_solicitud`: solo el solicitante, desde `pendiente`.
- `confirmar_devolucion`: el autor o el solicitante de la solicitud `aprobada`. Pasa la solicitud a `completada`, la publicación a `recuperado` y rechaza las demás solicitudes `pendiente` de esa publicación.
- `cerrar_publicacion`: solo el autor, desde `activo`. Pasa la publicación a `cerrado` y rechaza las solicitudes `pendiente`.

## mensajes_solicitud

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `solicitud_id` | `uuid` | FK a `solicitudes_reclamacion(id)` al eliminar en cascada |
| `remitente_id` | `uuid` | FK a `perfiles(id)` |
| `mensaje` | `text` | obligatorio, 1 a 2000 caracteres |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |

El remitente debe ser el solicitante o el autor de la publicación. No se envían mensajes si la solicitud está `rechazada`, `cancelada` o `completada`.

## notificaciones

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `usuario_id` | `uuid` | FK a `perfiles(id)` al eliminar en cascada |
| `tipo` | `text` | `solicitud_recibida`, `solicitud_aprobada`, `solicitud_rechazada`, `mensaje_recibido`, `devolucion_confirmada` |
| `titulo` | `text` | obligatorio |
| `mensaje` | `text` | obligatorio |
| `referencia_id` | `uuid` | opcional, identificador de la solicitud o publicación |
| `leida` | `boolean` | obligatorio, default `false` |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |

Índice `(usuario_id, leida, fecha_creacion desc)`. Las inserta el servidor al recibir una solicitud, aprobarla, rechazarla, recibir un mensaje o confirmar la devolución. El usuario solo puede marcar como leídas las suyas.

## reportes

| Atributo | Tipo | Restricción |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `publicacion_id` | `uuid` | FK a `publicaciones(id)` |
| `usuario_id` | `uuid` | FK a `perfiles(id)` |
| `motivo` | `text` | `inapropiada`, `fraudulenta`, `datos_sensibles`, `spam`, `otro` |
| `descripcion` | `text` | opcional, hasta 1000 caracteres |
| `estado` | `text` | `pendiente`, `revisado` o `resuelto`; default `pendiente` |
| `fecha_creacion` | `timestamptz` | obligatorio, default `now()` |

Único `(publicacion_id, usuario_id)` para un reporte pendiente del mismo usuario. No son visibles para el público.

## Políticas RLS previstas

RLS activo en las diez tablas. Las comprobaciones de participación y de administrador viven en funciones `SECURITY DEFINER` para evitar recursión.

| Tabla | Lectura | Escritura |
| --- | --- | --- |
| `perfiles` | pública: `id`, `nombre`, `apellido`, `avatar_url` | el dueño actualiza solo su nombre, apellido y avatar |
| `roles_usuario` | cada usuario lee el suyo; un administrador lee todos | sin `INSERT`, `UPDATE` ni `DELETE` para `authenticated` |
| `categorias` | activas para todos; un administrador lee todas | solo un administrador |
| `ubicaciones` | activas para todos; un administrador lee todas | solo un administrador |
| `publicaciones` | estados públicos para todos; el autor también ve las cerradas | el autenticado inserta las suyas; el autor edita texto y clasificación, no el estado |
| `imagenes_publicacion` | si la publicación es visible para quien consulta | el autor inserta y elimina las de sus publicaciones, hasta cinco |
| `solicitudes_reclamacion` | solicitante y autor de la publicación | el autenticado inserta sobre una publicación ajena y activa; el estado cambia solo por las funciones |
| `mensajes_solicitud` | participantes de la solicitud | el participante inserta mientras la solicitud está abierta |
| `notificaciones` | solo el destinatario | el destinatario actualiza `leida`; no inserta ni borra |
| `reportes` | el autor del reporte y los administradores | el autenticado inserta un reporte; el administrador actualiza el estado |

`evidencia_privada` viaja en la misma fila que la solicitud. Como solo los participantes pueden seleccionar esa fila, no hace falta otra tabla ni un bucket público.

## Fuera de este diseño

El bucket de Storage, los triggers concretos y el SQL de las políticas se escriben en la migración de la fase siguiente. Esta fase no los aplica.
