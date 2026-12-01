import { ANIOS_POR_DEFECTO, OFFSET_ICA } from '../maxDates/maxDates.constants'
import type { CatalogOption } from '../../types'

// Los mismos anos que la tabla de fechas por defecto (generarFechasPorDefecto): en ICA se declara el
// ano anterior, asi que cada ano ofrecido tiene su fecha limite y la sancion y la mora se calculan.
// Del mas reciente al mas viejo, que es el que casi siempre se elige.
export function aniosGravables(anioActual: number): CatalogOption[] {
  const ultimo: number = anioActual - OFFSET_ICA

  return Array.from({ length: ANIOS_POR_DEFECTO }, (_, index: number): CatalogOption => {
    const anio: string = String(ultimo - index)

    return { id: anio, label: anio }
  })
}
