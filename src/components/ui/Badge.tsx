import type { ReactNode } from 'react'
import { unirClases } from './estilos.ts'

const tonos = {
  neutral: 'bg-fondo text-tinta ring-petroleo/10',
  success: 'bg-exito-suave text-exito ring-exito/15',
  warning: 'bg-advertencia-suave text-advertencia ring-advertencia/20',
  error: 'bg-peligro-suave text-peligro ring-peligro/15',
  info: 'bg-aviso-suave text-aviso ring-aviso/20',
} as const

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof tonos
  children: ReactNode
}) {
  return (
    <span
      className={unirClases(
        'inline-flex items-center rounded-full px-2.5 py-1 font-ui text-xs font-semibold ring-1',
        tonos[tone],
      )}
    >
      {children}
    </span>
  )
}
