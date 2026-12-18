import type { CSSProperties } from 'react'
import { PREVIEW_FIELD_STACK_CLASSES } from '../../../../constants'
import { affixOf } from '../../../../lib/fieldAffix/fieldAffix'
import { isPresentationalField } from '../../../../lib/fieldKind/fieldKind'
import { isSimulatedCatalog } from '../../../../lib/mockCatalog/mockCatalog'
import { isRequiredBySchema } from '../../../../lib/runtimeValidation/runtimeValidation.utils'
import type { PreviewFieldIds } from '../../../../types'
import { PreviewTooltip } from '../../../molecules/PreviewTooltip/PreviewTooltip'
import { PreviewFieldControl } from '../PreviewFieldControl/PreviewFieldControl'
import {
  HIDDEN_INSPECT_CLASSES,
  INSPECT_BADGE_CLASSES,
  INSPECT_HIDDEN_BADGE_CLASSES,
  INSPECT_NAME_CLASSES,
  INSPECT_TAG_CLASSES,
  LABEL_CLASSES,
} from './PreviewField.constants'
import type { InspectionTagProps, PreviewFieldProps } from './PreviewField.types'
import { errorAttributes, isOptionGroup, previewFieldIds } from './PreviewField.utils'

export function PreviewField({
  field,
  scope,
  catalogBank,
  externalLabel,
  linkedTooltip,
  error,
  itemIndex,
  onChange,
  inspect = false,
}: PreviewFieldProps) {
  const hidden: boolean = !scope.visible[field.name]
  // Apagada, un campo oculto no se dibuja. Prendida se dibuja atenuado y bloqueado: es solo inspeccion
  if (hidden && !inspect) return null

  const ids: PreviewFieldIds = previewFieldIds(field.name, itemIndex)

  // Los estilos llegan resueltos desde el export; la posicion en el grid va al final para ganarle
  // al CSS libre.
  const style: CSSProperties = {
    ...(field.styles as CSSProperties),
    gridColumn: `${field.colStart} / span ${field.colSpan}`,
    gridRow: 1,
  }

  if (field.type === 'label') {
    // Lleva el id de la etiqueta del campo al que nombra: asi un grupo de opciones con etiqueta
    // externa tambien queda nombrado (aria-labelledby).
    const target: PreviewFieldIds | undefined = field.labelFor
      ? previewFieldIds(field.labelFor, itemIndex)
      : undefined

    return (
      <div
        style={style}
        className={`flex min-w-0 gap-1 self-end pb-1.5 ${PREVIEW_FIELD_STACK_CLASSES} ${inspect ? 'flex-col items-start' : 'items-center'} ${hidden ? HIDDEN_INSPECT_CLASSES : ''}`}
      >
        {inspect && <InspectionTag field={field} scope={scope} />}
        <label id={target?.label} htmlFor={target?.input} className="text-sm font-medium text-fg">
          {field.label}
        </label>
        {linkedTooltip && <PreviewTooltip tooltip={linkedTooltip} label={field.label} />}
      </div>
    )
  }

  if (isPresentationalField(field.type)) {
    return (
      <div
        style={style}
        className={`min-w-0 ${PREVIEW_FIELD_STACK_CLASSES} ${inspect ? 'flex flex-col gap-1' : ''} ${hidden ? HIDDEN_INSPECT_CLASSES : ''}`}
      >
        {inspect && <InspectionTag field={field} scope={scope} />}
        <PreviewFieldControl
          field={field}
          ids={ids}
          errorAttributes={{}}
          value={undefined}
          disabled
          readOnly={false}
          invalid={false}
          scopeValues={scope.values}
          catalogBank={catalogBank}
          onChange={onChange}
        />
      </div>
    )
  }

  const computed: boolean = Boolean(scope.computed[field.name])
  // Un calculado, o uno bloqueado siempre (los que llena el catalogo: codigo, tarifa), se lee y no
  // se edita: solo lectura y no deshabilitado, asi el teclado y el lector llegan a su valor.
  // Deshabilitado queda lo que una condicion (enableWhen) apaga.
  const locked: boolean = computed || Boolean(field.alwaysDisabled)
  // forceDisabled (solo se exporta con alwaysDisabled) cambia la naturaleza: el control se
  // deshabilita entero y deja de ser solo lectura, igual que en el consumidor.
  const forceDisabled: boolean = locked && Boolean(field.forceDisabled)
  const readOnly: boolean = locked && !forceDisabled
  const disabled: boolean =
    forceDisabled || (scope.disabled[field.name] && !readOnly) || (inspect && hidden)
  // $, X1000, kW: se ven dentro de la caja, pero sin esto el lector no los dice.
  const affixes: string = [affixOf(field, 'prefix'), affixOf(field, 'suffix')]
    .filter((affix) => affix !== undefined)
    .join(' ')
  const showLabel: boolean = externalLabel === undefined
  const required: boolean = isRequiredBySchema(field, scope.values)
  const labelContent = (
    <>
      {field.label}
      {affixes && <span className="sr-only">, en {affixes}</span>}
      {required && (
        <>
          {/* El asterisco es para la vista; el lector lee la palabra. */}
          <span aria-hidden="true" className="ml-0.5 text-danger">
            *
          </span>
          <span className="sr-only"> (obligatorio)</span>
        </>
      )}
    </>
  )

  return (
    <div
      style={style}
      className={`flex min-w-0 flex-col gap-1 ${PREVIEW_FIELD_STACK_CLASSES} ${hidden ? HIDDEN_INSPECT_CLASSES : ''}`}
    >
      {inspect && <InspectionTag field={field} scope={scope} />}
      {showLabel && (
        <div className="flex items-center gap-1">
          {/* Un grupo de opciones no tiene control al que apunte un <label for>: lo nombra por id. */}
          {isOptionGroup(field.type) ? (
            <span id={ids.label} className={LABEL_CLASSES}>
              {labelContent}
            </span>
          ) : (
            <label id={ids.label} htmlFor={ids.input} className={LABEL_CLASSES}>
              {labelContent}
            </label>
          )}
          {field.tooltip && <PreviewTooltip tooltip={field.tooltip} label={field.label} />}
        </div>
      )}

      <PreviewFieldControl
        field={field}
        ids={ids}
        errorAttributes={errorAttributes(ids, error)}
        value={scope.values[field.name]}
        disabled={disabled}
        readOnly={readOnly}
        invalid={Boolean(error)}
        scopeValues={scope.values}
        catalogBank={catalogBank}
        onChange={onChange}
      />

      <div className="flex flex-wrap items-center gap-2">
        {error && (
          <span id={ids.error} className="inline-block animate-shake text-[11px] text-danger">
            {error}
          </span>
        )}
        {computed && <span className="text-[11px] text-fg-subtle">Calculado</span>}
        {scope.clamped[field.name] && (
          <span className="text-[11px] text-fg-subtle">
            El cálculo dio negativo y se recortó a 0
          </span>
        )}
        {isSimulatedCatalog(field, catalogBank) && (
          <span className="text-[11px] text-fg-subtle">Catálogo simulado</span>
        )}
      </div>
    </div>
  )
}

// Nombre tecnico y estado del campo, para la capa de inspeccion del simulador
function InspectionTag({ field, scope }: InspectionTagProps) {
  const badges: { label: string; classes: string }[] = []

  if (scope.computed[field.name]) {
    badges.push({ label: 'calculado', classes: INSPECT_BADGE_CLASSES })
  }
  if ((field.logic.rules?.length ?? 0) > 0) {
    badges.push({ label: 'con reglas', classes: INSPECT_BADGE_CLASSES })
  }
  if (scope.disabled[field.name]) {
    badges.push({ label: 'deshabilitado', classes: INSPECT_BADGE_CLASSES })
  }
  if (!scope.visible[field.name]) {
    badges.push({ label: 'oculto', classes: INSPECT_HIDDEN_BADGE_CLASSES })
  }

  return (
    <span className={INSPECT_TAG_CLASSES}>
      <span className={INSPECT_NAME_CLASSES}>{field.name}</span>
      {badges.map((badge) => (
        <span key={badge.label} className={badge.classes}>
          {badge.label}
        </span>
      ))}
    </span>
  )
}
