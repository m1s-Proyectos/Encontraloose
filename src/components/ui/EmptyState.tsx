import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { unirClases } from './estilos.ts'

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={unirClases(
        'flex flex-col items-start gap-3 rounded-2xl border border-dashed border-petroleo/20 bg-blanco px-6 py-8 font-ui',
        className,
      )}
    >
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-aviso-suave text-enlace">
        <Search className="size-5" aria-hidden="true" />
      </span>
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-tinta">{title}</h3>
        {description ? <p className="mt-1 max-w-md text-sm leading-relaxed text-secundario">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}
