
create or replace function public.proteger_reporte()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.estado is distinct from 'pendiente' then
      raise exception 'El reporte debe crearse pendiente';
    end if;
    if auth.uid() is null or new.usuario_id is distinct from auth.uid() then
      if not public.sesion_privilegiada() then
        raise exception 'El reporte debe pertenecer al usuario autenticado';
      end if;
    end if;
    return new;
  end if;

  if new.publicacion_id is distinct from old.publicacion_id
    or new.usuario_id is distinct from old.usuario_id
    or new.motivo is distinct from old.motivo
    or new.descripcion is distinct from old.descripcion then
    raise exception 'Solo puede cambiar el estado del reporte';
  end if;

  if new.estado is distinct from old.estado and not public.es_administrador() then
    raise exception 'Solo un administrador puede cambiar el estado del reporte';
  end if;

  return new;
end;
$$;

create or replace function public.es_administrador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.roles_usuario
    where usuario_id = auth.uid()
      and rol = 'administrador'
  );
$$;

create trigger reportes_proteger
before insert or update on public.reportes
for each row
execute function public.proteger_reporte();

create or replace function public.es_participante_solicitud(p_solicitud_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.solicitudes_reclamacion s
    join public.publicaciones p on p.id = s.publicacion_id
    where s.id = p_solicitud_id
      and auth.uid() in (s.solicitante_id, p.usuario_id)
  );
$$;

create or replace function public.crear_perfil_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nombre text;
  v_apellido text;
begin
  v_nombre := left(btrim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), 80);
  v_apellido := left(btrim(coalesce(new.raw_user_meta_data ->> 'apellido', '')), 80);

  if char_length(v_nombre) < 1 or char_length(v_apellido) < 1 then
    raise exception 'El registro requiere nombre y apellido';
  end if;

  insert into public.perfiles (id, nombre, apellido)
  values (new.id, v_nombre, v_apellido);

  insert into public.roles_usuario (usuario_id, rol)
  values (new.id, 'usuario');

  return new;
end;
$$;

create trigger crear_perfil_al_registrar
after insert on auth.users
for each row
execute function public.crear_perfil_nuevo_usuario();

create or replace function public.notificar_solicitud_recibida()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_autor uuid;
  v_titulo text;
begin
  select usuario_id, titulo
  into v_autor, v_titulo
  from public.publicaciones
  where id = new.publicacion_id;

  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  values (
    v_autor,
    'solicitud_recibida',
    'Nueva solicitud',
    left('Recibiste una solicitud sobre "' || v_titulo || '".', 500),
    new.id
  );

  return new;
end;
$$;

create trigger solicitudes_notificar
after insert on public.solicitudes_reclamacion
for each row
execute function public.notificar_solicitud_recibida();

create or replace function public.notificar_mensaje_recibido()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_solicitante uuid;
  v_autor uuid;
  v_destino uuid;
begin
  select s.solicitante_id, p.usuario_id
  into v_solicitante, v_autor
  from public.solicitudes_reclamacion s
  join public.publicaciones p on p.id = s.publicacion_id
  where s.id = new.solicitud_id;

  v_destino := case
    when new.remitente_id = v_solicitante then v_autor
    else v_solicitante
  end;

  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  values (
    v_destino,
    'mensaje_recibido',
    'Nuevo mensaje',
    'Recibiste un mensaje en una solicitud.',
    new.solicitud_id
  );

  return new;
end;
$$;

create trigger mensajes_notificar
after insert on public.mensajes_solicitud
for each row
execute function public.notificar_mensaje_recibido();

create or replace function public.aprobar_solicitud(p_solicitud_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_publicacion uuid;
  v_estado text;
  v_solicitante uuid;
  v_autor uuid;
  v_pub_estado text;
  v_titulo text;
begin
  if v_uid is null then
    raise exception 'Se requiere autenticacion';
  end if;

  select publicacion_id, estado, solicitante_id
  into v_publicacion, v_estado, v_solicitante
  from public.solicitudes_reclamacion
  where id = p_solicitud_id
  for update;

  if not found then
    raise exception 'Solicitud no encontrada';
  end if;

  select usuario_id, estado, titulo
  into v_autor, v_pub_estado, v_titulo
  from public.publicaciones
  where id = v_publicacion
  for update;

  if v_autor is distinct from v_uid then
    raise exception 'Solo el autor puede aprobar la solicitud';
  end if;
  if v_estado is distinct from 'pendiente' then
    raise exception 'La solicitud no esta pendiente';
  end if;
  if v_pub_estado is distinct from 'activo' then
    raise exception 'La publicacion no admite una aprobacion';
  end if;

  update public.solicitudes_reclamacion
  set estado = 'aprobada',
      fecha_resolucion = now()
  where id = p_solicitud_id;

  update public.publicaciones
  set estado = 'en_proceso'
  where id = v_publicacion;

  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  values (
    v_solicitante,
    'solicitud_aprobada',
    'Solicitud aprobada',
    left('Aprobaron tu solicitud sobre "' || v_titulo || '".', 500),
    p_solicitud_id
  );
end;
$$;

create or replace function public.rechazar_solicitud(p_solicitud_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_publicacion uuid;
  v_estado text;
  v_solicitante uuid;
  v_autor uuid;
  v_titulo text;
begin
  if v_uid is null then
    raise exception 'Se requiere autenticacion';
  end if;

  select publicacion_id, estado, solicitante_id
  into v_publicacion, v_estado, v_solicitante
  from public.solicitudes_reclamacion
  where id = p_solicitud_id
  for update;

  if not found then
    raise exception 'Solicitud no encontrada';
  end if;

  select usuario_id, titulo
  into v_autor, v_titulo
  from public.publicaciones
  where id = v_publicacion
  for update;

  if v_autor is distinct from v_uid then
    raise exception 'Solo el autor puede rechazar la solicitud';
  end if;
  if v_estado is distinct from 'pendiente' then
    raise exception 'La solicitud no esta pendiente';
  end if;

  update public.solicitudes_reclamacion
  set estado = 'rechazada',
      fecha_resolucion = now()
  where id = p_solicitud_id;

  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  values (
    v_solicitante,
    'solicitud_rechazada',
    'Solicitud rechazada',
    left('Rechazaron tu solicitud sobre "' || v_titulo || '".', 500),
    p_solicitud_id
  );
end;
$$;

create or replace function public.cancelar_solicitud(p_solicitud_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_estado text;
  v_solicitante uuid;
begin
  if v_uid is null then
    raise exception 'Se requiere autenticacion';
  end if;

  select estado, solicitante_id
  into v_estado, v_solicitante
  from public.solicitudes_reclamacion
  where id = p_solicitud_id
  for update;

  if not found then
    raise exception 'Solicitud no encontrada';
  end if;
  if v_solicitante is distinct from v_uid then
    raise exception 'Solo el solicitante puede cancelar la solicitud';
  end if;
  if v_estado is distinct from 'pendiente' then
    raise exception 'La solicitud no esta pendiente';
  end if;

  update public.solicitudes_reclamacion
  set estado = 'cancelada',
      fecha_resolucion = now()
  where id = p_solicitud_id;
end;
$$;

create or replace function public.confirmar_devolucion(p_solicitud_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_publicacion uuid;
  v_estado text;
  v_solicitante uuid;
  v_autor uuid;
  v_titulo text;
begin
  if v_uid is null then
    raise exception 'Se requiere autenticacion';
  end if;

  select publicacion_id, estado, solicitante_id
  into v_publicacion, v_estado, v_solicitante
  from public.solicitudes_reclamacion
  where id = p_solicitud_id
  for update;

  if not found then
    raise exception 'Solicitud no encontrada';
  end if;

  select usuario_id, titulo
  into v_autor, v_titulo
  from public.publicaciones
  where id = v_publicacion
  for update;

  if v_uid is distinct from v_autor and v_uid is distinct from v_solicitante then
    raise exception 'Solo los participantes pueden confirmar la devolucion';
  end if;
  if v_estado is distinct from 'aprobada' then
    raise exception 'La solicitud no esta aprobada';
  end if;

  update public.solicitudes_reclamacion
  set estado = 'completada',
      fecha_resolucion = now()
  where id = p_solicitud_id;

  update public.publicaciones
  set estado = 'recuperado'
  where id = v_publicacion;

  with rechazadas as (
    update public.solicitudes_reclamacion
    set estado = 'rechazada',
        fecha_resolucion = now()
    where publicacion_id = v_publicacion
      and estado = 'pendiente'
    returning id, solicitante_id
  )
  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  select
    solicitante_id,
    'solicitud_rechazada',
    'Solicitud cerrada',
    left('La publicacion "' || v_titulo || '" ya fue recuperada.', 500),
    id
  from rechazadas;

  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  values
    (
      v_autor,
      'devolucion_confirmada',
      'Devolucion confirmada',
      left('Se confirmo la devolucion de "' || v_titulo || '".', 500),
      p_solicitud_id
    ),
    (
      v_solicitante,
      'devolucion_confirmada',
      'Devolucion confirmada',
      left('Se confirmo la devolucion de "' || v_titulo || '".', 500),
      p_solicitud_id
    );
end;
$$;

create or replace function public.cerrar_publicacion(p_publicacion_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_autor uuid;
  v_estado text;
  v_titulo text;
begin
  if v_uid is null then
    raise exception 'Se requiere autenticacion';
  end if;

  select usuario_id, estado, titulo
  into v_autor, v_estado, v_titulo
  from public.publicaciones
  where id = p_publicacion_id
  for update;

  if not found then
    raise exception 'Publicacion no encontrada';
  end if;
  if v_autor is distinct from v_uid then
    raise exception 'Solo el autor puede cerrar la publicacion';
  end if;
  if v_estado is distinct from 'activo' then
    raise exception 'Solo se puede cerrar una publicacion activa';
  end if;

  update public.publicaciones
  set estado = 'cerrado'
  where id = p_publicacion_id;

  with rechazadas as (
    update public.solicitudes_reclamacion
    set estado = 'rechazada',
        fecha_resolucion = now()
    where publicacion_id = p_publicacion_id
      and estado = 'pendiente'
    returning id, solicitante_id
  )
  insert into public.notificaciones (usuario_id, tipo, titulo, mensaje, referencia_id)
  select
    solicitante_id,
    'solicitud_rechazada',
    'Solicitud cerrada',
    left('La publicacion "' || v_titulo || '" fue cerrada.', 500),
    id
  from rechazadas;
end;
$$;

create or replace function public.asignar_administrador(p_correo text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_id uuid;
begin
  select id
  into v_id
  from auth.users
  where lower(email) = lower(btrim(p_correo));

  if v_id is null then
    raise exception 'No existe una cuenta con ese correo';
  end if;

  update public.roles_usuario
  set rol = 'administrador'
  where usuario_id = v_id;

  if not found then
    raise exception 'La cuenta no tiene un rol asignado';
  end if;
end;
$$;

revoke all on function public.departamento_es_valido(text) from public, anon, authenticated;
revoke all on function public.sesion_privilegiada() from public, anon, authenticated;
revoke all on function public.tocar_fecha_actualizacion() from public, anon, authenticated;
revoke all on function public.validar_fecha_suceso() from public, anon, authenticated;
revoke all on function public.proteger_publicacion() from public, anon, authenticated;
revoke all on function public.limitar_imagenes_publicacion() from public, anon, authenticated;
revoke all on function public.validar_solicitud_nueva() from public, anon, authenticated;
revoke all on function public.proteger_solicitud() from public, anon, authenticated;
revoke all on function public.validar_mensaje_solicitud() from public, anon, authenticated;
revoke all on function public.proteger_rol() from public, anon, authenticated;
revoke all on function public.proteger_reporte() from public, anon, authenticated;
revoke all on function public.es_administrador() from public, anon, authenticated;
revoke all on function public.es_participante_solicitud(uuid) from public, anon, authenticated;
revoke all on function public.crear_perfil_nuevo_usuario() from public, anon, authenticated;
revoke all on function public.notificar_solicitud_recibida() from public, anon, authenticated;
revoke all on function public.notificar_mensaje_recibido() from public, anon, authenticated;
revoke all on function public.aprobar_solicitud(uuid) from public, anon, authenticated;
revoke all on function public.rechazar_solicitud(uuid) from public, anon, authenticated;
revoke all on function public.cancelar_solicitud(uuid) from public, anon, authenticated;
revoke all on function public.confirmar_devolucion(uuid) from public, anon, authenticated;
revoke all on function public.cerrar_publicacion(uuid) from public, anon, authenticated;
revoke all on function public.asignar_administrador(text) from public, anon, authenticated;

grant execute on function public.sesion_privilegiada() to anon, authenticated;
grant execute on function public.departamento_es_valido(text) to anon, authenticated;
grant execute on function public.es_administrador() to anon, authenticated;
grant execute on function public.es_participante_solicitud(uuid) to authenticated;
grant execute on function public.tocar_fecha_actualizacion() to authenticated;
grant execute on function public.validar_fecha_suceso() to authenticated;
grant execute on function public.proteger_publicacion() to authenticated;
grant execute on function public.limitar_imagenes_publicacion() to authenticated;
grant execute on function public.validar_solicitud_nueva() to authenticated;
grant execute on function public.proteger_solicitud() to authenticated;
grant execute on function public.validar_mensaje_solicitud() to authenticated;
grant execute on function public.proteger_rol() to postgres;
grant execute on function public.proteger_reporte() to authenticated;
grant execute on function public.notificar_solicitud_recibida() to authenticated;
grant execute on function public.notificar_mensaje_recibido() to authenticated;
grant execute on function public.aprobar_solicitud(uuid) to authenticated;
grant execute on function public.rechazar_solicitud(uuid) to authenticated;
grant execute on function public.cancelar_solicitud(uuid) to authenticated;
grant execute on function public.confirmar_devolucion(uuid) to authenticated;
grant execute on function public.cerrar_publicacion(uuid) to authenticated;
grant execute on function public.crear_perfil_nuevo_usuario() to supabase_auth_admin;

alter table public.perfiles enable row level security;
alter table public.roles_usuario enable row level security;
alter table public.categorias enable row level security;
alter table public.ubicaciones enable row level security;
alter table public.publicaciones enable row level security;
alter table public.imagenes_publicacion enable row level security;
alter table public.solicitudes_reclamacion enable row level security;
alter table public.mensajes_solicitud enable row level security;
alter table public.notificaciones enable row level security;
alter table public.reportes enable row level security;

revoke all on table public.perfiles from public, anon, authenticated;
revoke all on table public.roles_usuario from public, anon, authenticated;
revoke all on table public.categorias from public, anon, authenticated;
revoke all on table public.ubicaciones from public, anon, authenticated;
revoke all on table public.publicaciones from public, anon, authenticated;
revoke all on table public.imagenes_publicacion from public, anon, authenticated;
revoke all on table public.solicitudes_reclamacion from public, anon, authenticated;
revoke all on table public.mensajes_solicitud from public, anon, authenticated;
revoke all on table public.notificaciones from public, anon, authenticated;
revoke all on table public.reportes from public, anon, authenticated;

grant select on public.perfiles to anon, authenticated;
grant update (nombre, apellido, avatar_url) on public.perfiles to authenticated;

grant select on public.roles_usuario to authenticated;

grant select on public.categorias to anon, authenticated;
grant insert, update, delete on public.categorias to authenticated;

grant select on public.ubicaciones to anon, authenticated;
grant insert, update, delete on public.ubicaciones to authenticated;

grant select on public.publicaciones to anon, authenticated;
grant insert on public.publicaciones to authenticated;
grant update (
  categoria_id,
  ubicacion_id,
  departamento,
  tipo,
  titulo,
  descripcion_publica,
  referencia_ubicacion,
  fecha_suceso
) on public.publicaciones to authenticated;

grant select on public.imagenes_publicacion to anon, authenticated;
grant insert, delete on public.imagenes_publicacion to authenticated;

grant select, insert on public.solicitudes_reclamacion to authenticated;

grant select, insert on public.mensajes_solicitud to authenticated;

grant select on public.notificaciones to authenticated;
grant update (leida) on public.notificaciones to authenticated;

grant select, insert on public.reportes to authenticated;
grant update (estado) on public.reportes to authenticated;

create policy perfiles_select
on public.perfiles
for select
to anon, authenticated
using (true);

create policy perfiles_update
on public.perfiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy roles_select
on public.roles_usuario
for select
to authenticated
using (usuario_id = auth.uid() or public.es_administrador());

create policy categorias_select
on public.categorias
for select
to anon, authenticated
using (activo or public.es_administrador());

create policy categorias_insert
on public.categorias
for insert
to authenticated
with check (public.es_administrador());

create policy categorias_update
on public.categorias
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

create policy categorias_delete
on public.categorias
for delete
to authenticated
using (public.es_administrador());

create policy ubicaciones_select
on public.ubicaciones
for select
to anon, authenticated
using (activo or public.es_administrador());

create policy ubicaciones_insert
on public.ubicaciones
for insert
to authenticated
with check (public.es_administrador());

create policy ubicaciones_update
on public.ubicaciones
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

create policy ubicaciones_delete
on public.ubicaciones
for delete
to authenticated
using (public.es_administrador());

create policy publicaciones_select
on public.publicaciones
for select
to anon, authenticated
using (
  estado in ('activo', 'en_proceso', 'recuperado')
  or usuario_id = auth.uid()
  or public.es_administrador()
);

create policy publicaciones_insert
on public.publicaciones
for insert
to authenticated
with check (usuario_id = auth.uid() and estado = 'activo');

create policy publicaciones_update
on public.publicaciones
for update
to authenticated
using (usuario_id = auth.uid())
with check (usuario_id = auth.uid());

create policy imagenes_select
on public.imagenes_publicacion
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.publicaciones p
    where p.id = publicacion_id
      and (
        p.estado in ('activo', 'en_proceso', 'recuperado')
        or p.usuario_id = auth.uid()
        or public.es_administrador()
      )
  )
);

create policy imagenes_insert
on public.imagenes_publicacion
for insert
to authenticated
with check (
  exists (
    select 1
    from public.publicaciones p
    where p.id = publicacion_id
      and p.usuario_id = auth.uid()
      and p.estado in ('activo', 'en_proceso')
  )
);

create policy imagenes_delete
on public.imagenes_publicacion
for delete
to authenticated
using (
  exists (
    select 1
    from public.publicaciones p
    where p.id = publicacion_id
      and p.usuario_id = auth.uid()
  )
);

create policy solicitudes_select
on public.solicitudes_reclamacion
for select
to authenticated
using (public.es_participante_solicitud(id) or public.es_administrador());

create policy solicitudes_insert
on public.solicitudes_reclamacion
for insert
to authenticated
with check (
  solicitante_id = auth.uid()
  and estado = 'pendiente'
  and exists (
    select 1
    from public.publicaciones p
    where p.id = publicacion_id
      and p.usuario_id <> auth.uid()
      and p.estado = 'activo'
  )
);

create policy mensajes_select
on public.mensajes_solicitud
for select
to authenticated
using (
  public.es_participante_solicitud(solicitud_id)
  or public.es_administrador()
);

create policy mensajes_insert
on public.mensajes_solicitud
for insert
to authenticated
with check (
  remitente_id = auth.uid()
  and public.es_participante_solicitud(solicitud_id)
  and exists (
    select 1
    from public.solicitudes_reclamacion s
    where s.id = solicitud_id
      and s.estado in ('pendiente', 'aprobada')
  )
);

create policy notificaciones_select
on public.notificaciones
for select
to authenticated
using (usuario_id = auth.uid());

create policy notificaciones_update
on public.notificaciones
for update
to authenticated
using (usuario_id = auth.uid())
with check (usuario_id = auth.uid());

create policy reportes_select
on public.reportes
for select
to authenticated
using (usuario_id = auth.uid() or public.es_administrador());

create policy reportes_insert
on public.reportes
for insert
to authenticated
with check (usuario_id = auth.uid() and estado = 'pendiente');

create policy reportes_update
on public.reportes
for update
to authenticated
using (public.es_administrador())
with check (public.es_administrador());

insert into public.categorias (nombre, descripcion, icono)
values
  ('Documentos', 'Identificaciones, tarjetas y papeles personales.', 'file-text'),
  ('Billeteras', 'Billeteras y monederos.', 'wallet'),
  ('Llaves', 'Llaves y llaveros.', 'key-round'),
  ('Teléfonos', 'Teléfonos móviles y accesorios.', 'smartphone'),
  ('Electrónica', 'Auriculares, cargadores y otros aparatos.', 'cpu'),
  ('Mochilas y bolsos', 'Mochilas, bolsos y maletines.', 'backpack'),
  ('Ropa y accesorios', 'Prendas, gorras, lentes y joyería.', 'shirt'),
  ('Mascotas', 'Animales perdidos o encontrados.', 'paw-print'),
  ('Material académico', 'Libros, cuadernos y útiles de estudio.', 'graduation-cap'),
  ('Otros', 'Objetos que no encajan en las categorías anteriores.', 'ellipsis');
