import type { CSSProperties } from 'react';
import {
    affixOf,
    dateFormatOf,
    dateInputMax,
    fillsColumn,
    includesTime,
    isDateRangeField,
    maxLengthOf,
    placeholderOf,
    showsOptionsInline,
} from '@shared/lib/form-runtime';
import inputClasses from '@shared/lib/inputClasses';
import { useThemeContext } from '@shared/providers/theme';
import AffixFrame from './AffixFrame/AffixFrame';
import DateInput from './DateInput/DateInput';
import DateRangeInput from './DateRangeInput/DateRangeInput';
import DatalistInput from './DatalistInput/DatalistInput';
import NumberInput from './NumberInput';
import RichTextView from './RichTextView';
import SearchSelect from './SearchSelect/SearchSelect';
import {
    CHIP_BASE_CLASSES,
    INLINE_OPTIONS_CLASSES,
    OPTION_ROW_CLASSES,
    READONLY_CLASSES,
    STACKED_OPTIONS_CLASSES,
} from './SchemaFieldControl.constants';
import type { SchemaFieldControlProps } from './SchemaFieldControl.types';
import { toggleInList, toInputValue, toSelectedList } from './SchemaFieldControl.utils';

// Un control por tipo de campo, {value, onChange} sobre la bolsa plana del runtime (no react-hook-form); el color del municipio entra por variables CSS.
const SchemaFieldControl = ({
    field,
    ids,
    errorAttributes,
    value,
    options,
    disabled,
    readOnly,
    invalid,
    onChange,
}: SchemaFieldControlProps) => {
    const { colors } = useThemeContext();
    const controlClasses: string = `${inputClasses(invalid)} ${READONLY_CLASSES}`;
    const inputId: string = ids.input;
    const placeholder: string | undefined = placeholderOf(field);

    const paleta = {
        '--campo-base': colors.base,
        '--campo-light': colors.light,
    } as CSSProperties;

    switch (field.type) {
        case 'rich_text':
            return <RichTextView content={field.content} />;

        // Una etiqueta externa no dibuja control: la dibuja SchemaField.
        case 'label':
            return null;

        case 'textarea':
            return (
                <textarea
                    id={inputId}
                    {...errorAttributes}
                    rows={3}
                    maxLength={maxLengthOf(field)}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    value={toInputValue(value)}
                    onChange={(event) => onChange(event.target.value)}
                    className={controlClasses}
                />
            );

        // Redondeo y formato se aplican al SALIR del campo, nunca mientras se escribe.
        case 'number':
        case 'calculated': {
            const prefix: string | undefined = affixOf(field, 'prefix');
            const suffix: string | undefined = affixOf(field, 'suffix');
            const numberInput = (className: string) => (
                <NumberInput
                    field={field}
                    value={value}
                    disabled={disabled}
                    readOnly={readOnly}
                    inputId={inputId}
                    errorAttributes={errorAttributes}
                    placeholder={placeholder}
                    className={className}
                    onChange={onChange}
                />
            );

            // Sin afijos, el input de siempre.
            return prefix || suffix ? (
                <AffixFrame prefix={prefix} suffix={suffix} invalid={invalid}>
                    {numberInput}
                </AffixFrame>
            ) : (
                numberInput(controlClasses)
            );
        }

        // El valor es lo escrito, se elija una sugerencia o no.
        case 'datalist':
            return (
                <DatalistInput
                    inputId={inputId}
                    errorAttributes={errorAttributes}
                    suggestions={field.suggestions ?? []}
                    value={toInputValue(value)}
                    placeholder={placeholder}
                    maxLength={maxLengthOf(field)}
                    disabled={disabled}
                    readOnly={readOnly}
                    className={controlClasses}
                    onChange={onChange}
                />
            );

        // Fuera de un <form> tel y email no validan solos; traen el teclado del celular. El formato
        // lo valida el zodSchema, que ya trae el patron.
        case 'tel':
        case 'email':
            return (
                <input
                    id={inputId}
                    {...errorAttributes}
                    type={field.type}
                    autoComplete="off"
                    maxLength={maxLengthOf(field)}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    value={toInputValue(value)}
                    onChange={(event) => onChange(event.target.value)}
                    className={controlClasses}
                />
            );

        // El valor es AAAA-MM-DD (con hora AAAA-MM-DDTHH:mm): eso valida el schema. El formato del
        // campo solo se aplica al armar el payload.
        case 'date':
            return isDateRangeField(field) ? (
                <DateRangeInput
                    label={field.label}
                    errorAttributes={errorAttributes}
                    value={value}
                    disabled={disabled}
                    readOnly={readOnly}
                    inputId={inputId}
                    format={dateFormatOf(field)}
                    withTime={includesTime(field)}
                    max={dateInputMax(field)}
                    className={controlClasses}
                    onChange={onChange}
                />
            ) : (
                <DateInput
                    id={inputId}
                    errorAttributes={errorAttributes}
                    format={dateFormatOf(field)}
                    withTime={includesTime(field)}
                    value={toInputValue(value)}
                    max={dateInputMax(field)}
                    disabled={disabled}
                    readOnly={readOnly}
                    className={controlClasses}
                    onChange={onChange}
                />
            );

        case 'checkbox':
            return (
                <label className={OPTION_ROW_CLASSES} style={paleta}>
                    <input
                        id={inputId}
                        {...errorAttributes}
                        type="checkbox"
                        disabled={disabled || readOnly}
                        checked={Boolean(value)}
                        onChange={(event) => onChange(event.target.checked)}
                        className="accent-[var(--campo-base)]"
                    />
                    {field.title || 'Acepto'}
                </label>
            );

        case 'file':
            return (
                <input
                    id={inputId}
                    {...errorAttributes}
                    type="file"
                    disabled={disabled || readOnly}
                    accept={field.fileConfig?.acceptedFormats.join(',')}
                    onChange={(event) => onChange(event.target.files?.[0])}
                    className={`${controlClasses} file:mr-2 file:rounded file:border-0 file:bg-secondary file:px-2 file:py-0.5 file:text-xs file:text-gray-45`}
                />
            );

        case 'search_select':
            return (
                <SearchSelect
                    inputId={inputId}
                    errorAttributes={errorAttributes}
                    label={field.label}
                    placeholder={placeholder}
                    options={options}
                    value={value}
                    disabled={disabled || readOnly}
                    invalid={invalid}
                    showsTarifa={fillsColumn(field, 'tarifa')}
                    onChange={onChange}
                />
            );

        case 'select':
            return (
                <select
                    id={inputId}
                    {...errorAttributes}
                    disabled={disabled || readOnly}
                    value={toInputValue(value)}
                    onChange={(event) => onChange(event.target.value)}
                    className={`${controlClasses} appearance-none`}
                >
                    <option value="">{placeholder ?? 'Seleccionar…'}</option>
                    {options.map((option) => (
                        <option key={option.id} value={option.id}>
                            {option.label}
                        </option>
                    ))}
                </select>
            );

        case 'toggle_group':
            return (
                // biome-ignore lint/a11y/useSemanticElements: un fieldset trae borde, margen y legend propios; el nombre ya lo da aria-labelledby
                <div
                    role="group"
                    aria-labelledby={ids.label}
                    {...errorAttributes}
                    className="flex flex-wrap gap-1.5"
                    style={paleta}
                >
                    {options.map((option) => (
                        <button
                            key={option.id}
                            type="button"
                            disabled={disabled || readOnly}
                            aria-pressed={toInputValue(value) === option.id}
                            // Repulsar la opcion elegida la suelta: unica forma de vaciar el grupo.
                            onClick={() =>
                                onChange(toInputValue(value) === option.id ? '' : option.id)
                            }
                            className={`${CHIP_BASE_CLASSES} ${
                                toInputValue(value) === option.id
                                    ? 'bg-[var(--campo-base)] text-white'
                                    : 'bg-gray-25 text-slate-700 hover:bg-[var(--campo-light)]'
                            }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            );

        case 'radio_group':
            return (
                <div
                    role="radiogroup"
                    aria-labelledby={ids.label}
                    {...errorAttributes}
                    style={paleta}
                    className={
                        showsOptionsInline(field) ? INLINE_OPTIONS_CLASSES : STACKED_OPTIONS_CLASSES
                    }
                >
                    {options.map((option) => (
                        <label key={option.id} className={OPTION_ROW_CLASSES}>
                            <input
                                type="radio"
                                name={inputId}
                                disabled={disabled || readOnly}
                                checked={toInputValue(value) === option.id}
                                onChange={() => onChange(option.id)}
                                className="accent-[var(--campo-base)]"
                            />
                            {option.label}
                        </label>
                    ))}
                </div>
            );

        case 'checkbox_group': {
            const selected: string[] = toSelectedList(value);

            return (
                // biome-ignore lint/a11y/useSemanticElements: un fieldset trae borde, margen y legend propios; el nombre ya lo da aria-labelledby
                <div
                    role="group"
                    aria-labelledby={ids.label}
                    {...errorAttributes}
                    style={paleta}
                    className={
                        showsOptionsInline(field) ? INLINE_OPTIONS_CLASSES : STACKED_OPTIONS_CLASSES
                    }
                >
                    {options.map((option) => (
                        <label key={option.id} className={OPTION_ROW_CLASSES}>
                            <input
                                type="checkbox"
                                disabled={disabled || readOnly}
                                checked={selected.includes(option.id)}
                                onChange={() => onChange(toggleInList(selected, option.id))}
                                className="accent-[var(--campo-base)]"
                            />
                            {option.label}
                        </label>
                    ))}
                </div>
            );
        }

        // text, o cualquier tipo desconocido: un input de texto es lo que menos supone. Un tipo que
        // este consumidor no conoce ya no llega aca: projectMeta.requires frena la carga antes.
        default:
            return (
                <input
                    id={inputId}
                    {...errorAttributes}
                    type="text"
                    maxLength={maxLengthOf(field)}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    value={toInputValue(value)}
                    onChange={(event) => onChange(event.target.value)}
                    className={controlClasses}
                />
            );
    }
};

export default SchemaFieldControl;
