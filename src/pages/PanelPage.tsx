import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import { botonClase } from '../components/AuthScreen.tsx'

const etiquetasRol = {
  usuario: 'usuario',
  administrador: 'administrador',
} as const

export function PanelPage() {
  const { perfil, rol, perfilCargando, error, signOut, refreshPerfil, clearError } = useAuth()
  const navigate = useNavigate()
  const [saliendo, setSaliendo] = useState(false)
  const [errorSalida, setErrorSalida] = useState<string | null>(null)
  const nombre = [perfil?.nombre, perfil?.apellido].filter(Boolean).join(' ')

  useEffect(() => {
    document.title = 'Panel · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  async function onSalir() {
    setSaliendo(true)
    setErrorSalida(null)
    clearError()
    const mensaje = await signOut()
    setSaliendo(false)
    if (mensaje) {
      setErrorSalida(mensaje)
      return
    }
    navigate('/iniciar-sesion', { replace: true })
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <p className="text-sm font-medium text-principal">Tu cuenta</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-tinta">
        {perfilCargando ? 'Hola' : `Hola, ${nombre || 'bienvenido'}`}
      </h1>
      {perfilCargando ? (
        <p className="mt-4 text-base text-tinta/70" role="status">
          Cargando tu perfil…
        </p>
      ) : null}
      {!perfilCargando && perfil && rol ? (
        <p className="mt-4 text-lg text-tinta/80">
          Estás en la cuenta como {etiquetasRol[rol]}.
        </p>
      ) : null}
      {!perfilCargando && !perfil ? (
        <p className="mt-4 text-base text-tinta/80" role="status">
          Tu perfil todavía no está disponible.
        </p>
      ) : null}
      {error ? (
        <p className="mt-4 text-sm text-rose-800" role="alert">
          {error}
        </p>
      ) : null}
      {errorSalida ? (
        <p className="mt-4 text-sm text-rose-800" role="alert">
          {errorSalida}
        </p>
      ) : null}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {!perfilCargando && !perfil ? (
          <button type="button" className={botonClase} onClick={refreshPerfil}>
            Reintentar
          </button>
        ) : null}
        <Link to="/perfil" className={botonClase}>
          Editar perfil
        </Link>
        <button type="button" className={botonClase} disabled={saliendo} onClick={() => void onSalir()}>
          {saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}
        </button>
      </div>
    </main>
  )
}
