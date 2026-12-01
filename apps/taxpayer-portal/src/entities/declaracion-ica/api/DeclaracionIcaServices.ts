import { esPuenteNoDisponible } from '@autoliquidables/puente-local'
import type { ApiResponseSingle } from '@shared/api'
import { puente } from '@shared/api'
import type { DeclaracionIcaE } from '../model/DeclaracionIcaE'

const IMPUESTO_ICA: string = 'industria_comercio'

// Sin backend: la declaración queda en la base compartida del dashboard (almacén `declaraciones`),
// con el municipio que puso el front en `contribuyente.codigoMunicipio`. Si el dashboard no corre no
// hay dónde guardarla: se avisa en vez de fingir que se envió (el contribuyente la perdería).
const servicePostDeclaracionIca = async (
  payload: DeclaracionIcaE,
): Promise<ApiResponseSingle<DeclaracionIcaE>> => {
  try {
    await puente.guardarDeclaracion({
      codigoMunicipio: payload.contribuyente?.codigoMunicipio ?? '',
      impuesto: IMPUESTO_ICA,
      payload,
    })

    return { success: true, result: payload, message: '' }
  } catch (error) {
    if (!esPuenteNoDisponible(error)) throw error

    return {
      success: false,
      result: null,
      message:
        'No se pudo guardar la declaración: el dashboard (donde se almacenan) no está corriendo.',
    }
  }
}

export default servicePostDeclaracionIca
