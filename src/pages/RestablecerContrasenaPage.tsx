import { CircleCheck, TriangleAlert } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import { EstadoSesion } from '../auth/RutasSesion.tsx'
import { AuthScreen, CampoContrasena, enlaceBotonClase } from '../components/AuthScreen.tsx'
import { Alert } from '../components/ui/Alert.tsx'
import { Button } from '../components/ui/Button.tsx'
import { supabase } from '../lib/supabase.ts'
import { mensajeAuth, validarNuevaContrasena } from '../lib/validacion-auth.ts'
import type { ErroresContrasena } from '../lib/validacion-auth.ts'

type EnlaceRecuperacion = 'recuperacion' | 'invalido' | 'ausente'

function leerEnlaceRecuperacion(): EnlaceRecuperacion {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const query = new URLSearchParams(window.location.search)
  if (hash.get('error') || query.get('error') || hash.get('error_description') || query.get('error_description')) {
    return 'invalido'
  }
  if (hash.get('type') === 'recovery' || query.get('type') === 'recovery') return 'recuperacion'
  return 'ausente'
}

const enlaceInicial = leerEnlaceRecuperacion()

export function RestablecerContrasenaPage() {
  const { initializing, session } = useAuth()
  const [eventoRecuperacion, setEventoRecuperacion] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [errores, setErrores] = useState<ErroresContrasena>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [actualizada, setActualizada] = useState(false)

  const sesionRecuperacion = Boolean(session) && (enlaceInicial === 'recuperacion' || eventoRecuperacion)

  useEffect(() => {
    document.title = 'Restablecer contraseña · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setEventoRecuperacion(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const siguientes = validarNuevaContrasena(password, confirmacion)
    setErrores(siguientes)
    setErrorGeneral(null)
    if (Object.keys(siguientes).length > 0) return
    if (!supabase || !sesionRecuperacion) {
      setErrorGeneral('Este enlace ya no es válido. Solicita uno nuevo.')
      return
    }

    setEnviando(true)
    const { error } = await supabase.auth.updateUser({ password })
    setEnviando(false)
    if (error) {
      setErrorGeneral(mensajeAuth(error.message))
      return
    }
    setActualizada(true)
  }

  if (initializing && enlaceInicial === 'recuperacion') {
    return <EstadoSesion mensaje="Comprobando el enlace de recuperación…" />
  }

  if (actualizada) {
    return (
      <AuthScreen
        titulo="Contraseña actualizada"
        descripcion="Ya puedes usar la contraseña nueva para entrar a tu cuenta."
        estado="listo"
        icono={CircleCheck}
      >
        <Link to="/panel" className={enlaceBotonClase}>
          Ir al panel
        </Link>
      </AuthScreen>
    )
  }

  if (!sesionRecuperacion) {
    const enlaceRoto = enlaceInicial === 'invalido' || enlaceInicial === 'recuperacion'
    return (
      <AuthScreen
        titulo="Enlace no disponible"
        descripcion={
          enlaceRoto
            ? 'Ese enlace no es válido o ya expiró. Solicita otro para elegir una contraseña nueva.'
            : 'Para cambiar la contraseña necesitas el enlace que enviamos a tu correo.'
        }
        estado="error"
        icono={TriangleAlert}
      >
        <Link to="/recuperar-contrasena" className={enlaceBotonClase}>
          Solicitar un enlace
        </Link>
      </AuthScreen>
    )
  }

  return (
    <AuthScreen
      titulo="Nueva contraseña"
      descripcion="Elige una contraseña de al menos 8 caracteres."
    >
      <form className="space-y-5" noValidate onSubmit={onSubmit}>
        <CampoContrasena
          id="password"
          label="Nueva contraseña"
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
        {errorGeneral ? <Alert tone="error" title="No se pudo guardar">{errorGeneral}</Alert> : null}
        <Button type="submit" className="w-full sm:w-auto" loading={enviando}>
          {enviando ? 'Guardando…' : 'Guardar contraseña'}
        </Button>
      </form>
    </AuthScreen>
  )
}
