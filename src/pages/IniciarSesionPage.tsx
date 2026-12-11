import { Mail } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import { AuthScreen, CampoContrasena, enlaceClase } from '../components/AuthScreen.tsx'
import { Alert } from '../components/ui/Alert.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Input } from '../components/ui/Input.tsx'
import { validarIngreso } from '../lib/validacion-auth.ts'
import type { ErroresIngreso } from '../lib/validacion-auth.ts'

function destinoSeguro(state: unknown): string {
  if (!state || typeof state !== 'object' || !('from' in state)) return '/panel'
  const from = (state as { from: unknown }).from
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) return '/panel'
  return from
}

export function IniciarSesionPage() {
  const { signIn, clearError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errores, setErrores] = useState<ErroresIngreso>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    document.title = 'Iniciar sesión · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearError()
    const siguientes = validarIngreso(email, password)
    setErrores(siguientes)
    setErrorGeneral(null)
    if (Object.keys(siguientes).length > 0) return

    setEnviando(true)
    const mensaje = await signIn(email, password)
    setEnviando(false)
    if (mensaje) {
      setErrorGeneral(mensaje)
      return
    }
    navigate(destinoSeguro(location.state), { replace: true })
  }

  return (
    <AuthScreen
      titulo="Iniciar sesión"
      descripcion="Entra con el correo y la contraseña de tu cuenta."
    >
      <form className="space-y-5" noValidate onSubmit={onSubmit}>
        <Input
          id="email"
          name="email"
          label="Correo electrónico"
          icono={Mail}
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          value={email}
          error={errores.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <CampoContrasena
          id="password"
          label="Contraseña"
          autoComplete="current-password"
          value={password}
          error={errores.password}
          onChange={setPassword}
        />
        <p className="text-right">
          <Link to="/recuperar-contrasena" className={enlaceClase}>
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
        {errorGeneral ? (
          <Alert tone="error" title="No se pudo iniciar sesión">
            {errorGeneral}{' '}
            {errorGeneral.includes('Confirma tu correo') ? (
              <Link to="/confirmar-correo" className="font-semibold underline underline-offset-4">
                Ver indicaciones
              </Link>
            ) : null}
          </Alert>
        ) : null}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" className="w-full sm:w-auto" loading={enviando}>
            {enviando ? 'Entrando…' : 'Iniciar sesión'}
          </Button>
          <Link to="/registro" className={enlaceClase}>
            Crear cuenta
          </Link>
        </div>
      </form>
    </AuthScreen>
  )
}
