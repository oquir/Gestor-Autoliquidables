import type { MunicipioPuente } from '@autoliquidables/puente-local'
import { esPuenteNoDisponible } from '@autoliquidables/puente-local'
import type { ApiResponseSingle } from '@shared/api'
import { puente } from '@shared/api'
import type { DataEntity } from '../model/DataEntity'
import { MUNICIPIOS_SEMILLA } from './municipios.seed'

const MENSAJE_NO_REGISTRADO: string = 'Municipio no registrado actualmente.'

// Primero lo que el dashboard guardó (el que el usuario ve en su lista de municipios); si el puente
// no responde, la semilla local. Un municipio que ninguno conoce es "no registrado": el texto tiene
// que coincidir con ERROR_TYPES.NOT_REGISTERED de shared/config.
const serviceGetMunicipioByCodigo = async (
  codigoMunicipio: string,
): Promise<ApiResponseSingle<DataEntity>> => {
  let municipio: MunicipioPuente | null | undefined

  try {
    municipio = await puente.leerMunicipio(codigoMunicipio)
  } catch (error) {
    if (!esPuenteNoDisponible(error)) throw error
  }

  municipio ??= MUNICIPIOS_SEMILLA.find((candidato) => candidato.daneCode === codigoMunicipio)

  if (!municipio) return { success: false, result: null, message: MENSAJE_NO_REGISTRADO }

  return {
    success: true,
    result: {
      municipio: municipio.name,
      departamento: municipio.department,
      colorSitio: municipio.color,
    },
    message: '',
  }
}

export default serviceGetMunicipioByCodigo
