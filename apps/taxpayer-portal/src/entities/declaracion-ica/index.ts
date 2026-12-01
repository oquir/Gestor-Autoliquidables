export { default as serviceGetFormSchemaIca } from './api/FormSchemaServices'
export type { OrigenFormulario, RespuestaFormulario } from './api/FormSchemaServices.types'
export { default as servicePostDeclaracionIca } from './api/DeclaracionIcaServices'
export {
  PERIODOS_ANUALES_MOCK,
  TARIFA_POR_MIL_MOCK,
  TIPOS_DECLARACION_MOCK,
  TIPOS_PERSONA_MOCK,
  TIPOS_SANCION_MOCK,
} from './api/catalogos.mock'
export { buildRuntimeContext, hoyEnTexto } from './model/contextTables'
export { coerceIcaPayload, flattenLeaves, PAYLOAD_SCHEMA } from './model/payloadSchema'
export type * from './model/DeclaracionIcaE'
export type { SchemaLeaf, SchemaNode, SchemaNodeType } from './model/payloadSchema.types'
