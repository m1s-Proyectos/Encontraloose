import { LoaderCircle } from 'lucide-react'
import { unirClases } from './estilos.ts'

const tamanos = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
} as const

export function Spinner({
  size = 'md',
  label = 'Cargando',
}: {
  size?: keyof typeof tamanos
  label?: string
}) {
  return (
    <span className="inline-flex" role="status">
      <LoaderCircle className={unirClases('animate-spin text-current', tamanos[size])} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}
