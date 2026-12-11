import type { LucideIcon } from 'lucide-react'
import { useId, type InputHTMLAttributes } from 'react'
import { Campo } from './Campo.tsx'
import { controlClase, descritoPor, unirClases } from './estilos.ts'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
  icono?: LucideIcon
}

export function Input({ label, hint, error, icono, id, className, ...props }: InputProps) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <Campo id={fieldId} label={label} hint={hint} error={error} icono={icono}>
      <input
        id={fieldId}
        className={unirClases(controlClase, className)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={descritoPor(fieldId, hint, error)}
        {...props}
      />
    </Campo>
  )
}
