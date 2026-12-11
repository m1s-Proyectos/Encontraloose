import { ChevronDown, Menu, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../auth/useAuth.ts'
import { destinosVisibles, iniciales, type EstadoNav } from '../../navegacion/config.ts'
import { Button } from '../ui/Button.tsx'
import { Logo } from '../ui/Logo.tsx'
import { Spinner } from '../ui/Spinner.tsx'
import { EnlaceNav } from './EnlaceNav.tsx'

function useEstadoNav(): EstadoNav {
  const { initializing, session } = useAuth()
  if (initializing) return 'cargando'
  return session ? 'sesion' : 'visitante'
}

export function Header() {
  const { perfil, rol, signOut } = useAuth()
  const estado = useEstadoNav()
  const navigate = useNavigate()
  const cabecera = useRef<HTMLElement>(null)
  const botonMenu = useRef<HTMLButtonElement>(null)
  const botonCuenta = useRef<HTMLButtonElement>(null)
  const panelMovil = useRef<HTMLDivElement>(null)
  const [menuMovil, setMenuMovil] = useState(false)
  const [menuCuenta, setMenuCuenta] = useState(false)
  const [saliendo, setSaliendo] = useState(false)
  const [errorSalida, setErrorSalida] = useState<string | null>(null)

  const nombre = [perfil?.nombre, perfil?.apellido].filter(Boolean).join(' ')
  const letras = iniciales(perfil?.nombre, perfil?.apellido)
  const principales = destinosVisibles('principal', estado, rol)
  const acciones = destinosVisibles('accion', estado, rol)
  const menu = destinosVisibles('menu', estado, rol)
  const cuenta = destinosVisibles('cuenta', estado, rol)
  const registro = acciones.find((destino) => destino.id === 'registro')
  const ingresar = acciones.find((destino) => destino.id === 'ingresar')

  useEffect(() => {
    if (!menuMovil && !menuCuenta) return

    function cerrarSiSale(evento: PointerEvent) {
      const nodo = evento.target
      if (!(nodo instanceof Node) || cabecera.current?.contains(nodo)) return
      setMenuMovil(false)
      setMenuCuenta(false)
    }

    function alTeclado(evento: KeyboardEvent) {
      if (evento.key !== 'Escape') return
      if (menuCuenta) {
        setMenuCuenta(false)
        botonCuenta.current?.focus()
        return
      }
      if (menuMovil) {
        setMenuMovil(false)
        botonMenu.current?.focus()
      }
    }

    document.addEventListener('pointerdown', cerrarSiSale)
    document.addEventListener('keydown', alTeclado)
    return () => {
      document.removeEventListener('pointerdown', cerrarSiSale)
      document.removeEventListener('keydown', alTeclado)
    }
  }, [menuCuenta, menuMovil])

  useEffect(() => {
    if (!menuMovil) return
    panelMovil.current?.focus()
  }, [menuMovil])

  async function salir() {
    setSaliendo(true)
    setErrorSalida(null)
    const mensaje = await signOut()
    setSaliendo(false)
    if (mensaje) {
      setErrorSalida(mensaje)
      return
    }
    setMenuCuenta(false)
    setMenuMovil(false)
    navigate('/', { replace: true })
  }

  return (
    <header
      ref={cabecera}
      className="sticky top-0 z-40 border-b border-petroleo/10 bg-blanco/95 pt-[env(safe-area-inset-top)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          to="/"
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace"
          aria-label="Encontraloose, inicio"
        >
          <span className="inline-flex h-8 items-center sm:h-9 [&_img]:h-full [&_img]:w-auto">
            <Logo />
          </span>
        </Link>

        <nav aria-label="Principal" className="ml-4 hidden md:block">
          <ul className="flex items-center gap-1">
            {principales.map((destino) => (
              <li key={destino.id}>
                <EnlaceNav destino={destino} variante="principal" />
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {estado === 'cargando' ? <Spinner size="sm" label="Comprobando la sesión" /> : null}

          {estado === 'visitante' && ingresar && registro ? (
            <div className="hidden items-center gap-2 md:flex">
              <EnlaceNav destino={ingresar} variante="accion" />
              <Link
                to={registro.ruta}
                className="inline-flex min-h-10 items-center rounded-xl bg-petroleo px-3.5 text-sm font-semibold text-blanco transition hover:bg-enlace focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace"
              >
                {registro.etiqueta}
              </Link>
            </div>
          ) : null}

          {estado === 'sesion' ? (
            <div className="relative">
              <button
                ref={botonCuenta}
                type="button"
                className="inline-flex max-w-52 items-center gap-2 rounded-full py-1 pr-2 pl-1 transition hover:bg-petroleo/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace"
                aria-expanded={menuCuenta}
                aria-controls="menu-cuenta"
                aria-haspopup="true"
                onClick={() => {
                  setMenuMovil(false)
                  setMenuCuenta((abierto) => !abierto)
                }}
              >
                <span
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-petroleo text-xs font-semibold tracking-wide text-blanco"
                  aria-hidden="true"
                >
                  {letras ?? <UserRound className="size-4" />}
                </span>
                <span className="hidden truncate text-sm font-medium text-tinta sm:block">{nombre || 'Cuenta'}</span>
                <ChevronDown
                  className={`hidden size-4 text-secundario transition sm:block ${menuCuenta ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {menuCuenta ? (
                <div
                  id="menu-cuenta"
                  className="absolute right-0 z-50 mt-2 w-60 rounded-2xl bg-blanco p-2 shadow-suave ring-1 ring-petroleo/10"
                >
                  <p className="truncate px-3 py-2 text-sm font-semibold text-tinta">{nombre || 'Cuenta'}</p>
                  <ul>
                    {cuenta.map((destino) => (
                      <li key={destino.id}>
                        <EnlaceNav destino={destino} variante="cuenta" />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-1 border-t border-petroleo/10 pt-1">
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      loading={saliendo}
                      onClick={() => void salir()}
                    >
                      Cerrar sesión
                    </Button>
                    {errorSalida ? (
                      <p className="px-3 py-2 text-sm text-peligro" role="alert">
                        {errorSalida}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <button
            ref={botonMenu}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl text-tinta hover:bg-petroleo/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace md:hidden"
            aria-expanded={menuMovil}
            aria-controls="menu-movil"
            onClick={() => {
              setMenuCuenta(false)
              setMenuMovil((abierto) => !abierto)
            }}
          >
            {menuMovil ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            <span className="sr-only">{menuMovil ? 'Cerrar menú' : 'Abrir menú'}</span>
          </button>
        </div>
      </div>

      {menuMovil ? (
        <div
          ref={panelMovil}
          id="menu-movil"
          tabIndex={-1}
          className="border-t border-petroleo/10 bg-blanco px-4 py-3 outline-none md:hidden"
        >
          <nav aria-label="Menú móvil">
            <ul className="space-y-1">
              {menu.map((destino) => (
                <li key={destino.id}>
                  <EnlaceNav destino={destino} variante="menu" />
                </li>
              ))}
            </ul>
            {estado === 'visitante' && registro ? (
              <Link
                to={registro.ruta}
                className="mt-3 flex min-h-11 items-center justify-center rounded-xl bg-petroleo px-4 text-sm font-semibold text-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace"
              >
                {registro.etiqueta}
              </Link>
            ) : null}
            {estado === 'sesion' ? (
              <div className="mt-3 border-t border-petroleo/10 pt-3">
                <Button variant="ghost" className="w-full justify-start" loading={saliendo} onClick={() => void salir()}>
                  Cerrar sesión
                </Button>
                {errorSalida ? (
                  <p className="px-3 py-2 text-sm text-peligro" role="alert">
                    {errorSalida}
                  </p>
                ) : null}
              </div>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
