import { ChevronDown } from 'lucide-react'
import { useId, type SelectHTMLAttributes } from 'react'
import { Campo } from './Campo.tsx'
import { controlClase, descritoPor, unirClases } from './estilos.ts'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  hint?: string
  error?: string
}

export function Select({ label, hint, error, id, className, children, ...props }: SelectProps) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <Campo id={fieldId} label={label} hint={hint} error={error}>
      <div className="relative">
        <select
          id={fieldId}
          className={unirClases(controlClase, 'pr-10', className)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={descritoPor(fieldId, hint, error)}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-secundario"
          aria-hidden="true"
        />
      </div>
    </Campo>
  )
}
