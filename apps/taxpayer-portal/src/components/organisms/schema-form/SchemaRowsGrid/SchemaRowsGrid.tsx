import SchemaRow from '../SchemaRow'
import { fieldPropsFor } from './SchemaRowsGrid.utils'
import type { SchemaRowsGridProps } from './SchemaRowsGrid.types'

// Las filas de un paso o de una repeticion del grupo. Cada campo recibe lo suyo ya resuelto y no el
// scope: asi, mientras se escribe, solo se vuelve a armar la fila del campo que cambio.
const SchemaRowsGrid = ({ rows, scope, api, groupId, itemIndex }: SchemaRowsGridProps) => (
  <div className="flex flex-col gap-2">
    {rows.map((row) => {
      // Una fila sin campos visibles seguiria contando como hijo del flex y dejaria su gap.
      if (!row.fields.some((field) => scope.visible[field.name])) return null

      return (
        <SchemaRow
          key={row.rowId}
          row={row}
          fields={row.fields.map((field) => fieldPropsFor(field, scope, api, groupId, itemIndex))}
        />
      )
    })}
  </div>
)

export default SchemaRowsGrid
