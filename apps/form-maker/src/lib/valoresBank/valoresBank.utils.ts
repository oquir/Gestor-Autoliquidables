// Gemelo del findArray de catalogBank a proposito: los .utils son privados de su carpeta. Busca el
// primer arreglo ({data} o {result}).
export function findArray(parsed: unknown): unknown[] | null {
  if (Array.isArray(parsed)) return parsed
  if (typeof parsed !== 'object' || parsed === null) return null

  for (const value of Object.values(parsed)) {
    if (Array.isArray(value)) return value
  }

  return null
}

// Numero o texto; null descarta la fila. Lectura directa primero: quitar separadores antes
// convertiria "52374.00" en 5237400, salvo cuando es un unico separador de miles ("49.799").
export function leerNumero(item: unknown, key: string): number | null {
  if (typeof item !== 'object' || item === null) return null

  const value: unknown = (item as Record<string, unknown>)[key]
  if (value === undefined || value === null || value === '') return null

  if (typeof value === 'string') {
    const trimmed = value.trim()
    // Un solo punto seguido de 3 digitos (ej. "49.799") se trata como miles,
    // excluyendo "0.xxx" para no romper decimales reales menores a 1.
    if (/^-?\d{1,3}\.\d{3}$/.test(trimmed) && !/^-?0\./.test(trimmed)) {
      const sinMiles = Number(trimmed.replace('.', ''))
      return Number.isFinite(sinMiles) ? sinMiles : null
    }
  }

  const directo: number = Number(value)
  if (Number.isFinite(directo)) return directo

  // Las dos convenciones de agrupado; son pesos enteros, sin decimales que proteger.
  const limpio: number = Number(String(value).replace(/[.,\s]/g, ''))

  return Number.isFinite(limpio) ? limpio : null
}
