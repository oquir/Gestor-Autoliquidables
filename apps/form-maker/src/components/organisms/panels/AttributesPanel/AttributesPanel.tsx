import { MAX_PLACEHOLDER_LENGTH } from '../../../../constants/fieldPlaceholder'
import { RICH_TEXT_FIELD_TYPE } from '../../../../constants/fieldTypes'
import { GRID_BASE_COLUMNS } from '../../../../constants/grid'
import { isPhoneField } from '../../../../lib/fieldContact/fieldContact'
import { isDateFieldType } from '../../../../lib/fieldDate/fieldDate'
import {
  findLabelFor,
  isPresentationalField,
  labelTargetCandidates,
} from '../../../../lib/fieldKind/fieldKind'
import {
  allowsManualOptions,
  isOptionBasedField,
  supportsInlineOptions,
} from '../../../../lib/fieldOptions/fieldOptions'
import { supportsPlaceholder } from '../../../../lib/fieldPlaceholder/fieldPlaceholder'
import { supportsRounding } from '../../../../lib/fieldRounding/fieldRounding'
import { supportsSuggestions } from '../../../../lib/fieldSuggestions/fieldSuggestions'
import { supportsTooltip } from '../../../../lib/fieldTooltip/fieldTooltip'
import { SELECT_CLASSES } from '../../../../constants/uiClasses'
import { getFreeRuns, getMaxSpanAt, getValidStarts } from '../../../../lib/rowLayout/rowLayout'
import {
  findRowContainingField,
  getActiveRows,
  getAllFields,
  useFormStore,
} from '../../../../store/formStore'
import type { CanvasField } from '../../../../types/field'
import { InfoHint } from '../../../atoms/InfoHint/InfoHint'
import { Input } from '../../../atoms/Input/Input'
import { Label } from '../../../atoms/Label/Label'
import { ToggleSwitch } from '../../../atoms/ToggleSwitch/ToggleSwitch'
import { FieldIdentityCard } from '../../../molecules/FieldIdentityCard/FieldIdentityCard'
import { FieldNameInput } from '../../../molecules/FieldNameInput/FieldNameInput'
import { LabeledInput } from '../../../molecules/LabeledInput/LabeledInput'
import { LabeledRangeSlider } from '../../../molecules/LabeledRangeSlider/LabeledRangeSlider'
import { LabelTargetSelect } from '../../../molecules/LabelTargetSelect/LabelTargetSelect'
import { PanelSection } from '../../../molecules/PanelSection/PanelSection'
import { RichTextEditor } from '../../../molecules/RichTextEditor/RichTextEditor'
import { CatalogFillsEditor } from '../CatalogFillsEditor/CatalogFillsEditor'
import { DateOptionsEditor } from '../DateOptionsEditor/DateOptionsEditor'
import { FieldOptionsEditor } from '../FieldOptionsEditor/FieldOptionsEditor'
import { FieldTooltipEditor } from '../FieldTooltipEditor/FieldTooltipEditor'
import { FileOptionsEditor } from '../FileOptionsEditor/FileOptionsEditor'
import { NumberOptionsEditor } from '../NumberOptionsEditor/NumberOptionsEditor'
import { PhoneOptionsEditor } from '../PhoneOptionsEditor/PhoneOptionsEditor'
import { SuggestionsEditor } from '../SuggestionsEditor/SuggestionsEditor'
import {
  GENERAL_DESCRIPTION,
  LAYOUT_DESCRIPTION,
  OPTIONS_SOURCE_DESCRIPTION,
  PLACEHOLDER_DESCRIPTION,
  PLACEHOLDER_EXAMPLE,
  SOURCE_BADGE_CLASSES,
  SOURCE_LINK_CLASSES,
} from './AttributesPanel.constants'
import { MAX_PRESENTATIONAL_TEXT_LENGTH } from '../../../../constants'

export function AttributesPanel({ field }: { field: CanvasField }) {
  const updateField = useFormStore((state) => state.updateField)
  const setSidebarTab = useFormStore((state) => state.setSidebarTab)
  const setFieldLabelFor = useFormStore((state) => state.setFieldLabelFor)
  const setFieldContent = useFormStore((state) => state.setFieldContent)
  const setFieldInlineOptions = useFormStore((state) => state.setFieldInlineOptions)
  const setFieldPlaceholder = useFormStore((state) => state.setFieldPlaceholder)
  const activeRows = useFormStore(getActiveRows)
  const row = useFormStore((state) => findRowContainingField(state, field.id))
  const rowColumns = row?.columns ?? GRID_BASE_COLUMNS
  const freeRuns = row ? getFreeRuns(row.fields, row.columns, field.id) : []
  const maxSpan = row ? getMaxSpanAt(freeRuns, field.colStart) : rowColumns
  const validStarts: number[] = row ? getValidStarts(freeRuns, field.colSpan) : [field.colStart]
  const moveField = useFormStore((state) => state.moveField)
  const isOptionBased: boolean = isOptionBasedField(field.type)
  const canEditOptions: boolean = allowsManualOptions(field)
  const isPresentational: boolean = isPresentationalField(field.type)
  const isRichText: boolean = field.type === RICH_TEXT_FIELD_TYPE
  const linkedLabel = findLabelFor(getAllFields(activeRows), field.id)
  const labelFieldLabel: string = isRichText
    ? 'Nombre del bloque'
    : isPresentational
      ? 'Texto'
      : 'Etiqueta'

  return (
    <div className="flex flex-col gap-3">
      <FieldIdentityCard field={field} linkedLabel={linkedLabel} />

      <PanelSection title="General" description={GENERAL_DESCRIPTION}>
        <div className="flex flex-col gap-1">
          <LabeledInput
            id="field-label"
            label={labelFieldLabel}
            value={linkedLabel ? linkedLabel.label : field.label}
            disabled={linkedLabel !== null}
            maxLength={isPresentational ? MAX_PRESENTATIONAL_TEXT_LENGTH : undefined}
            onChange={(event) => updateField(field.id, { label: event.target.value })}
          />
          {linkedLabel && (
            <span className="text-[11px] text-fg-muted">
              La aporta la etiqueta ligada. Editála seleccionando ese campo en el lienzo.
            </span>
          )}
        </div>

        {supportsPlaceholder(field.type) && (
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="field-placeholder">Placeholder</Label>
              <InfoHint text={PLACEHOLDER_DESCRIPTION} label="Ayuda sobre Placeholder" />
            </div>
            <Input
              id="field-placeholder"
              value={field.placeholder ?? ''}
              maxLength={MAX_PLACEHOLDER_LENGTH}
              placeholder={PLACEHOLDER_EXAMPLE}
              onChange={(event) => setFieldPlaceholder(field.id, event.target.value)}
            />
          </div>
        )}

        {/* Keys distintas entre hermanos: con las dos en field.id, React dejaba el editor viejo
            huerfano en el DOM. */}
        {isRichText && (
          <RichTextEditor
            key={`content-${field.id}`}
            value={field.content}
            onChange={(content) => setFieldContent(field.id, content)}
          />
        )}

        {isPresentational && !isRichText && (
          <LabelTargetSelect
            value={field.labelFor}
            candidates={labelTargetCandidates(getAllFields(activeRows), field.id)}
            onChange={(targetFieldId) => setFieldLabelFor(field.id, targetFieldId)}
          />
        )}

        <FieldNameInput key={`name-${field.id}`} field={field} />
      </PanelSection>

      <PanelSection
        title="Diseño"
        description={LAYOUT_DESCRIPTION}
        aside={
          <span className="text-[11px] tabular-nums text-fg-muted">
            {field.colSpan} / {rowColumns} · desde col {field.colStart}
          </span>
        }
      >
        <LabeledRangeSlider
          id="field-colspan"
          label="Ancho en columnas"
          min={1}
          max={maxSpan}
          value={field.colSpan}
          onChange={(value) => updateField(field.id, { colSpan: value })}
          minLabel="1 col"
          maxLabel={`${maxSpan} col`}
        />

        <div className="flex flex-col gap-1">
          <Label htmlFor="field-colstart">Columna de inicio</Label>
          <select
            id="field-colstart"
            value={field.colStart}
            disabled={validStarts.length <= 1}
            onChange={(event) =>
              row &&
              moveField(field.id, row.id, {
                colStart: Number(event.target.value),
                colSpan: field.colSpan,
              })
            }
            className={`${SELECT_CLASSES} w-full disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {validStarts.map((start) => (
              <option key={start} value={start}>
                {field.colSpan > 1 ? `Col ${start} a ${start + field.colSpan - 1}` : `Col ${start}`}
              </option>
            ))}
          </select>
        </div>

        {supportsInlineOptions(field.type) && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-fg">Opciones en una línea</span>
              <ToggleSwitch
                checked={Boolean(field.inlineOptions)}
                onChange={(checked) => setFieldInlineOptions(field.id, checked)}
                label="Dibujar las opciones en una sola línea"
              />
            </div>
            <p className="text-[10px] text-fg-muted">
              Las pone una al lado de otra en vez de una debajo de otra, para que el renglón entre
              en un solo alto. Es solo presentación: no cambia el valor ni cuántas se pueden elegir.
            </p>
          </>
        )}
      </PanelSection>

      {canEditOptions && <FieldOptionsEditor field={field} />}

      {supportsSuggestions(field.type) && <SuggestionsEditor field={field} />}

      {isOptionBased && !canEditOptions && (
        <PanelSection
          title="Origen de opciones"
          description={OPTIONS_SOURCE_DESCRIPTION}
          aside={
            <span className={SOURCE_BADGE_CLASSES}>
              {field.dataSource ? 'Catálogo' : 'Base de datos'}
            </span>
          }
        >
          <p className="text-xs text-fg-muted">
            {field.dataSource ? (
              <>
                Las carga el aplicativo consultando el catálogo{' '}
                <code className="font-mono text-fg">{field.dataSource.catalog}</code>. Para
                definirlas a mano hay que quitar ese catálogo.
              </>
            ) : (
              'Las carga el aplicativo según la ruta mapeada. Si este campo no sale de un catálogo, marcálo como excluido del payload y vas a poder definirlas a mano.'
            )}
          </p>

          <button
            type="button"
            onClick={() => setSidebarTab('apiMapping')}
            className={SOURCE_LINK_CLASSES}
          >
            Ir a Mapeo API →
          </button>

          {field.dataSource && <CatalogFillsEditor field={field} />}
        </PanelSection>
      )}

      {field.type === 'file' && <FileOptionsEditor field={field} />}

      {supportsRounding(field.type) && <NumberOptionsEditor field={field} />}

      {isDateFieldType(field.type) && <DateOptionsEditor field={field} />}

      {isPhoneField(field.type) && <PhoneOptionsEditor field={field} />}

      {supportsTooltip(field.type) && <FieldTooltipEditor field={field} />}
    </div>
  )
}
