import { NavLink } from 'react-router'
import type { DestinoNav } from '../../navegacion/config.ts'
import { unirClases } from '../ui/estilos.ts'

const variantes = {
  principal:
    'group relative rounded-lg px-3 py-2 text-sm font-medium text-secundario transition hover:text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace aria-[current=page]:text-enlace',
  menu: 'group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-tinta transition hover:bg-petroleo/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace aria-[current=page]:bg-aviso-suave aria-[current=page]:text-enlace',
  cuenta:
    'group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-tinta transition hover:bg-petroleo/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace aria-[current=page]:bg-aviso-suave aria-[current=page]:text-enlace',
  footer:
    'rounded-lg text-sm text-blanco/80 underline-offset-4 transition hover:text-blanco hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquesa aria-[current=page]:text-blanco',
  barra:
    'group relative flex min-h-14 w-full flex-col items-center justify-center gap-1 px-2 text-[0.7rem] font-medium text-secundario focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-enlace aria-[current=page]:text-enlace',
  accion:
    'rounded-lg px-3 py-2 text-sm font-medium text-secundario transition hover:text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace',
} as const

export function EnlaceNav({
  destino,
  variante,
}: {
  destino: DestinoNav
  variante: keyof typeof variantes
}) {
  const Icono = destino.icono
  const conIcono = variante === 'menu' || variante === 'cuenta' || variante === 'barra'

  return (
    <NavLink to={destino.ruta} end={destino.ruta === '/'} className={unirClases(variantes[variante])}>
      {conIcono ? <Icono className="size-5 shrink-0" aria-hidden="true" /> : null}
      <span>{destino.etiqueta}</span>
      {variante === 'principal' ? (
        <span className="absolute inset-x-3 bottom-1 hidden h-0.5 rounded-full bg-turquesa group-aria-[current=page]:block" />
      ) : null}
      {variante === 'barra' ? (
        <span className="absolute inset-x-4 top-0 hidden h-0.5 rounded-full bg-turquesa group-aria-[current=page]:block" />
      ) : null}
    </NavLink>
  )
}
