import type { Activity, ApiResponse, CityDto, DepartmentDto, DocumentDto } from '../types'
import { CIUDADES_SEMILLA, DEPARTAMENTOS_SEMILLA } from '../data/seeds/ubicaciones'
import { TIPOS_DOCUMENTO_SEMILLA } from '../data/seeds/tiposDocumento'

// Sin backend: los catálogos salen de semillas locales. Se conserva la forma de la respuesta del API
// (success/result/message) para que los hooks no cambien el día que vuelva el endpoint.

const ok = <T>(result: T[]): ApiResponse<T> => ({ success: true, result, message: '' })

export const serviceGetDepartamentos = async (): Promise<ApiResponse<DepartmentDto>> =>
  ok(DEPARTAMENTOS_SEMILLA)

export const serviceGetCitys = async (): Promise<ApiResponse<CityDto>> => ok(CIUDADES_SEMILLA)

export const serviceGetTiposDocumentos = async (): Promise<ApiResponse<DocumentDto>> =>
  ok(TIPOS_DOCUMENTO_SEMILLA)

// Las 450 actividades van en su propio chunk (import dinámico): el formulario las pide al cargar
// pero no pesan en el inicial. Son las mismas para todos los municipios.
export const serviceGetActividadesByCodigo = async (
  codigoMunicipio: string,
): Promise<ApiResponse<Activity>> => {
  if (!codigoMunicipio) {
    throw new Error('codigoMunicipio es requerido')
  }

  const { default: actividades } = await import('../data/seeds/actividades.json')

  return ok(actividades as Activity[])
}
