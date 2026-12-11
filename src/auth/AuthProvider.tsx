import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase.ts'
import { mensajeAuth } from '../lib/validacion-auth.ts'
import { AuthContext } from './auth-context.ts'
import type { Perfil, RegistroInput, ResultadoRegistro, RolUsuario } from './types.ts'
import type { Session, User } from '@supabase/supabase-js'

const mensajeSinCliente = 'La conexión con Supabase no está configurada.'

function rolValido(valor: unknown): RolUsuario | null {
  if (valor === 'usuario' || valor === 'administrador') return valor
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initializing, setInitializing] = useState(supabase !== null)
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [rol, setRol] = useState<RolUsuario | null>(null)
  const [claveResuelta, setClaveResuelta] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [recarga, setRecarga] = useState(0)
  const userId = user?.id ?? null
  const clavePerfil = `${userId ?? ''}:${recarga}`
  const perfilCargando = Boolean(userId && supabase) && clavePerfil !== claveResuelta
  const perfilVisible = perfil?.id === userId ? perfil : null
  const rolVisible = perfil?.id === userId ? rol : null

  useEffect(() => {
    if (!supabase) return

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (event === 'INITIAL_SESSION') setInitializing(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const cliente = supabase
    if (!userId || !cliente) return

    let vigente = true
    const clave = `${userId}:${recarga}`

    void (async () => {
      const [perfilRes, rolRes] = await Promise.all([
        cliente
          .from('perfiles')
          .select('id, nombre, apellido, avatar_url')
          .eq('id', userId)
          .maybeSingle(),
        cliente.from('roles_usuario').select('rol').eq('usuario_id', userId).maybeSingle(),
      ])

      if (!vigente) return

      if (perfilRes.error || rolRes.error) {
        setPerfil(null)
        setRol(null)
        setError('No pudimos cargar tu perfil.')
      } else {
        const fila = perfilRes.data as Perfil | null
        setPerfil(fila)
        setRol(rolValido((rolRes.data as { rol?: unknown } | null)?.rol))
        setError((actual) => (actual === 'No pudimos cargar tu perfil.' ? null : actual))
      }
      setClaveResuelta(clave)
    })()

    return () => {
      vigente = false
    }
  }, [userId, recarga])

  const clearError = useCallback(() => setError(null), [])
  const refreshPerfil = useCallback(() => setRecarga((valor) => valor + 1), [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return mensajeSinCliente
    setError(null)
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (!authError) return null
    const mensaje = mensajeAuth(authError.message)
    setError(mensaje)
    return mensaje
  }, [])

  const signUp = useCallback(async (input: RegistroInput): Promise<ResultadoRegistro> => {
    if (!supabase) return { error: mensajeSinCliente, requiereConfirmacion: false }
    setError(null)
    const { data, error: authError } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        data: {
          nombre: input.nombre.trim(),
          apellido: input.apellido.trim(),
        },
        emailRedirectTo: `${window.location.origin}/confirmar-correo`,
      },
    })
    if (authError) {
      const mensaje = mensajeAuth(authError.message)
      setError(mensaje)
      return { error: mensaje, requiereConfirmacion: false }
    }
    return { error: null, requiereConfirmacion: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return mensajeSinCliente
    setError(null)
    const { error: authError } = await supabase.auth.signOut()
    if (!authError) return null
    const mensaje = mensajeAuth(authError.message)
    setError(mensaje)
    return mensaje
  }, [])

  const value = useMemo(
    () => ({
      initializing,
      configured: supabase !== null,
      session,
      user,
      perfil: perfilVisible,
      rol: rolVisible,
      perfilCargando,
      error,
      signIn,
      signUp,
      signOut,
      refreshPerfil,
      clearError,
    }),
    [
      initializing,
      session,
      user,
      perfilVisible,
      rolVisible,
      perfilCargando,
      error,
      signIn,
      signUp,
      signOut,
      refreshPerfil,
      clearError,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
