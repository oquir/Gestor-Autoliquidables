import type { CSSProperties } from 'react';
import { affixOf, isPresentationalField, isRequiredBySchema } from '@shared/lib/form-runtime';
import type { CatalogOption, ExportedField, ExportedTooltip, RuntimeScope } from '@shared/types';
import { errorAttributes, isOptionGroup, schemaFieldIds } from './SchemaField.utils';
import type { SchemaFieldIds } from './types';
import FieldTooltip from './ui/FieldTooltip/FieldTooltip';
import SchemaFieldControl from './ui/SchemaFieldControl';

interface SchemaFieldProps {
    field: ExportedField;
    scope: RuntimeScope;
    options: CatalogOption[];
    // Si existe una etiqueta externa que apunta aca, el campo no dibuja la suya.
    externalLabel: string | undefined;
    // La ayuda del campo al que apunta una etiqueta externa: se dibuja junto a esa etiqueta.
    linkedTooltip: ExportedTooltip | undefined;
    error: string | undefined;
    // La repeticion del grupo, si el campo esta en uno: hace unicos sus ids.
    itemIndex?: number;
    onChange: (value: unknown) => void;
}

const LABEL_CLASSES: string = 'min-w-0 break-words text-sm text-slate-700';

const SchemaField = ({
    field,
    scope,
    options,
    externalLabel,
    linkedTooltip,
    error,
    itemIndex,
    onChange,
}: SchemaFieldProps) => {
    // Precedencia del contrato: si visibleWhen da falso el campo no se dibuja NI se valida.
    if (!scope.visible[field.name]) return null;

    const ids: SchemaFieldIds = schemaFieldIds(field.name, itemIndex);

    // Los estilos ya llegan resueltos a CSS plano; la posicion en la grilla va al final para ganarles.
    const style: CSSProperties = {
        ...(field.styles as CSSProperties),
        gridColumn: `${field.colStart} / span ${field.colSpan}`,
    };

    // Una etiqueta externa lleva el id de la etiqueta del campo al que nombra: asi pulsarla enfoca el
    // input, y un grupo de opciones con etiqueta externa tambien queda nombrado (aria-labelledby).
    if (field.type === 'label') {
        const target: SchemaFieldIds | undefined = field.labelFor
            ? schemaFieldIds(field.labelFor, itemIndex)
            : undefined;

        return (
            <div style={style} className="flex min-w-0 items-center gap-1 self-end pb-2">
                <label
                    id={target?.label}
                    htmlFor={target?.input}
                    className="text-sm text-slate-700"
                >
                    {field.label}
                </label>
                {linkedTooltip && <FieldTooltip tooltip={linkedTooltip} label={field.label} />}
            </div>
        );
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
        );
    }

    // Un calculado, o uno bloqueado siempre (los que llena el catalogo: codigo, tarifa), se lee y no
    // se edita: solo lectura y no deshabilitado, asi el teclado y el lector llegan a su valor.
    // Deshabilitado queda lo que una condicion (enableWhen) apaga.
    const computed: boolean = Boolean(scope.computed[field.name]);
    const readOnly: boolean = computed || Boolean(field.alwaysDisabled);
    const disabled: boolean = scope.disabled[field.name] && !readOnly;
    // $, X1000, kW: se ven dentro de la caja, pero sin esto el lector no los dice.
    const affixes: string = [affixOf(field, 'prefix'), affixOf(field, 'suffix')]
        .filter((affix) => affix !== undefined)
        .join(' ');
    const required: boolean = isRequiredBySchema(field, scope.values);
    const labelContent = (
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
    );

    return (
        <div style={style} className="flex min-w-0 flex-col">
            {externalLabel === undefined && (
                <div className="mb-1.5 flex items-center gap-1">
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
                    {field.tooltip && <FieldTooltip tooltip={field.tooltip} label={field.label} />}
                </div>
            )}

            <SchemaFieldControl
                field={field}
                ids={ids}
                errorAttributes={errorAttributes(ids, error)}
                value={scope.values[field.name]}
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
                {error ??
                    (scope.clamped[field.name] ? 'El cálculo dio negativo y se recortó a 0' : ' ')}
            </p>
        </div>
    );
};

export default SchemaField;
