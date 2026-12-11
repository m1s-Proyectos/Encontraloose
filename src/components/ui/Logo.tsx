import horizontalClaro from '../../assets/brand/logo-horizontal.svg'
import horizontalOscuro from '../../assets/brand/logo-horizontal-oscuro.svg'
import isotipoClaro from '../../assets/brand/isotipo.svg'
import isotipoOscuro from '../../assets/brand/isotipo-oscuro.svg'
import { unirClases } from './estilos.ts'

const fuentes = {
  horizontal: { claro: horizontalClaro, oscuro: horizontalOscuro },
  isotipo: { claro: isotipoClaro, oscuro: isotipoOscuro },
} as const

export function Logo({
  variante = 'horizontal',
  tema = 'claro',
  className,
}: {
  variante?: 'horizontal' | 'isotipo'
  tema?: 'claro' | 'oscuro'
  className?: string
}) {
  const alt = variante === 'horizontal' ? 'Encontraloose' : 'Isotipo de Encontraloose'

  return (
    <img
      src={fuentes[variante][tema]}
      alt={alt}
      className={unirClases(variante === 'horizontal' ? 'h-10 w-auto' : 'size-12', className)}
    />
  )
}
