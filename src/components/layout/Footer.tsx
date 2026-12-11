import { MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/useAuth.ts'
import { destinosVisibles, type EstadoNav } from '../../navegacion/config.ts'
import { Logo } from '../ui/Logo.tsx'
import { EnlaceNav } from './EnlaceNav.tsx'

const anio = new Date().getFullYear()

export function Footer() {
  const { initializing, session, rol } = useAuth()
  const estado: EstadoNav = initializing ? 'cargando' : session ? 'sesion' : 'visitante'
  const enlaces = destinosVisibles('footer', estado, rol)

  return (
    <footer className="bg-petroleo text-blanco">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.4fr)_minmax(12rem,0.6fr)] md:py-12">
        <div className="max-w-md">
          <Link
            to="/"
            className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-turquesa"
            aria-label="Encontraloose, inicio"
          >
            <span className="inline-flex h-9 items-center [&_img]:h-full [&_img]:w-auto">
              <Logo tema="oscuro" />
            </span>
          </Link>
          <p className="mt-4 text-base leading-relaxed text-blanco/90">
            Encuentra lo que perdiste. Devuelve lo que encontraste.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-blanco/70">
            Plataforma para encontrar y devolver objetos perdidos en universidades, centros comerciales, colonias y
            eventos.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-blanco/80">
            <MapPin className="size-4 shrink-0 text-turquesa" aria-hidden="true" />
            El Salvador
          </p>
        </div>
        <nav aria-label="Enlaces del sitio">
          <ul className="space-y-3">
            {enlaces.map((destino) => (
              <li key={destino.id}>
                <EnlaceNav destino={destino} variante="footer" />
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-blanco/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-sm text-blanco/60 sm:px-6">
          © {anio} Encontraloose
        </p>
      </div>
    </footer>
  )
}
