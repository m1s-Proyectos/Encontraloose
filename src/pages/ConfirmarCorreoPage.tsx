import { CircleCheck, MailCheck, TriangleAlert } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import { EstadoSesion } from '../auth/RutasSesion.tsx'
import { AuthScreen, enlaceBotonClase, enlaceClase } from '../components/AuthScreen.tsx'
import { Alert } from '../components/ui/Alert.tsx'

function correoDesdeEstado(state: unknown): string | null {
  if (!state || typeof state !== 'object' || !('email' in state)) return null
  const email = (state as { email: unknown }).email
  return typeof email === 'string' && email.length > 0 ? email : null
}

export function ConfirmarCorreoPage() {
  const { initializing, session } = useAuth()
  const location = useLocation()
  const [params] = useSearchParams()
  const email = correoDesdeEstado(location.state)
  const enlaceInvalido = Boolean(params.get('error') || params.get('error_description'))

  useEffect(() => {
    document.title = 'Confirmar correo · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  if (initializing) return <EstadoSesion mensaje="Comprobando la confirmación…" />

  return (
    <AuthScreen
      titulo={session ? 'Correo confirmado' : 'Confirma tu correo'}
      descripcion={
        session
          ? 'Tu cuenta ya está activa. Puedes entrar al panel.'
          : 'La confirmación por correo sigue activa. Abre el enlace que te enviamos para terminar el registro.'
      }
      estado={session ? 'listo' : enlaceInvalido ? 'error' : 'aviso'}
      icono={session ? CircleCheck : enlaceInvalido ? TriangleAlert : MailCheck}
    >
      {session ? (
        <Link to="/panel" className={enlaceBotonClase}>
          Ir al panel
        </Link>
      ) : (
        <div className="space-y-4">
          {enlaceInvalido ? (
            <Alert tone="error" title="Enlace no disponible">
              Ese enlace no es válido o ya expiró. Regístrate de nuevo o inicia sesión si ya confirmaste la cuenta.
            </Alert>
          ) : (
            <Alert tone="info" title="Revisa tu correo">
              {email
                ? `Si la cuenta puede crearse, enviamos un enlace de confirmación a ${email}.`
                : 'Revisa la bandeja de entrada y la carpeta de correo no deseado.'}
            </Alert>
          )}
          <Link to="/iniciar-sesion" className={enlaceClase}>
            Ir a iniciar sesión
          </Link>
        </div>
      )}
    </AuthScreen>
  )
}
