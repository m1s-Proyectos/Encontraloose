import {
  Bell,
  Compass,
  Home,
  LayoutDashboard,
  LogIn,
  MessageCircle,
  Plus,
  Shield,
  UserPlus,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { RolUsuario } from '../auth/types.ts'

export type AccesoNav = 'publico' | 'sesion' | 'visitante' | 'administrador'
export type ZonaNav = 'principal' | 'barra' | 'cuenta' | 'menu' | 'footer' | 'accion'
export type EstadoNav = 'cargando' | 'sesion' | 'visitante'

export type DestinoNav = {
  id: string
  etiqueta: string
  ruta: string
  icono: LucideIcon
  acceso: AccesoNav
  zonas: readonly ZonaNav[]
  habilitado: boolean
}

// Las entradas deshabilitadas reservan el lugar de Explorar, Publicar, Mensajes,
// Notificaciones y Administración. No se renderizan hasta que su ruta exista.
export const destinos = [
  {
    id: 'inicio',
    etiqueta: 'Inicio',
    ruta: '/',
    icono: Home,
    acceso: 'publico',
    zonas: ['principal', 'barra', 'menu', 'footer'],
    habilitado: true,
  },
  {
    id: 'explorar',
    etiqueta: 'Explorar',
    ruta: '/explorar',
    icono: Compass,
    acceso: 'publico',
    zonas: ['principal', 'barra', 'menu', 'footer'],
    habilitado: false,
  },
  {
    id: 'publicar',
    etiqueta: 'Publicar',
    ruta: '/publicar',
    icono: Plus,
    acceso: 'publico',
    zonas: ['principal', 'barra', 'menu'],
    habilitado: false,
  },
  {
    id: 'mensajes',
    etiqueta: 'Mensajes',
    ruta: '/mensajes',
    icono: MessageCircle,
    acceso: 'sesion',
    zonas: ['menu', 'barra'],
    habilitado: false,
  },
  {
    id: 'notificaciones',
    etiqueta: 'Notificaciones',
    ruta: '/notificaciones',
    icono: Bell,
    acceso: 'sesion',
    zonas: ['menu'],
    habilitado: false,
  },
  {
    id: 'panel',
    etiqueta: 'Mi panel',
    ruta: '/panel',
    icono: LayoutDashboard,
    acceso: 'sesion',
    zonas: ['cuenta', 'barra', 'menu', 'footer'],
    habilitado: true,
  },
  {
    id: 'perfil',
    etiqueta: 'Mi perfil',
    ruta: '/perfil',
    icono: UserRound,
    acceso: 'sesion',
    zonas: ['cuenta', 'menu', 'footer'],
    habilitado: true,
  },
  {
    id: 'admin',
    etiqueta: 'Administración',
    ruta: '/administracion',
    icono: Shield,
    acceso: 'administrador',
    zonas: ['cuenta', 'menu'],
    habilitado: false,
  },
  {
    id: 'ingresar',
    etiqueta: 'Iniciar sesión',
    ruta: '/iniciar-sesion',
    icono: LogIn,
    acceso: 'visitante',
    zonas: ['accion', 'menu', 'footer'],
    habilitado: true,
  },
  {
    id: 'registro',
    etiqueta: 'Crear cuenta',
    ruta: '/registro',
    icono: UserPlus,
    acceso: 'visitante',
    zonas: ['accion', 'footer'],
    habilitado: true,
  },
] as const satisfies readonly DestinoNav[]

export function destinosVisibles(zona: ZonaNav, estado: EstadoNav, rol: RolUsuario | null) {
  return destinos.filter((destino) => {
    if (!destino.habilitado || !(destino.zonas as readonly ZonaNav[]).includes(zona)) return false
    if (destino.acceso === 'publico') return true
    if (estado === 'cargando') return false
    if (destino.acceso === 'visitante') return estado === 'visitante'
    if (destino.acceso === 'sesion') return estado === 'sesion'
    return estado === 'sesion' && rol === 'administrador'
  })
}

export function iniciales(nombre?: string | null, apellido?: string | null) {
  const letras = `${nombre?.trim().charAt(0) ?? ''}${apellido?.trim().charAt(0) ?? ''}`
  const texto = letras.toLocaleUpperCase('es-SV')
  return texto || null
}
