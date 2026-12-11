import { useAuth } from '../../auth/useAuth.ts'
import { destinosVisibles, type EstadoNav } from '../../navegacion/config.ts'
import { EnlaceNav } from './EnlaceNav.tsx'

export function BarraMovil() {
  const { initializing, session, rol } = useAuth()
  const estado: EstadoNav = initializing ? 'cargando' : session ? 'sesion' : 'visitante'
  const secciones = destinosVisibles('barra', estado, rol)

  if (secciones.length === 0) return null

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-petroleo/10 bg-blanco/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul
        className={`mx-auto grid max-w-lg ${
          secciones.length >= 5
            ? 'grid-cols-5'
            : secciones.length === 4
              ? 'grid-cols-4'
              : secciones.length === 3
                ? 'grid-cols-3'
                : secciones.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
        }`}
      >
        {secciones.map((destino) => (
          <li key={destino.id}>
            <EnlaceNav destino={destino} variante="barra" />
          </li>
        ))}
      </ul>
    </nav>
  )
}
