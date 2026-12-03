import { memo } from 'react'
import type { CSSProperties } from 'react'
import { isPresentationalField } from '../../../../lib/form-runtime'
import { errorAttributes, isOptionGroup, schemaFieldIds } from './SchemaField.utils'
import type { SchemaFieldIds, SchemaFieldProps } from '../../../../types'
import FieldTooltip from '../../../molecules/FieldTooltip'
import SchemaFieldControl from '../SchemaFieldControl'
import SchemaFieldLabel from '../SchemaFieldLabel'

// Con memo y props sueltas: al escribir se redibuja el campo que cambio y no todo el paso, que en
// un PC lento hacia salir las letras a tirones (docs/Rendimiento.md).
const SchemaField = ({
  field,
  value,
  visible,
  disabled: disabledByCondition,
  computed,
  clamped,
  required,
  options,
  externalLabel,
  linkedTooltip,
  error,
  groupId,
  itemIndex,
  setValue,
}: SchemaFieldProps) => {
  // Precedencia del contrato: si visibleWhen da falso el campo no se dibuja NI se valida.
  if (!visible) return null

  const ids: SchemaFieldIds = schemaFieldIds(field.name, itemIndex)
  const onChange = (next: unknown) => setValue(field.name, next, groupId, itemIndex)

  // Los estilos ya llegan resueltos a CSS plano; la posicion en la grilla va al final para ganarles.
  const style: CSSProperties = {
    ...(field.styles as CSSProperties),
    gridColumn: `${field.colStart} / span ${field.colSpan}`,
  }

  // Una etiqueta externa lleva el id de la etiqueta del campo al que nombra: asi pulsarla enfoca el
  // input, y un grupo de opciones con etiqueta externa tambien queda nombrado (aria-labelledby).
  if (field.type === 'label') {
    const target: SchemaFieldIds | undefined = field.labelFor
      ? schemaFieldIds(field.labelFor, itemIndex)
      : undefined

    return (
      <div style={style} className="flex min-w-0 items-center gap-1 self-end pb-2">
        <label id={target?.label} htmlFor={target?.input} className="text-sm text-slate-700">
          {field.label}
        </label>
        {linkedTooltip && <FieldTooltip tooltip={linkedTooltip} label={field.label} />}
      </div>
    )
  }

  if (isPresentationalField(field.type)) {
    return (
      <div style={style} className="min-w-0">
        <SchemaFieldControl
          field={field}
          ids={ids}
          errorAttributes={{}}
          value={undefined}
          options={options}
          disabled
          readOnly={false}
          invalid={false}
          onChange={onChange}
        />
      </div>
    )
  }

  // Un calculado, o uno bloqueado siempre (los que llena el catalogo: codigo, tarifa), se lee y no
  // se edita: solo lectura y no deshabilitado, asi el teclado y el lector llegan a su valor.
  // Deshabilitado queda lo que una condicion (enableWhen) apaga.
  const locked: boolean = computed || Boolean(field.alwaysDisabled)
  // forceDisabled (solo viaja con alwaysDisabled) invierte el trato: el control se apaga entero,
  // no se puede ni enfocar, y el cursor del hover dice que esta bloqueado.
  const forceDisabled: boolean = locked && Boolean(field.forceDisabled)
  const readOnly: boolean = locked && !forceDisabled
  const disabled: boolean = forceDisabled || (disabledByCondition && !readOnly)

  return (
    <div style={style} className="flex min-w-0 flex-col">
      {/* Si una etiqueta externa apunta aca, el campo no dibuja la suya. */}
      {externalLabel === undefined && (
        <SchemaFieldLabel
          field={field}
          labelId={ids.label}
          inputId={ids.input}
          optionGroup={isOptionGroup(field.type)}
          required={required}
        />
      )}

      <SchemaFieldControl
        field={field}
        ids={ids}
        errorAttributes={errorAttributes(ids, error)}
        value={value}
        options={options}
        disabled={disabled}
        readOnly={readOnly}
        invalid={Boolean(error)}
        onChange={onChange}
      />

      <p
        id={error ? ids.error : undefined}
        role={error ? 'alert' : undefined}
        className={`min-h-[1.25rem] text-xs ${error ? 'font-medium text-rose-600' : 'text-slate-500'}`}
      >
        {error ?? (clamped ? 'El cálculo dio negativo y se recortó a 0' : ' ')}
      </p>
    </div>
  )
}

export default memo(SchemaField)
