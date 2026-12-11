import type { ReactNode } from 'react'
import { unirClases } from './estilos.ts'

const tonos = {
  success: 'border-exito/20 bg-exito-suave text-exito',
  warning: 'border-advertencia/25 bg-advertencia-suave text-advertencia',
  error: 'border-peligro/20 bg-peligro-suave text-peligro',
  info: 'border-aviso/20 bg-aviso-suave text-aviso',
} as const

export function Alert({
  tone = 'info',
  title,
  children,
}: {
  tone?: keyof typeof tonos
  title: string
  children?: ReactNode
}) {
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={unirClases('rounded-xl border px-4 py-3 font-ui', tonos[tone])}
    >
      <p className="text-sm font-semibold">{title}</p>
      {children ? <div className="mt-1 text-sm leading-relaxed">{children}</div> : null}
    </div>
  )
}
