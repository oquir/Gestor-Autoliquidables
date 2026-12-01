import type { ApiResponseSingle } from '@shared/api'
import type { FormExport } from '@shared/types'

// De dónde salió el formulario que se está ejecutando: el que FormMaker publicó para el municipio, o
// el ICA de fábrica cuando no hay uno (o el dashboard, que lo guarda, no está corriendo).
export type OrigenFormulario = 'publicado' | 'ejemplo'

export type RespuestaFormulario = ApiResponseSingle<FormExport> & {
  origen: OrigenFormulario
  // Solo si fue publicado.
  version?: number
  publicadoEn?: string
}
