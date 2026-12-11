import type { Session, User } from '@supabase/supabase-js'

export type RolUsuario = 'usuario' | 'administrador'

export type Perfil = {
  id: string
  nombre: string
  apellido: string
  avatar_url: string | null
}

export type RegistroInput = {
  nombre: string
  apellido: string
  email: string
  password: string
}

export type ResultadoRegistro = {
  error: string | null
  requiereConfirmacion: boolean
}

export type AuthContextValue = {
  initializing: boolean
  configured: boolean
  session: Session | null
  user: User | null
  perfil: Perfil | null
  rol: RolUsuario | null
  perfilCargando: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (input: RegistroInput) => Promise<ResultadoRegistro>
  signOut: () => Promise<string | null>
  refreshPerfil: () => void
  clearError: () => void
}
