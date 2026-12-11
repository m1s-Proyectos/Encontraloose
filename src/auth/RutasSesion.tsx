import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './useAuth.ts'

export function EstadoSesion({ mensaje }: { mensaje: string }) {
  return (
    <p className="mx-auto max-w-3xl px-6 py-16 text-base text-tinta/70" role="status">
      {mensaje}
    </p>
  )
}

export function ProtectedRoute() {
  const { initializing, session } = useAuth()
  const location = useLocation()

  if (initializing) return <EstadoSesion mensaje="Comprobando la sesión…" />
  if (!session) {
    return <Navigate to="/iniciar-sesion" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function GuestRoute() {
  const { initializing, session } = useAuth()

  if (initializing) return <EstadoSesion mensaje="Comprobando la sesión…" />
  if (session) return <Navigate to="/panel" replace />
  return <Outlet />
}
