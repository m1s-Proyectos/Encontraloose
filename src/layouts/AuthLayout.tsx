import { MapPin, ShieldCheck, Users } from 'lucide-react'
import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import { IlustracionRecuperacion } from '../components/auth/IlustracionRecuperacion.tsx'
import { Logo } from '../components/ui/Logo.tsx'
import { enlaceClase } from '../components/AuthScreen.tsx'

const notas = [
  { icono: ShieldCheck, texto: 'Avisar, buscar y devolver en un mismo lugar.' },
  { icono: Users, texto: 'Cada cuenta es una persona, con nombre y apellido.' },
  { icono: MapPin, texto: 'Para campus, centros comerciales, colonias y eventos.' },
] as const

export function AuthLayout() {
  const { initializing, session } = useAuth()

  return (
    <div className="min-h-svh overflow-x-clip bg-fondo font-ui text-tinta md:grid md:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[minmax(18rem,0.86fr)_minmax(0,1.14fr)]">
      <aside className="sticky top-0 hidden h-svh flex-col overflow-hidden bg-petroleo px-8 py-10 text-blanco md:flex xl:px-12">
        <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-principal/25" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 size-56 rounded-full bg-turquesa/10" />
        <Link
          to="/"
          className="relative inline-flex h-9 w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-turquesa [&_img]:h-full [&_img]:w-auto"
          aria-label="Encontraloose, inicio"
        >
          <Logo tema="oscuro" />
        </Link>
        <IlustracionRecuperacion className="relative mx-auto mt-8 w-full max-w-xs xl:mt-12" />
        <div className="relative mt-auto pt-8">
          <p className="text-lg leading-snug font-medium text-blanco">
            Encuentra lo que perdiste. Devuelve lo que encontraste.
          </p>
          <ul className="mt-6 space-y-3">
            {notas.map((nota) => (
              <li key={nota.texto} className="flex gap-3 text-sm leading-relaxed text-blanco/75">
                <nota.icono className="mt-0.5 size-4 shrink-0 text-turquesa" aria-hidden="true" />
                {nota.texto}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="flex min-h-svh min-w-0 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] md:px-10 md:pt-8">
          <Link
            to="/"
            className="inline-flex h-8 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace md:hidden [&_img]:h-full [&_img]:w-auto"
            aria-label="Encontraloose, inicio"
          >
            <Logo />
          </Link>
          <nav aria-label="Cuenta" className="ml-auto flex items-center gap-4">
            <Link to="/" className={enlaceClase}>
              Inicio
            </Link>
            {!initializing && session ? (
              <Link to="/panel" className={enlaceClase}>
                Panel
              </Link>
            ) : null}
          </nav>
        </header>
        <p className="px-4 pt-4 text-sm leading-relaxed text-secundario md:hidden">
          Encuentra lo que perdiste. Devuelve lo que encontraste.
        </p>
        <main className="flex flex-1 flex-col px-4 py-8 md:px-10 md:py-12">
          <div className="mx-auto my-auto w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
