-- Modelo relacional del MVP. Una sola migración, alineada con docs/MODELO-DATOS.md.

create or replace function public.departamento_es_valido(p_departamento text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select p_departamento in (
    'Ahuachapán',
    'Santa Ana',
    'Sonsonate',
    'Chalatenango',
    'La Libertad',
    'San Salvador',
    'Cuscatlán',
    'La Paz',
    'Cabañas',
    'San Vicente',
    'Usulután',
    'San Miguel',
    'Morazán',
    'La Unión'
  );
$$;

create or replace function public.sesion_privilegiada()
returns boolean
language sql
stable
set search_path = public
as $$
  select current_user in ('postgres', 'supabase_admin');
$$;

create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  apellido text not null check (char_length(apellido) between 1 and 80),
  avatar_url text,
  fecha_creacion timestamptz not null default now(),
  fecha_actualizacion timestamptz not null default now()
);

create table public.roles_usuario (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references public.perfiles (id) on delete cascade,
  rol text not null check (rol in ('usuario', 'administrador')),
  fecha_creacion timestamptz not null default now()
);

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique check (char_length(nombre) between 2 and 80),
  descripcion text,
  icono text not null check (char_length(icono) between 1 and 80),
  activo boolean not null default true
);

create table public.ubicaciones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 160),
  departamento text not null check (public.departamento_es_valido(departamento)),
  municipio text not null check (char_length(municipio) between 2 and 120),
  tipo text not null check (
    tipo in (
      'universidad',
      'centro_comercial',
      'colonia',
      'evento',
      'espacio_publico',
      'otro'
    )
  ),
  activo boolean not null default true
);

create index ubicaciones_departamento_activo_idx
  on public.ubicaciones (departamento, activo);

create table public.publicaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  categoria_id uuid not null references public.categorias (id) on delete restrict,
  ubicacion_id uuid references public.ubicaciones (id) on delete set null,
  departamento text not null check (public.departamento_es_valido(departamento)),
  tipo text not null check (tipo in ('perdido', 'encontrado')),
  titulo text not null check (char_length(titulo) between 8 and 120),
  descripcion_publica text not null check (char_length(descripcion_publica) between 20 and 2000),
  referencia_ubicacion text check (
    referencia_ubicacion is null
    or char_length(referencia_ubicacion) between 1 and 200
  ),
  fecha_suceso date not null,
  estado text not null default 'activo' check (
    estado in ('activo', 'en_proceso', 'recuperado', 'cerrado')
  ),
  fecha_creacion timestamptz not null default now(),
  fecha_actualizacion timestamptz not null default now()
);

create index publicaciones_estado_fecha_idx
  on public.publicaciones (estado, fecha_creacion desc);
create index publicaciones_tipo_estado_idx
  on public.publicaciones (tipo, estado);
create index publicaciones_categoria_idx
  on public.publicaciones (categoria_id);
create index publicaciones_departamento_idx
  on public.publicaciones (departamento);
create index publicaciones_ubicacion_idx
  on public.publicaciones (ubicacion_id);
create index publicaciones_usuario_idx
  on public.publicaciones (usuario_id);

create table public.imagenes_publicacion (
  id uuid primary key default gen_random_uuid(),
  publicacion_id uuid not null references public.publicaciones (id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path) between 1 and 500),
  orden smallint not null check (orden between 1 and 5),
  fecha_creacion timestamptz not null default now(),
  unique (publicacion_id, orden)
);

create table public.solicitudes_reclamacion (
  id uuid primary key default gen_random_uuid(),
  publicacion_id uuid not null references public.publicaciones (id) on delete cascade,
  solicitante_id uuid not null references public.perfiles (id) on delete cascade,
  mensaje text not null check (char_length(mensaje) between 20 and 2000),
  evidencia_privada text not null check (char_length(evidencia_privada) between 20 and 2000),
  estado text not null default 'pendiente' check (
    estado in ('pendiente', 'aprobada', 'rechazada', 'cancelada', 'completada')
  ),
  fecha_creacion timestamptz not null default now(),
  fecha_actualizacion timestamptz not null default now(),
  fecha_resolucion timestamptz
);

create unique index solicitudes_activas_unicas_idx
  on public.solicitudes_reclamacion (publicacion_id, solicitante_id)
  where estado in ('pendiente', 'aprobada');

create unique index solicitudes_una_aprobada_idx
  on public.solicitudes_reclamacion (publicacion_id)
  where estado = 'aprobada';

create index solicitudes_solicitante_idx
  on public.solicitudes_reclamacion (solicitante_id);

create table public.mensajes_solicitud (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes_reclamacion (id) on delete cascade,
  remitente_id uuid not null references public.perfiles (id) on delete cascade,
  mensaje text not null check (char_length(mensaje) between 1 and 2000),
  fecha_creacion timestamptz not null default now()
);

create index mensajes_solicitud_idx
  on public.mensajes_solicitud (solicitud_id, fecha_creacion);

create table public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  tipo text not null check (
    tipo in (
      'solicitud_recibida',
      'solicitud_aprobada',
      'solicitud_rechazada',
      'mensaje_recibido',
      'devolucion_confirmada'
    )
  ),
  titulo text not null check (char_length(titulo) between 1 and 160),
  mensaje text not null check (char_length(mensaje) between 1 and 500),
  referencia_id uuid,
  leida boolean not null default false,
  fecha_creacion timestamptz not null default now()
);

create index notificaciones_usuario_idx
  on public.notificaciones (usuario_id, leida, fecha_creacion desc);

create table public.reportes (
  id uuid primary key default gen_random_uuid(),
  publicacion_id uuid not null references public.publicaciones (id) on delete cascade,
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  motivo text not null check (
    motivo in ('inapropiada', 'fraudulenta', 'datos_sensibles', 'spam', 'otro')
  ),
  descripcion text check (
    descripcion is null or char_length(descripcion) between 1 and 1000
  ),
  estado text not null default 'pendiente' check (
    estado in ('pendiente', 'revisado', 'resuelto')
  ),
  fecha_creacion timestamptz not null default now()
);

create unique index reportes_pendientes_unicos_idx
  on public.reportes (publicacion_id, usuario_id)
  where estado = 'pendiente';

create index reportes_publicacion_idx
  on public.reportes (publicacion_id);

create or replace function public.tocar_fecha_actualizacion()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.fecha_actualizacion = now();
  return new;
end;
$$;

create trigger perfiles_fecha_actualizacion
before update on public.perfiles
for each row
execute function public.tocar_fecha_actualizacion();

create trigger publicaciones_fecha_actualizacion
before update on public.publicaciones
for each row
execute function public.tocar_fecha_actualizacion();

create trigger solicitudes_fecha_actualizacion
before update on public.solicitudes_reclamacion
for each row
execute function public.tocar_fecha_actualizacion();

create or replace function public.validar_fecha_suceso()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.fecha_suceso > (timezone('America/El_Salvador', now()))::date then
    raise exception 'La fecha del suceso no puede ser futura';
  end if;
  return new;
end;
$$;

create trigger publicaciones_fecha_suceso
before insert or update of fecha_suceso on public.publicaciones
for each row
execute function public.validar_fecha_suceso();

create or replace function public.proteger_publicacion()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.estado is distinct from 'activo' and not public.sesion_privilegiada() then
    raise exception 'La publicacion debe crearse activa';
  end if;

  if tg_op = 'UPDATE'
    and (
      new.estado is distinct from old.estado
      or new.usuario_id is distinct from old.usuario_id
    )
    and not public.sesion_privilegiada() then
    raise exception 'El estado de la publicacion no puede modificarse directamente';
  end if;

  return new;
end;
$$;

create trigger publicaciones_proteger
before insert or update on public.publicaciones
for each row
execute function public.proteger_publicacion();

create or replace function public.limitar_imagenes_publicacion()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_total integer;
begin
  perform 1
  from public.publicaciones
  where id = new.publicacion_id
  for update;

  select count(*)
  into v_total
  from public.imagenes_publicacion
  where publicacion_id = new.publicacion_id;

  if v_total >= 5 then
    raise exception 'Una publicacion admite como maximo cinco imagenes';
  end if;

  return new;
end;
$$;

create trigger imagenes_limite
before insert on public.imagenes_publicacion
for each row
execute function public.limitar_imagenes_publicacion();

create or replace function public.validar_solicitud_nueva()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_autor uuid;
  v_estado text;
begin
  if auth.uid() is null or new.solicitante_id is distinct from auth.uid() then
    if not public.sesion_privilegiada() then
      raise exception 'La solicitud debe pertenecer al usuario autenticado';
    end if;
  end if;

  select usuario_id, estado
  into v_autor, v_estado
  from public.publicaciones
  where id = new.publicacion_id
  for share;

  if not found then
    raise exception 'La publicacion no existe';
  end if;

  if v_autor = new.solicitante_id then
    raise exception 'No puedes reclamar tu propia publicacion';
  end if;

  if v_estado is distinct from 'activo' then
    raise exception 'La publicacion no admite solicitudes';
  end if;

  if new.estado is distinct from 'pendiente' and not public.sesion_privilegiada() then
    raise exception 'La solicitud debe crearse pendiente';
  end if;

  return new;
end;
$$;

create trigger solicitudes_validar_nueva
before insert on public.solicitudes_reclamacion
for each row
execute function public.validar_solicitud_nueva();

create or replace function public.proteger_solicitud()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if public.sesion_privilegiada() then
    return new;
  end if;

  if new.estado is distinct from old.estado
    or new.publicacion_id is distinct from old.publicacion_id
    or new.solicitante_id is distinct from old.solicitante_id
    or new.evidencia_privada is distinct from old.evidencia_privada
    or new.mensaje is distinct from old.mensaje then
    raise exception 'La solicitud no puede modificarse directamente';
  end if;

  return new;
end;
$$;

create trigger solicitudes_proteger
before update on public.solicitudes_reclamacion
for each row
execute function public.proteger_solicitud();

create or replace function public.validar_mensaje_solicitud()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_estado text;
  v_solicitante uuid;
  v_autor uuid;
begin
  if auth.uid() is null or new.remitente_id is distinct from auth.uid() then
    if not public.sesion_privilegiada() then
      raise exception 'El mensaje debe pertenecer al usuario autenticado';
    end if;
  end if;

  select s.estado, s.solicitante_id, p.usuario_id
  into v_estado, v_solicitante, v_autor
  from public.solicitudes_reclamacion s
  join public.publicaciones p on p.id = s.publicacion_id
  where s.id = new.solicitud_id;

  if not found then
    raise exception 'La solicitud no existe';
  end if;

  if new.remitente_id not in (v_solicitante, v_autor) then
    raise exception 'El remitente no participa en la solicitud';
  end if;

  if v_estado not in ('pendiente', 'aprobada') then
    raise exception 'La solicitud no admite mensajes';
  end if;

  return new;
end;
$$;

create trigger mensajes_validar
before insert on public.mensajes_solicitud
for each row
execute function public.validar_mensaje_solicitud();

create or replace function public.proteger_rol()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not public.sesion_privilegiada() then
    raise exception 'El rol no puede modificarse directamente';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger roles_proteger
before insert or update or delete on public.roles_usuario
for each row
execute function public.proteger_rol();
