import { describeApiResponse } from '../../lib/fakeApi/fakeApi'
import type { FormUploadResult } from '../../types/upload'

export function describeUpload(result: FormUploadResult): string {
  if (result.mode === 'simulado') {
    return 'El dashboard no está corriendo: el formulario no se guardó y el consumidor no lo verá.'
  }

  return `${result.formId} · municipio ${result.codigoMunicipio} · versión ${result.version} · ${describeApiResponse(result)}`
}
