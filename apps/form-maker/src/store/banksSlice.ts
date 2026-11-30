import type { StoreApi } from 'zustand'
import { loadCatalogBank, saveCatalogBank } from '../lib'
import { warnIfBankNotSaved } from '../lib'
import { loadMaxDates, saveMaxDates } from '../lib'
import { loadValores, saveValores } from '../lib'
import type { BanksSlice } from '../types'
import type { CatalogBank } from '../types'
import type { FormState } from '../types'
import type { StoredMaxDates } from '../types'
import type { StoredValores } from '../types'

// Los tres bancos del simulador: no tocan el lienzo ni entran al borrador o al export. Se mezclan
// con spread en formStore, asi que se leen con el mismo useFormStore. Cada accion guarda tambien en
// el almacenamiento local: sobreviven a descartar un borrador. Recibe solo set: ninguna accion lee
// el estado fuera de su callback.
// El store se crea al importar el modulo, antes de que el almacenamiento arranque: empieza vacio y
// hydrateBanks (que llama useLocalDbBoot al terminar el arranque) lo llena con lo guardado.
const EMPTY_MAX_DATES: StoredMaxDates = { source: 'default', custom: null }
const EMPTY_VALORES: StoredValores = { source: 'default', custom: null }

export function createBanksSlice(set: StoreApi<FormState>['setState']): BanksSlice {
  return {
    catalogBank: {},
    maxDates: EMPTY_MAX_DATES,
    valores: EMPTY_VALORES,
    hydrateBanks: () =>
      set({ catalogBank: loadCatalogBank(), maxDates: loadMaxDates(), valores: loadValores() }),
    setCatalogEntries: (catalogId, entries) =>
      set((state) => {
        const catalogBank: CatalogBank = {
          ...state.catalogBank,
          [catalogId]: { source: 'custom', entries },
        }
        void saveCatalogBank(catalogBank).then(warnIfBankNotSaved)

        return { catalogBank }
      }),
    // Cambiar de origen conserva lo cargado: volver no obliga a pegarlo de nuevo.
    setCatalogSource: (catalogId, source) =>
      set((state) => {
        const stored = state.catalogBank[catalogId]
        if (!stored) return state

        const catalogBank: CatalogBank = {
          ...state.catalogBank,
          [catalogId]: { ...stored, source },
        }
        void saveCatalogBank(catalogBank).then(warnIfBankNotSaved)

        return { catalogBank }
      }),
    clearCatalogEntries: (catalogId) =>
      set((state) => {
        const catalogBank: CatalogBank = { ...state.catalogBank }
        delete catalogBank[catalogId]
        void saveCatalogBank(catalogBank).then(warnIfBankNotSaved)

        return { catalogBank }
      }),
    // Cargar una tabla la deja en uso.
    setMaxDates: (fechas) =>
      set((state) => {
        const maxDates: StoredMaxDates =
          fechas === null
            ? { ...state.maxDates, source: 'default' }
            : { source: 'custom', custom: fechas }
        void saveMaxDates(maxDates).then(warnIfBankNotSaved)

        return { maxDates }
      }),
    // Vuelve a la generada sin tirar lo cargado.
    setMaxDatesSource: (source) =>
      set((state) => {
        const maxDates: StoredMaxDates = { ...state.maxDates, source }
        void saveMaxDates(maxDates).then(warnIfBankNotSaved)

        return { maxDates }
      }),
    // Cargar una tabla la deja en uso, como las fechas.
    setValores: (lista) =>
      set((state) => {
        const valores: StoredValores =
          lista === null
            ? { ...state.valores, source: 'default' }
            : { source: 'custom', custom: lista }
        void saveValores(valores).then(warnIfBankNotSaved)

        return { valores }
      }),
    setValoresSource: (source) =>
      set((state) => {
        const valores: StoredValores = { ...state.valores, source }
        void saveValores(valores).then(warnIfBankNotSaved)

        return { valores }
      }),
  }
}
