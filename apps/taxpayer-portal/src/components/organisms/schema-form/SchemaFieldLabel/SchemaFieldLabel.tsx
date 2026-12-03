import { memo } from 'react'
import { affixOf } from '../../../../lib/form-runtime'
import FieldTooltip from '../../../molecules/FieldTooltip'
import { LABEL_CLASSES } from './SchemaFieldLabel.constants'
import type { SchemaFieldLabelProps } from './SchemaFieldLabel.types'

// La etiqueta de un campo con su asterisco, sus unidades para el lector y su ayuda. Aparte y con
// memo: al escribir cambia el valor del campo y no su etiqueta, asi que no se vuelve a armar con
// cada tecla (docs/Rendimiento.md).
const SchemaFieldLabel = ({
  field,
  labelId,
  inputId,
  optionGroup,
  required,
}: SchemaFieldLabelProps) => {
  // $, X1000, kW: se ven dentro de la caja, pero sin esto el lector no los dice.
  const affixes: string = [affixOf(field, 'prefix'), affixOf(field, 'suffix')]
    .filter((affix) => affix !== undefined)
    .join(' ')
  const content = (
    <>
      {field.label}
      {affixes && <span className="sr-only">, en {affixes}</span>}
      {required && (
        <>
          {/* El asterisco es para la vista; el lector lee la palabra. */}
          <span aria-hidden="true" className="ml-0.5 align-middle text-rose-600">
            *
          </span>
          <span className="sr-only"> (obligatorio)</span>
        </>
      )}
    </>
  )

  return (
    <div className="mb-1.5 flex items-center gap-1">
      {optionGroup ? (
        <span id={labelId} className={LABEL_CLASSES}>
          {content}
        </span>
      ) : (
        <label id={labelId} htmlFor={inputId} className={LABEL_CLASSES}>
          {content}
        </label>
      )}
      {field.tooltip && <FieldTooltip tooltip={field.tooltip} label={field.label} />}
    </div>
  )
}

export default memo(SchemaFieldLabel)
