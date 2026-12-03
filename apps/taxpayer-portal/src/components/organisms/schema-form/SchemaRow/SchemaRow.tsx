import { memo } from 'react'
import type { CSSProperties } from 'react'
import SchemaField from '../SchemaField'
import { sameRow } from './SchemaRow.utils'
import type { SchemaRowProps } from './SchemaRow.types'

// Una fila de la grilla del contrato: la fila declara columnas, el campo colStart/colSpan; sin
// leerlos se pierde la disposicion. Con memo campo por campo: mientras se escribe en una fila, las
// demas del paso ni se vuelven a armar (docs/Rendimiento.md).
const SchemaRow = ({ row, fields }: SchemaRowProps) => (
  <div
    className="grid items-start gap-x-4"
    style={
      {
        // gridTemplateColumns va al final para ganarle a un CSS libre del autor.
        ...row.styles,
        gridTemplateColumns: `repeat(${row.columns}, minmax(0, 1fr))`,
      } as CSSProperties
    }
  >
    {fields.map((props) => (
      <SchemaField key={props.field.fieldId} {...props} />
    ))}
  </div>
)

export default memo(SchemaRow, sameRow)
