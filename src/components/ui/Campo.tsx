import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function Campo({
  id,
  label,
  hint,
  error,
  icono: Icono,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  icono?: LucideIcon
  children: ReactNode
}) {
  return (
    <div className="font-ui">
      <label htmlFor={id} className="inline-flex items-center gap-2 text-sm font-medium text-tinta">
        {Icono ? <Icono className="size-4 text-secundario" aria-hidden="true" /> : null}
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint ? (
        <p id={`${id}-ayuda`} className="mt-2 text-sm text-secundario">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-peligro" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
