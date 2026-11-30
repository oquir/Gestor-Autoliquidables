import { CATALOG_BANK_KEY } from '../../constants/storageKeys'
import type {
  CatalogBank,
  CatalogEntry,
  CatalogParseResult,
  CatalogPasteKeys,
  StoredCatalog,
} from '../../types/catalog'
import type { LocalWriteResult } from '../../types/localDb'
import { readLocal, writeLocal } from '../localDb'
import { catalogBankSchema } from './catalogBank.schema'
import { findArray, readKey } from './catalogBank.utils'

// Sincrono, del espejo de lib/localDb: el almacenamiento tiene que haber arrancado.
export function loadCatalogBank(): CatalogBank {
  const stored: unknown = readLocal(CATALOG_BANK_KEY)
  if (stored === undefined) return {}

  const parsed = catalogBankSchema.safeParse(stored)

  return parsed.success ? parsed.data : {}
}

export function saveCatalogBank(bank: CatalogBank): Promise<LocalWriteResult> {
  return writeLocal(CATALOG_BANK_KEY, bank)
}

// Un catalogo en "default", o cargado pero vacio, se comporta como si no estuviera.
export function usesCustomCatalog(bank: CatalogBank, catalogId: string): boolean {
  const stored: StoredCatalog | undefined = bank[catalogId]

  return stored !== undefined && stored.source === 'custom' && stored.entries.length > 0
}

export function catalogEntriesFor(
  bank: CatalogBank,
  catalogId: string,
  parentId?: string,
): CatalogEntry[] {
  const entries: CatalogEntry[] = bank[catalogId]?.entries ?? []
  if (parentId === undefined) return entries

  return entries.filter((entry) => entry.parentId === parentId)
}

// Respuesta cruda de un endpoint a opciones: para 1.100 municipios pegar el JSON es la unica via
// sensata.
export function parseCatalogPaste(raw: string, keys: CatalogPasteKeys): CatalogParseResult {
  if (raw.trim() === '') return { entries: [], error: 'Pegá la respuesta del endpoint.' }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { entries: [], error: 'No es JSON válido.' }
  }

  const items: unknown[] | null = findArray(parsed)
  if (!items) return { entries: [], error: 'No encontré ninguna lista dentro del JSON.' }

  // Id repetido: queda la primera fila (una key repetida deja opciones fantasma). Casi siempre es
  // la columna del id mal elegida.
  const entries: CatalogEntry[] = []
  const seenIds = new Set<string>()
  for (const item of items) {
    const id: string | undefined = readKey(item, keys.id)
    if (id === undefined || seenIds.has(id)) continue
    seenIds.add(id)

    const parentId: string | undefined = keys.parent ? readKey(item, keys.parent) : undefined
    const code: string | undefined = keys.code ? readKey(item, keys.code) : undefined
    // Una tarifa no numerica se descarta en vez de viajar como NaN.
    const tarifa: number | undefined = keys.tarifa
      ? toTarifa(readKey(item, keys.tarifa))
      : undefined

    entries.push({
      id,
      label: readKey(item, keys.label) ?? id,
      ...(parentId ? { parentId } : {}),
      ...(code ? { code } : {}),
      ...(tarifa !== undefined ? { tarifa } : {}),
    })
  }

  if (entries.length === 0) {
    return { entries: [], error: `Ningún elemento traía el campo “${keys.id}”.` }
  }

  return { entries, error: null }
}

function toTarifa(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined

  // Coma decimal: los volcados de tarifas vienen con punto, pero el que pega puede traer otra cosa.
  const parsed: number = Number(raw.replace(',', '.'))

  return Number.isFinite(parsed) ? parsed : undefined
}
