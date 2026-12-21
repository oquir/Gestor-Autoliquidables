// Claves del almacenamiento local. Viven aqui y no en cada lib porque lib/localDb (bundle
// inicial) tiene que conocerlas todas para la copia unica desde localStorage, y lib/pdfDesignBank
// esta detras del lazy.

export const DRAFT_KEY: string = 'formmaker-draft'

// Una llave por impuesto, aparte del borrador: el PDF nunca entra al borrador ni al export.
export const PDF_DESIGN_KEY_PREFIX: string = 'formmaker-pdf-'

// Los tres bancos del simulador, cada uno en su clave: no entran al borrador ni al export.
export const CATALOG_BANK_KEY: string = 'formmaker-catalogs'
export const MAX_DATES_KEY: string = 'formmaker-fechas'
export const VALORES_KEY: string = 'formmaker-valores'

// Las dos preferencias se quedan en localStorage a proposito: son una palabra cada una y se leen
// de forma sincrona al crear el store, antes de pintar. En IndexedDB (async) habria un destello
// claro/oscuro al arrancar. Nunca se copian a IndexedDB.
export const THEME_STORAGE_KEY: string = 'formmaker-theme'
// Aparte del borrador, como el tema: es preferencia del equipo, no del formulario.
export const PERFORMANCE_STORAGE_KEY: string = 'formmaker-performance'

// Las claves fijas que pasan de localStorage a IndexedDB (mas las de PDF_DESIGN_KEY_PREFIX).
export const LEGACY_STORAGE_KEYS: string[] = [
  DRAFT_KEY,
  CATALOG_BANK_KEY,
  MAX_DATES_KEY,
  VALORES_KEY,
]

// Prefijo de las claves de antes del cambio de nombre. Lo que siga con el se renombra al arrancar
// (lib/localDb/localDb.rename): asi no se pierde lo ya guardado.
export const OLD_KEY_PREFIX: string = 'form-orchestrator-'
export const KEY_PREFIX: string = 'formmaker-'
