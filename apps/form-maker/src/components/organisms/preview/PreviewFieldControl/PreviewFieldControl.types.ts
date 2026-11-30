import type { CatalogBank } from '../../../../types'
import type { ExportedField } from '../../../../types'
import type { PreviewErrorAttributes, PreviewFieldIds } from '../../../../types'
import type { RuntimeValues } from '../../../../types'

export interface PreviewFieldControlProps {
  field: ExportedField
  // Los arma PreviewField: unicos por repeticion del grupo.
  ids: PreviewFieldIds
  // aria-invalid y aria-describedby hacia el mensaje de error; vacio sin error a la vista.
  errorAttributes: PreviewErrorAttributes
  value: unknown
  disabled: boolean
  // Un calculado: se lee y se enfoca pero no se edita. Los de elegir opciones no tienen solo lectura
  // y quedan deshabilitados.
  readOnly: boolean
  invalid: boolean
  // Un catalogo con dependsOn se consulta con el valor del campo padre.
  scopeValues: RuntimeValues
  catalogBank: CatalogBank
  onChange: (value: unknown) => void
}
