import { escucharCambios } from '@autoliquidables/puente-local'
import type { FormularioPublicado, MunicipioPuente } from '@autoliquidables/puente-local'
import { crearAlmacen } from '@autoliquidables/puente-local/anfitrion'
import { useEffect, useState } from 'react'
import { TAXPAYER_PORTAL_URL, FORM_BUILDER_URL } from '../constants'
import type { Municipality, Tax } from '../types'

/**
 * El dashboard es el dueño de la base compartida con FormMaker y el consumidor (packages/puente-local):
 * aquí la abre directo, sin mensajes, porque `puente.html` es de su mismo origen. Lo que FormMaker
 * publica y lo que el contribuyente envía queda en ella.
 */
const almacen = crearAlmacen()

/** El impuesto como lo llama FormMaker (`projectMeta.formType`), que es la mitad de la clave de lo publicado. */
export const IMPUESTO_DEL_FORMULARIO: Record<Tax, string> = {
  ica: 'industria_comercio',
  reteica: 'retencion_industria_comercio',
  selfWithholding: 'autorretencion',
}

/** Solo el ICA tiene consumidor: la ReteICA y la AutoReteICA todavía se declaran fuera del monorepo. */
export const TIENE_CONSUMIDOR: Record<Tax, boolean> = {
  ica: true,
  reteica: false,
  selfWithholding: false,
}

export const claveFormulario = (daneCode: string, tax: Tax): string =>
  `${daneCode}:${IMPUESTO_DEL_FORMULARIO[tax]}`

/** FormMaker, ya con el municipio (y el impuesto, que usa su diseñador de PDF). */
export function formBuilderUrl(daneCode: string, tax: Tax): string {
  const params = new URLSearchParams({
    municipio: daneCode,
    impuesto: IMPUESTO_DEL_FORMULARIO[tax],
  })

  return `${FORM_BUILDER_URL}/?${params.toString()}`
}

/** La declaración del contribuyente de ese municipio, con su formulario publicado. */
export const declarationUrl = (daneCode: string): string =>
  `${TAXPAYER_PORTAL_URL}/ICA?c=${encodeURIComponent(daneCode)}`

const fechaPublicacion = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export const formatPublished = (iso: string): string => fechaPublicacion.format(new Date(iso))

/** Lo que el consumidor necesita de un municipio para resolverlo por `?c=`. Solo los activos. */
export const toBridgeMunicipalities = (municipalities: Municipality[]): MunicipioPuente[] =>
  municipalities
    .filter((m) => m.isActive)
    .map((m) => ({ daneCode: m.daneCode, name: m.name, department: m.department, color: m.color }))

interface MunicipalitiesStore {
  getState: () => { municipalities: Municipality[] }
  subscribe: (
    listener: (
      state: { municipalities: Municipality[] },
      prev: { municipalities: Municipality[] },
    ) => void,
  ) => () => void
}

/**
 * Mantiene los municipios del dashboard en la base compartida: al arrancar y cada vez que cambian la
 * lista, un nombre, un color o si están activos. Sin esto el consumidor no sabría de un municipio
 * nuevo. Recibe el store y no lo importa: el store ya importa de lib y sería un ciclo.
 */
export function startMunicipalitySync(store: MunicipalitiesStore): () => void {
  const sync = (municipalities: Municipality[]): void => {
    almacen.guardarMunicipios(toBridgeMunicipalities(municipalities)).catch((error: unknown) => {
      console.error('No se pudieron guardar los municipios en el puente local:', error)
    })
  }

  sync(store.getState().municipalities)

  return store.subscribe((state, prev) => {
    if (state.municipalities !== prev.municipalities) sync(state.municipalities)
  })
}

/**
 * Lo que FormMaker publicó, por clave `${daneCode}:${impuesto}`; `null` mientras carga. Se actualiza
 * solo cuando otra pestaña publica (BroadcastChannel del origen del puente).
 */
export function usePublishedForms(): Map<string, FormularioPublicado> | null {
  const [published, setPublished] = useState<Map<string, FormularioPublicado> | null>(null)

  useEffect(() => {
    let alive = true
    const load = (): void => {
      void almacen.listarFormularios().then((forms) => {
        if (alive) setPublished(new Map(forms.map((form) => [form.clave, form])))
      })
    }

    load()
    const stop = escucharCambios(load)

    return () => {
      alive = false
      stop()
    }
  }, [])

  return published
}
