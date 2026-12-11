import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Spinner } from './Spinner.tsx'
import { unirClases } from './estilos.ts'

const variantes = {
  primary: 'bg-petroleo text-blanco hover:bg-enlace',
  secondary: 'bg-blanco text-enlace ring-1 ring-principal hover:bg-aviso-suave',
  ghost: 'bg-transparent text-enlace hover:bg-petroleo/5',
  danger: 'bg-peligro text-blanco hover:bg-[#9f1239]',
} as const

const tamanos = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
} as const

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variantes
  size?: keyof typeof tamanos
  loading?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={unirClases(
        'inline-flex items-center justify-center gap-2 rounded-xl font-ui font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace disabled:cursor-not-allowed disabled:bg-secundario disabled:text-blanco disabled:ring-0',
        variantes[variant],
        tamanos[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size="sm" label="Cargando" /> : null}
      {children}
    </button>
  )
}
