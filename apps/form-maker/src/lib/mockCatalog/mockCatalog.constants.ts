import {
  CATALOG_ACTIVIDADES,
  CATALOG_ANIOS_GRAVABLES,
  CATALOG_CLASIFICACIONES_CONTRIBUYENTE,
  CATALOG_DEPARTAMENTOS,
  CATALOG_JUEGOS_PERMITIDOS,
  CATALOG_MUNICIPIOS,
  CATALOG_PERIODOS_ANUALES,
  CATALOG_TIPOS_DECLARACION,
  CATALOG_TIPOS_DOCUMENTO,
  CATALOG_TIPOS_PERSONA,
  CATALOG_TIPOS_REPRESENTANTE,
  CATALOG_TIPOS_SANCION,
} from '../../constants'
import type { CatalogOption } from '../../types'
import {
  ACTIVIDADES,
  DEPARTAMENTOS,
  JUEGOS_PERMITIDOS,
  MUNICIPIOS_POR_DEPARTAMENTO,
  PERIODOS_ANUALES,
  TIPOS_DECLARACION,
  TIPOS_DOCUMENTO,
  TIPOS_PERSONA,
  TIPOS_SANCION,
} from './mockCatalog.data'
import { aniosGravables } from './mockCatalog.utils'

export const MOCK_OPTION_COUNT = 3

// Inventados: nunca vinieron en un volcado de los endpoints (por eso no van en mockCatalog.data).
export const CLASIFICACIONES_CONTRIBUYENTE: CatalogOption[] = [
  { id: '1', label: 'Régimen común' },
  { id: '2', label: 'Régimen simplificado' },
  { id: '3', label: 'Gran contribuyente' },
  { id: '4', label: 'Autorretenedor' },
]

export const TIPOS_REPRESENTANTE: CatalogOption[] = [
  { id: '1', label: 'Representante legal' },
  { id: '2', label: 'Apoderado' },
  { id: '3', label: 'Revisor fiscal' },
]

export const MOCK_CATALOGS: Record<string, (parent?: string) => CatalogOption[]> = {
  [CATALOG_DEPARTAMENTOS]: () => DEPARTAMENTOS,
  [CATALOG_MUNICIPIOS]: (parent) => (parent ? (MUNICIPIOS_POR_DEPARTAMENTO[parent] ?? []) : []),
  [CATALOG_TIPOS_DOCUMENTO]: () => TIPOS_DOCUMENTO,
  [CATALOG_TIPOS_PERSONA]: () => TIPOS_PERSONA,
  [CATALOG_PERIODOS_ANUALES]: () => PERIODOS_ANUALES,
  [CATALOG_TIPOS_DECLARACION]: () => TIPOS_DECLARACION,
  [CATALOG_TIPOS_SANCION]: () => TIPOS_SANCION,
  [CATALOG_JUEGOS_PERMITIDOS]: () => JUEGOS_PERMITIDOS,
  [CATALOG_ACTIVIDADES]: () => ACTIVIDADES,
  [CATALOG_ANIOS_GRAVABLES]: () => aniosGravables(new Date().getFullYear()),
  [CATALOG_CLASIFICACIONES_CONTRIBUYENTE]: () => CLASIFICACIONES_CONTRIBUYENTE,
  [CATALOG_TIPOS_REPRESENTANTE]: () => TIPOS_REPRESENTANTE,
}

// Catalogos que el JSON aun no declara, reconocidos por la hoja del payload. Solo del simulador.
export const MOCK_BY_LEAF: Record<string, CatalogOption[]> = {
  idTipoDocumento: TIPOS_DOCUMENTO,
  idTipoPersona: TIPOS_PERSONA,
  idPeriodoAnual: PERIODOS_ANUALES,
  idTipoDeclaracion: TIPOS_DECLARACION,
  idTipoSancion: TIPOS_SANCION,
  idTipoJuegoPermitido: JUEGOS_PERMITIDOS,
  idActividad: ACTIVIDADES,
  // Los tres que la plantilla ya declara con dataSource; quedan aca por un campo viejo que no lo tenga.
  periodoAnio: aniosGravables(new Date().getFullYear()),
  idClasificacionMunicipio: CLASIFICACIONES_CONTRIBUYENTE,
  idTipoRepresentante: TIPOS_REPRESENTANTE,
}
