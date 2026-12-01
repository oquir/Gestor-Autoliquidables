import { useState } from 'react';
import {
    allowsNegative,
    applyDecimals,
    applyRounding,
    capIntegerDigits,
    clampNegative,
    formatForDisplay,
    maxLengthOf,
    parseFormattedNumber,
    sanitizeNumericInput,
    toEditableText,
} from '@shared/lib/form-runtime';
import type { NumberInputProps } from './NumberInput.types';

// El unico control con estado propio; portado del simulador de Form-Orchestrator sin tocarle la logica.
const NumberInput = ({
    field,
    value,
    disabled,
    readOnly,
    inputId,
    errorAttributes,
    placeholder,
    className,
    onChange,
}: NumberInputProps) => {
    // El texto tipeado vive aca solo mientras hay foco; en reposo se deriva del valor.
    const [draft, setDraft] = useState<string | null>(null);

    return (
        <input
            id={inputId}
            {...errorAttributes}
            // NO puede ser type="number": por spec el punto es decimal, asi que "1.000" valdria uno.
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            value={draft ?? formatForDisplay(field, value)}
            // Solo lectura no edita: sin borrador, el valor calculado se sigue mostrando formateado.
            onFocus={() => {
                if (!readOnly) setDraft(toEditableText(value));
            }}
            onChange={(event) => {
                // El tope cuenta digitos de la parte entera, no caracteres del texto formateado.
                const clean: string = capIntegerDigits(
                    sanitizeNumericInput(event.target.value, allowsNegative(field), field.decimals),
                    maxLengthOf(field)
                );
                setDraft(clean);
                // Lo que sale al estado es SIEMPRE un numero, nunca el texto formateado.
                onChange(parseFormattedNumber(clean) ?? '');
            }}
            onBlur={() => {
                // draft en null significa que nunca hubo foco: sin la guarda, un blur programatico vaciaria el campo.
                if (draft === null) return;

                // Millar, decimales y signo, en el mismo orden que runtimeDerived.
                const rounded: unknown = applyDecimals(
                    field,
                    applyRounding(field, parseFormattedNumber(draft) ?? '')
                );
                const next: unknown = clampNegative(field, rounded).value;
                setDraft(null);
                if (next !== value) onChange(next);
            }}
            className={className}
        />
    );
};

export default NumberInput;
