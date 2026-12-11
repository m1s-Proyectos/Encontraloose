import { useId, type TextareaHTMLAttributes } from 'react'
import { Campo } from './Campo.tsx'
import { controlClase, descritoPor, unirClases } from './estilos.ts'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  hint?: string
  error?: string
}

export function Textarea({ label, hint, error, id, className, rows = 4, ...props }: TextareaProps) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <Campo id={fieldId} label={label} hint={hint} error={error}>
      <textarea
        id={fieldId}
        rows={rows}
        className={unirClases(controlClase, 'resize-y', className)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={descritoPor(fieldId, hint, error)}
        {...props}
      />
    </Campo>
  )
}
