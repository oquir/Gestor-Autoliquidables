import type { CatalogOption } from '../types'
import { fechasMaximasMock } from './contextTables.mock'

// MOCKS: los siete catalogos sin endpoint mas la tarifa de actividades; los ids son contrato compartido, confirmarlos antes de produccion.

// Reemplaza: endpoint pendiente (en Form-Orchestrator: ListaTipoPersonaNoConvencional, NO natural/juridica, confirmar).
export const TIPOS_PERSONA_MOCK: CatalogOption[] = [
  { id: '1', label: 'Consorcio' },
  { id: '2', label: 'Union temporal' },
  { id: '3', label: 'Patrimonio autonomo' },
]

// Reemplaza: endpoint pendiente; una sola opcion porque esta declaracion es anual.
export const PERIODOS_ANUALES_MOCK: CatalogOption[] = [{ id: '1', label: 'Anual' }]

// Reemplaza: endpoint pendiente.
export const TIPOS_DECLARACION_MOCK: CatalogOption[] = [
  { id: '1', label: 'Inicial' },
  { id: '2', label: 'Correccion' },
]

// Reemplaza: endpoint pendiente; los ids "1" y "4" los usa el JSON en dos reglas.
export const TIPOS_SANCION_MOCK: CatalogOption[] = [
  { id: '1', label: 'Extemporaneidad' },
  { id: '2', label: 'Correccion' },
  { id: '3', label: 'Inexactitud' },
  { id: '4', label: 'Otra' },
]

// Reemplaza: la columna tarifaXMil de ListaActividadesEconomicas; sin ella el impuesto de cada actividad da 0 (y del renglon 17 al 40).
export const TARIFA_POR_MIL_MOCK: number = 7

// Reemplaza: endpoint pendiente. Los mismos anos que la tabla de fechas de ejemplo (contextTables.mock):
// asi cada ano que se ofrece tiene fecha limite y la sancion y la mora se autoliquidan. Del mas
// reciente al mas viejo.
export const ANIOS_GRAVABLES_MOCK: CatalogOption[] = fechasMaximasMock(new Date().getFullYear())
  .ica.map((regla) => String(regla.anio))
  .reverse()
  .map((anio) => ({ id: anio, label: anio }))

// Reemplaza: endpoint pendiente (los mismos ids que el simulador de FormMaker).
export const CLASIFICACIONES_CONTRIBUYENTE_MOCK: CatalogOption[] = [
  { id: '1', label: 'Régimen común' },
  { id: '2', label: 'Régimen simplificado' },
  { id: '3', label: 'Gran contribuyente' },
  { id: '4', label: 'Autorretenedor' },
]

// Reemplaza: endpoint pendiente (los mismos ids que el simulador de FormMaker).
export const TIPOS_REPRESENTANTE_MOCK: CatalogOption[] = [
  { id: '1', label: 'Representante legal' },
  { id: '2', label: 'Apoderado' },
  { id: '3', label: 'Revisor fiscal' },
]
