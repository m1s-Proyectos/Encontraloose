import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { Campo, botonClase, campoClase } from '../components/AuthScreen.tsx'
import { supabase } from '../lib/supabase.ts'
import { validarNombre } from '../lib/validacion-auth.ts'

const etiquetasRol = {
  usuario: 'Usuario',
  administrador: 'Administrador',
} as const

export function PerfilPage() {
  const { user, perfil, rol, perfilCargando, refreshPerfil } = useAuth()
  const [nombre, setNombre] = useState<string | null>(null)
  const [apellido, setApellido] = useState<string | null>(null)
  const [errorNombre, setErrorNombre] = useState<string | null>(null)
  const [errorApellido, setErrorApellido] = useState<string | null>(null)
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [confirmacion, setConfirmacion] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    document.title = 'Perfil · Encontraloose'
    return () => {
      document.title = 'Encontraloose'
    }
  }, [])

  const nombreVisible = nombre ?? perfil?.nombre ?? ''
  const apellidoVisible = apellido ?? perfil?.apellido ?? ''

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const siguienteNombre = validarNombre(nombreVisible, 'nombre')
    const siguienteApellido = validarNombre(apellidoVisible, 'apellido')
    setErrorNombre(siguienteNombre)
    setErrorApellido(siguienteApellido)
    setErrorGeneral(null)
    setConfirmacion(null)
    if (siguienteNombre || siguienteApellido || !user || !supabase) return

    setGuardando(true)
    const { error } = await supabase
      .from('perfiles')
      .update({ nombre: nombreVisible.trim(), apellido: apellidoVisible.trim() })
      .eq('id', user.id)
    setGuardando(false)

    if (error) {
      setErrorGeneral('No pudimos guardar tu perfil.')
      return
    }

    setNombre(nombreVisible.trim())
    setApellido(apellidoVisible.trim())
    refreshPerfil()
    setConfirmacion('Guardamos tu nombre y apellido.')
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <p className="text-sm font-medium text-principal">Tu cuenta</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-tinta">Perfil</h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-tinta/70">
        Puedes corregir tu nombre. El correo y el rol se muestran solo para consulta.
      </p>

      {perfilCargando && !perfil ? (
        <p className="mt-8 text-base text-tinta/70" role="status">
          Cargando tu perfil…
        </p>
      ) : null}

      {!perfilCargando && !perfil ? (
        <div className="mt-8 space-y-4">
          <p className="text-base text-tinta/80" role="status">
            Tu perfil todavía no está disponible.
          </p>
          <button type="button" className={botonClase} onClick={refreshPerfil}>
            Reintentar
          </button>
        </div>
      ) : null}

      {perfil ? (
        <form className="mt-8 max-w-xl space-y-5" noValidate onSubmit={onSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo id="nombre" label="Nombre" error={errorNombre ?? undefined}>
              <input
                id="nombre"
                name="nombre"
                autoComplete="given-name"
                value={nombreVisible}
                aria-invalid={Boolean(errorNombre)}
                aria-describedby={errorNombre ? 'nombre-error' : undefined}
                onChange={(event) => setNombre(event.target.value)}
                className={campoClase}
              />
            </Campo>
            <Campo id="apellido" label="Apellido" error={errorApellido ?? undefined}>
              <input
                id="apellido"
                name="apellido"
                autoComplete="family-name"
                value={apellidoVisible}
                aria-invalid={Boolean(errorApellido)}
                aria-describedby={errorApellido ? 'apellido-error' : undefined}
                onChange={(event) => setApellido(event.target.value)}
                className={campoClase}
              />
            </Campo>
          </div>
          <div>
            <p className="text-sm font-medium text-tinta">Correo electrónico</p>
            <p className="mt-2 text-base text-tinta/80">{user?.email ?? 'No disponible'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-tinta">Rol</p>
            <p className="mt-2 text-base text-tinta/80">{rol ? etiquetasRol[rol] : 'No disponible'}</p>
          </div>
          {errorGeneral ? (
            <p className="text-sm text-rose-800" role="alert">
              {errorGeneral}
            </p>
          ) : null}
          {confirmacion ? (
            <p className="text-sm font-medium text-principal" role="status">
              {confirmacion}
            </p>
          ) : null}
          <button type="submit" className={botonClase} disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>
      ) : null}
    </main>
  )
}
