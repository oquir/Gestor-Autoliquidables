import type { SchemaNode, SchemaNodeType } from '../types'

function scalar(key: string, type: Exclude<SchemaNodeType, 'object' | 'array'>): SchemaNode {
  return { key, type }
}

function hostScalar(key: string, type: Exclude<SchemaNodeType, 'object' | 'array'>): SchemaNode {
  return { key, type, providedByHost: true }
}

function object(key: string, children: SchemaNode[]): SchemaNode {
  return { key, type: 'object', children }
}

function array(key: string, items: SchemaNode): SchemaNode {
  return { key, type: 'array', items }
}

const contribuyente: SchemaNode = object('contribuyente', [
  hostScalar('codigoMunicipio', 'string'),
  scalar('idTipoDocumento', 'number'),
  scalar('idTipoPersona', 'number'),
  scalar('numeroDocumento', 'string'),
  scalar('digitoVerificacion', 'number'),
  scalar('primerNombre', 'string'),
  scalar('segundoNombre', 'string'),
  scalar('primerApellido', 'string'),
  scalar('segundoApellido', 'string'),
  scalar('nombreCompleto', 'string'),
  scalar('idCiudad', 'number'),
  scalar('direccion', 'string'),
  scalar('correo', 'string'),
  scalar('telefono', 'string'),
  scalar('numeroEstablecimiento', 'number'),
  scalar('idClasificacionMunicipio', 'number'),
])

const baseGravable: SchemaNode = object('baseGravable', [
  scalar('totalIngresosNacionales', 'number'),
  scalar('ingresosFueraMunicipio', 'number'),
  scalar('totalIngresosOrdinarios', 'number'),
  scalar('ingresosDevolucionesDescuentos', 'number'),
  scalar('ingresosExportaciones', 'number'),
  scalar('ingresosVentaActivos', 'number'),
  scalar('ingresosExcluidosNoGravados', 'number'),
  scalar('ingresosExentosMunicipio', 'number'),
  scalar('totalIngresosGravables', 'number'),
])

const actividades: SchemaNode = array(
  'actividades',
  object('item', [
    hostScalar('idDeclaracion', 'number'),
    scalar('idActividad', 'number'),
    scalar('ingresoGravado', 'number'),
    scalar('tarifaXMil', 'number'),
    scalar('valorImpuestoActividad', 'number'),
  ]),
)

const impuestoACargo: SchemaNode = object('impuestoACargo', [
  scalar('impuestoAvisosTableros', 'number'),
  scalar('pagoUnidadesSectorFinanciero', 'number'),
  scalar('sobretasaBomberil', 'number'),
  scalar('idTipoJuegoPermitido', 'number'),
  scalar('impuestoJuegoPermitido', 'number'),
  scalar('sobretasaSeguridad', 'number'),
  scalar('estampillaSistematizacion', 'number'),
  scalar('totalImpuestoACargo', 'number'),
])

const ajusteDeclaracion: SchemaNode = object('ajusteDeclaracion', [
  scalar('valorExencionExoneracionImpuesto', 'number'),
  scalar('retencionesAFavor', 'number'),
  scalar('autoretencionesAFavor', 'number'),
  scalar('anticipoLiquidadoAnioAnterior', 'number'),
  scalar('anticipoAnioSiguiente', 'number'),
  scalar('idTipoSancion', 'number'),
  scalar('descripcionSancion', 'string'),
  scalar('valorSancion', 'number'),
  scalar('saldoFavorPeriodoAnterior', 'number'),
  scalar('saldoPagosRecibidos', 'number'),
  scalar('totalAjusteDeclaracion', 'number'),
])

const totalDeclaracion: SchemaNode = object('totalDeclaracion', [
  scalar('totalSaldoACargo', 'number'),
  scalar('totalSaldoAFavor', 'number'),
  scalar('descuentoProntoPago', 'number'),
  scalar('interesMora', 'number'),
  scalar('valorAporteVoluntario', 'number'),
  scalar('totalDeclaracion', 'number'),
])

const declarante: SchemaNode = object('declarante', [
  scalar('idTipoDocumento', 'number'),
  scalar('numeroDocumento', 'string'),
  scalar('nombreCompleto', 'string'),
])

const responsableLegal: SchemaNode = object('responsableLegal', [
  scalar('idTipoRepresentante', 'number'),
  scalar('idTipoDocumento', 'number'),
  scalar('numeroDocumento', 'string'),
  scalar('primerNombre', 'string'),
  scalar('segundoNombre', 'string'),
  scalar('primerApellido', 'string'),
  scalar('segundoApellido', 'string'),
  scalar('celular', 'string'),
  scalar('correoElectronico', 'string'),
  scalar('nroTarjetaProfesional', 'string'),
])

export const PAYLOAD_SCHEMA: SchemaNode = object('root', [
  scalar('idTipoDeclaracion', 'number'),
  hostScalar('numeroRadicado', 'number'),
  contribuyente,
  scalar('periodoAnio', 'number'),
  scalar('idPeriodoAnual', 'number'),
  baseGravable,
  actividades,
  scalar('generacionEnergiaKw', 'number'),
  scalar('impuestoLey56', 'number'),
  impuestoACargo,
  ajusteDeclaracion,
  totalDeclaracion,
  scalar('descripcionAporteVoluntario', 'string'),
  declarante,
  responsableLegal,
])

// SolicitudRitE del backend, el mismo para los tres tramites. archivosAdjuntos no esta: lo arma
// buildPayload con los campos archivo marcados como adjunto, como la lista de conceptos.
// idTipoSolicitud sale del formType (RIT_TIPO_SOLICITUD) y lo pone el aplicativo receptor.
export const RIT_PAYLOAD_SCHEMA: SchemaNode = object('root', [
  hostScalar('codigoMunicipio', 'string'),
  hostScalar('idTipoSolicitud', 'number'),
  scalar('idTipoDocumento', 'number'),
  scalar('numeroDocumento', 'string'),
  scalar('primerNombre', 'string'),
  scalar('segundoNombre', 'string'),
  scalar('primerApellido', 'string'),
  scalar('segundoApellido', 'string'),
  scalar('nombreCompleto', 'string'),
  scalar('idCiudad', 'number'),
  scalar('direccion', 'string'),
  scalar('correo', 'string'),
  scalar('telefono', 'string'),
  scalar('idActividadEconomica', 'number'),
  array(
    'establecimientosComercio',
    object('item', [
      scalar('nombreEstablecimiento', 'string'),
      scalar('matriculaMercantil', 'string'),
      scalar('direccionEstablecimiento', 'string'),
    ]),
  ),
  array(
    'responsablesLegales',
    object('item', [
      scalar('idTipoRepresentante', 'number'),
      scalar('idTipoDocumento', 'number'),
      scalar('numeroDocumento', 'string'),
      scalar('primerNombre', 'string'),
      scalar('segundoNombre', 'string'),
      scalar('primerApellido', 'string'),
      scalar('segundoApellido', 'string'),
      scalar('nombreCompleto', 'string'),
      scalar('telefono', 'string'),
      scalar('correo', 'string'),
    ]),
  ),
])

// El backend rechaza la solicitud sin al menos un item de este arreglo.
export const RIT_RESPONSABLES_ARRAY_PATH: string = 'responsablesLegales'

// Tramos que nunca son una ruta del contrato: escribir en "__proto__" contaminaria Object.prototype
// en el consumidor, que corre JSON ajeno.
export const RESERVED_PATH_KEYS: ReadonlySet<string> = new Set([
  '__proto__',
  'constructor',
  'prototype',
])
