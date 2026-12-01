export const CANAL = 'puente-local'

export const BASE_NOMBRE = 'autoliquidables-compartido'
export const BASE_VERSION = 1

export const ALMACEN_FORMULARIOS = 'formularios'
export const ALMACEN_MUNICIPIOS = 'municipios'
export const ALMACEN_DECLARACIONES = 'declaraciones'

// Avisa a las pestañas del origen del puente (el dashboard) que algo cambió. Solo llega a quien
// comparte origen con el puente: FormMaker y el consumidor no lo escuchan.
export const CANAL_CAMBIOS = 'autoliquidables-cambios'

export const URL_PUENTE_POR_DEFECTO = 'http://localhost:5173/puente.html'

export const TIEMPO_ESPERA_MS = 2500

// Tras un fallo no se vuelve a esperar el tiempo completo en cada llamada.
export const ENFRIAMIENTO_MS = 10_000

export const clavePublicacion = (codigoMunicipio: string, impuesto: string): string =>
  `${codigoMunicipio}:${impuesto}`
