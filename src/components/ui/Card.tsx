import type { ReactNode } from 'react'
import { unirClases } from './estilos.ts'

export function Card({
  title,
  children,
  className,
}: {
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={unirClases('rounded-2xl bg-blanco p-6 font-ui shadow-suave ring-1 ring-petroleo/10', className)}>
      {title ? <h3 className="text-lg font-semibold tracking-tight text-tinta">{title}</h3> : null}
      <div className={title ? 'mt-3' : undefined}>{children}</div>
    </section>
  )
}
