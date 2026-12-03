import type { SchemaFieldProps } from '../../../../types'
import type { SchemaRowProps } from './SchemaRow.types'

// Igualdad superficial, como la que hace memo: las mismas claves con los mismos valores. Recorre
// las claves que haya, asi una prop nueva de SchemaField entra sola en la comparacion.
function sameFieldProps(previous: SchemaFieldProps, next: SchemaFieldProps): boolean {
  const keys = Object.keys(previous) as (keyof SchemaFieldProps)[]
  if (keys.length !== Object.keys(next).length) return false

  return keys.every((key) => Object.is(previous[key], next[key]))
}

// La fila se vuelve a dibujar solo si cambio la fila o lo que recibe alguno de sus campos.
export function sameRow(previous: SchemaRowProps, next: SchemaRowProps): boolean {
  if (previous.row !== next.row || previous.fields.length !== next.fields.length) return false

  return previous.fields.every((props, index) => sameFieldProps(props, next.fields[index]))
}
