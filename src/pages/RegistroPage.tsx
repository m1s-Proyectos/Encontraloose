import { Mail, UserRound } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import { AuthScreen, CampoContrasena, enlaceClase } from '../components/AuthScreen.tsx'
import { Alert } from '../components/ui/Alert.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Input } from '../components/ui/Input.tsx'
import { validarRegistro } from '../lib/validacion-auth.ts'
import type { ErroresRegistro } from '../lib/validacion-auth.ts'

export function RegistroPage() {
  const { signUp, clearError } = useAuth()
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [errores, setErrores] = useState<ErroresRegistro>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    document.title = 'Crear cuenta · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearError()
    const siguientes = validarRegistro({ nombre, apellido, email, password, confirmacion })
    setErrores(siguientes)
    setErrorGeneral(null)
    if (Object.keys(siguientes).length > 0) return

    setEnviando(true)
    const resultado = await signUp({ nombre, apellido, email, password })
    setEnviando(false)
    if (resultado.error) {
      setErrorGeneral(resultado.error)
      return
    }
    if (resultado.requiereConfirmacion) {
      navigate('/confirmar-correo', { replace: true, state: { email: email.trim().toLowerCase() } })
      return
    }
    navigate('/panel', { replace: true })
  }

  return (
    <AuthScreen
      titulo="Crear cuenta"
      descripcion="Registra tu nombre y correo. Te enviaremos un enlace para confirmar la cuenta."
    >
      <form className="space-y-5" noValidate onSubmit={onSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="nombre"
            name="nombre"
            label="Nombre"
            icono={UserRound}
            autoComplete="given-name"
            value={nombre}
            error={errores.nombre}
            onChange={(event) => setNombre(event.target.value)}
          />
          <Input
            id="apellido"
            name="apellido"
            label="Apellido"
            icono={UserRound}
            autoComplete="family-name"
            value={apellido}
            error={errores.apellido}
            onChange={(event) => setApellido(event.target.value)}
          />
        </div>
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
          autoComplete="new-password"
          value={password}
          error={errores.password}
          onChange={setPassword}
        />
        <CampoContrasena
          id="confirmacion"
          label="Confirmar contraseña"
          autoComplete="new-password"
          value={confirmacion}
          error={errores.confirmacion}
          onChange={setConfirmacion}
        />
        <p className="text-sm text-secundario">La contraseña debe tener al menos 8 caracteres.</p>
        {errorGeneral ? <Alert tone="error" title="No se pudo crear la cuenta">{errorGeneral}</Alert> : null}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" className="w-full sm:w-auto" loading={enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
          </Button>
          <Link to="/iniciar-sesion" className={enlaceClase}>
            Ya tengo cuenta
          </Link>
        </div>
      </form>
    </AuthScreen>
  )
}
