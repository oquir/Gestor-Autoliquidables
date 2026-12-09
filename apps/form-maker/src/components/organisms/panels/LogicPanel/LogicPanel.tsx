import { useDependencyCandidates } from '../../../../hooks/useDependencyCandidates/useDependencyCandidates'
import { isPresentationalField } from '../../../../lib/fieldKind/fieldKind'
import { useFormStore } from '../../../../store/formStore'
import type { CanvasField } from '../../../../types/field'
import { ToggleSwitch } from '../../../atoms/ToggleSwitch/ToggleSwitch'
import { PanelSection } from '../../../molecules/PanelSection/PanelSection'
import { ConditionEditor } from '../ConditionEditor/ConditionEditor'
import { FieldRulesEditor } from '../FieldRulesEditor/FieldRulesEditor'
import { FieldScriptEditor } from '../FieldScriptEditor/FieldScriptEditor'
import {
  HINT_CLASSES,
  READ_ONLY_DESCRIPTION,
  FORCE_DISABLED_DESCRIPTION,
} from './LogicPanel.constants'

export function LogicPanel({ field }: { field: CanvasField }) {
  const updateField = useFormStore((state) => state.updateField)

  const otherFields: CanvasField[] = useDependencyCandidates(field.id)
  const isAlwaysDisabled = Boolean(field.alwaysDisabled)
  const isForceDisabled: boolean = isAlwaysDisabled && Boolean(field.forceDisabled)
  const isCalculated: boolean = field.type === 'calculated'

  // Un presentacional no tiene valor: se puede ocultar, pero no habilitar, calcular ni observar.
  if (isPresentationalField(field.type)) {
    return (
      <div className="flex flex-col gap-3">
        <ConditionEditor field={field} otherFields={otherFields} kind="visible" />
        <p className={HINT_CLASSES}>
          Este campo solo muestra contenido, así que no tiene habilitación condicional, cálculo ni
          reglas.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <PanelSection
        title="Solo lectura"
        description={READ_ONLY_DESCRIPTION}
        aside={
          <ToggleSwitch
            checked={isAlwaysDisabled}
            onChange={(checked) =>
              updateField(field.id, {
                alwaysDisabled: checked,
                forceDisabled: checked ? isForceDisabled : false,
              })
            }
            label="Dejar el campo siempre deshabilitado"
          />
        }
      />
      {isCalculated && (
        <PanelSection
          title="Deshabilitar campo"
          description={FORCE_DISABLED_DESCRIPTION}
          aside={
            <ToggleSwitch
              checked={isForceDisabled}
              disabled={!isAlwaysDisabled}
              onChange={(checked) => updateField(field.id, { forceDisabled: checked })}
              label="Deshabilitar el campo por completo"
            />
          }
        />
      )}

      <ConditionEditor field={field} otherFields={otherFields} kind="visible" />

      {!isAlwaysDisabled && (
        <ConditionEditor field={field} otherFields={otherFields} kind="enable" />
      )}

      <FieldScriptEditor field={field} candidates={otherFields} />

      <FieldRulesEditor field={field} candidates={otherFields} />
    </div>
  )
}
