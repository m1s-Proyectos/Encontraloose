import { CircleCheck, Mail } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AuthScreen, enlaceClase } from '../components/AuthScreen.tsx'
import { Alert } from '../components/ui/Alert.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Input } from '../components/ui/Input.tsx'
import { supabase } from '../lib/supabase.ts'
import { mensajeAuth, validarCorreo } from '../lib/validacion-auth.ts'

const respuestaGenerica =
  'Si el correo está registrado, enviamos un enlace para restablecer la contraseña. Revisa también el correo no deseado.'

export function RecuperarContrasenaPage() {
  const [email, setEmail] = useState('')
  const [errorCorreo, setErrorCorreo] = useState<string | null>(null)
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    document.title = 'Recuperar contraseña · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const error = validarCorreo(email)
    setErrorCorreo(error)
    setErrorGeneral(null)
    if (error) return
    if (!supabase) {
      setErrorGeneral('La conexión con Supabase no está configurada.')
      return
    }

    setEnviando(true)
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/restablecer-contrasena`,
    })
    setEnviando(false)

    if (authError) {
      const texto = authError.message.toLowerCase()
      const noRevelaRegistro = texto.includes('user not found') || texto.includes('signups not allowed')
      if (!noRevelaRegistro) {
        setErrorGeneral(
          texto.includes('rate limit') || texto.includes('too many')
            ? mensajeAuth(authError.message)
            : 'No pudimos enviar el enlace. Inténtalo de nuevo.',
        )
        return
      }
    }

    setEnviado(true)
  }

  return (
    <AuthScreen
      titulo="Recuperar contraseña"
      descripcion="Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva."
      estado={enviado ? 'listo' : undefined}
      icono={enviado ? CircleCheck : undefined}
    >
      {enviado ? (
        <div className="space-y-4">
          <Alert tone="success" title="Revisa tu correo">
            {respuestaGenerica}
          </Alert>
          <Link to="/iniciar-sesion" className={enlaceClase}>
            Volver a iniciar sesión
          </Link>
        </div>
      ) : (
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
            error={errorCorreo ?? undefined}
            onChange={(event) => setEmail(event.target.value)}
          />
          {errorGeneral ? <Alert tone="error" title="No se pudo enviar el enlace">{errorGeneral}</Alert> : null}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Button type="submit" className="w-full sm:w-auto" loading={enviando}>
              {enviando ? 'Enviando enlace…' : 'Enviar enlace'}
            </Button>
            <Link to="/iniciar-sesion" className={enlaceClase}>
              Volver a iniciar sesión
            </Link>
          </div>
        </form>
      )}
    </AuthScreen>
  )
}
