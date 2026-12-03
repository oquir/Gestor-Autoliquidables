import { fieldKey, isRequiredBySchema } from '../../../../lib/form-runtime'
import type {
  ExportedField,
  RuntimeScope,
  SchemaFieldProps,
  SchemaFormApi,
} from '../../../../types'

// Lo que un campo recibe, ya resuelto en su ambito. Se arma aca y no se le pasa el scope entero,
// que es nuevo en cada tecla: asi el memo de la fila y el del campo pueden quedarse quietos.
// Siempre con todas las claves, aunque valgan undefined: la comparacion de la fila las cuenta.
export function fieldPropsFor(
  field: ExportedField,
  scope: RuntimeScope,
  api: SchemaFormApi,
  groupId: string | undefined,
  itemIndex: number | undefined,
): SchemaFieldProps {
  const key: string = fieldKey(field.name, groupId, itemIndex)

  return {
    field,
    value: scope.values[field.name],
    visible: Boolean(scope.visible[field.name]),
    disabled: Boolean(scope.disabled[field.name]),
    computed: Boolean(scope.computed[field.name]),
    clamped: Boolean(scope.clamped[field.name]),
    required: isRequiredBySchema(field, scope.values),
    options: api.optionsFor(field, scope.values),
    externalLabel: api.model.externalLabels.get(field.name),
    linkedTooltip: field.labelFor ? api.model.fieldsByName.get(field.labelFor)?.tooltip : undefined,
    error: api.revealed[key] ? api.errors[key] : undefined,
    groupId,
    itemIndex,
    setValue: api.setValue,
  }
}
