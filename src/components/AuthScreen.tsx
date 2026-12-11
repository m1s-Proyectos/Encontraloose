import { Eye, EyeOff, Lock, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Campo as CampoUi } from './ui/Campo.tsx'
import { controlClase } from './ui/estilos.ts'

export const campoClase =
  'mt-2 w-full rounded-2xl border border-petroleo/15 bg-white px-4 py-3 text-base text-tinta outline-none transition placeholder:text-tinta/40 focus:border-principal focus:ring-4 focus:ring-turquesa/30'

export const botonClase =
  'inline-flex w-full items-center justify-center rounded-2xl bg-principal px-4 py-3 text-base font-semibold text-white transition hover:bg-petroleo disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto'

export const enlaceClase =
  'rounded-md text-sm font-semibold text-enlace underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace'

export const enlaceBotonClase =
  'inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-petroleo px-4 text-sm font-semibold text-blanco transition hover:bg-enlace focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace sm:w-auto'

const estados = {
  listo: 'bg-exito-suave text-exito',
  aviso: 'bg-aviso-suave text-aviso',
  error: 'bg-peligro-suave text-peligro',
} as const

export function AuthScreen({
  titulo,
  descripcion,
  estado,
  icono: Icono,
  children,
}: {
  titulo: string
  descripcion: string
  estado?: keyof typeof estados
  icono?: LucideIcon
  children: ReactNode
}) {
  return (
    <section className="motion-safe:animate-entrar">
      {Icono && estado ? (
        <span className={`mb-5 inline-flex size-11 items-center justify-center rounded-2xl ${estados[estado]}`}>
          <Icono className="size-5" aria-hidden="true" />
        </span>
      ) : null}
      <h1 className="text-3xl font-semibold tracking-tight text-tinta">{titulo}</h1>
      <p className="mt-3 text-base leading-relaxed text-secundario">{descripcion}</p>
      <div className="mt-8">{children}</div>
    </section>
  )
}

export function Campo({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-tinta">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-rose-800" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function CampoContrasena({
  id,
  label,
  value,
  autoComplete,
  error,
  onChange,
}: {
  id: string
  label: string
  value: string
  autoComplete: string
  error?: string
  onChange: (value: string) => void
}) {
  const [visible, setVisible] = useState(false)

  return (
    <CampoUi id={id} label={label} error={error} icono={Lock}>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={controlClase}
          style={{ paddingRight: '3rem' }}
        />
        <button
          type="button"
          className="absolute inset-y-1 right-1 inline-flex w-10 items-center justify-center rounded-lg text-secundario hover:text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace"
          aria-pressed={visible}
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
          onClick={() => setVisible((actual) => !actual)}
        >
          {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
        </button>
      </div>
    </CampoUi>
  )
}
