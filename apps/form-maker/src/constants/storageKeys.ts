// Claves del almacenamiento local. Prefijo del nombre viejo (Form Orchestrator) a proposito:
// cambiarlo perderia lo ya guardado. Viven aqui y no en cada lib porque lib/localDb (bundle
// inicial) tiene que conocerlas todas para la copia unica desde localStorage, y lib/pdfDesignBank
// esta detras del lazy.

import type { RitFormType } from '../types/setup'

export const DRAFT_KEY: string = 'form-orchestrator-draft'

// Los tramites del RIT que no estan abiertos: al cambiar de tramite el abierto se aparta aqui y el
// otro sale de su clave. El abierto sigue en DRAFT_KEY como cualquier formulario.
export const RIT_DRAFT_KEYS: Record<RitFormType, string> = {
  rit_inscripcion: 'form-orchestrator-draft-rit_inscripcion',
  rit_actualizacion: 'form-orchestrator-draft-rit_actualizacion',
  rit_cancelacion: 'form-orchestrator-draft-rit_cancelacion',
}

// Una llave por impuesto, aparte del borrador: el PDF nunca entra al borrador ni al export.
export const PDF_DESIGN_KEY_PREFIX: string = 'form-orchestrator-pdf-'

// Los tres bancos del simulador, cada uno en su clave: no entran al borrador ni al export.
export const CATALOG_BANK_KEY: string = 'form-orchestrator-catalogs'
export const MAX_DATES_KEY: string = 'form-orchestrator-fechas'
export const VALORES_KEY: string = 'form-orchestrator-valores'

// Las dos preferencias se quedan en localStorage a proposito: son una palabra cada una y se leen
// de forma sincrona al crear el store, antes de pintar. En IndexedDB (async) habria un destello
// claro/oscuro al arrancar. Nunca se copian a IndexedDB.
export const THEME_STORAGE_KEY: string = 'form-orchestrator-theme'
// Aparte del borrador, como el tema: es preferencia del equipo, no del formulario.
export const PERFORMANCE_STORAGE_KEY: string = 'form-orchestrator-performance'

// Las claves fijas que pasan de localStorage a IndexedDB (mas las de PDF_DESIGN_KEY_PREFIX).
export const LEGACY_STORAGE_KEYS: string[] = [
  DRAFT_KEY,
  CATALOG_BANK_KEY,
  MAX_DATES_KEY,
  VALORES_KEY,
]
