export function unirClases(...clases: Array<string | false | null | undefined>) {
  return clases.filter(Boolean).join(' ')
}

export function descritoPor(id: string, hint?: string, error?: string) {
  return [hint ? `${id}-ayuda` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined
}

export const controlClase =
  'w-full appearance-none rounded-xl border border-petroleo/15 bg-blanco px-3.5 py-2.5 font-ui text-base text-tinta outline-none transition placeholder:text-secundario focus-visible:border-enlace focus-visible:ring-4 focus-visible:ring-turquesa/40 disabled:cursor-not-allowed disabled:bg-fondo disabled:text-secundario aria-invalid:border-peligro aria-invalid:ring-4 aria-invalid:ring-peligro/15'
