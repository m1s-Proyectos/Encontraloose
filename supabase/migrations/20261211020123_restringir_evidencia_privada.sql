drop policy solicitudes_select on public.solicitudes_reclamacion;
create policy solicitudes_select
on public.solicitudes_reclamacion
for select
to authenticated
using (public.es_participante_solicitud(id));

drop policy mensajes_select on public.mensajes_solicitud;
create policy mensajes_select
on public.mensajes_solicitud
for select
to authenticated
using (public.es_participante_solicitud(solicitud_id));
