import { useId } from 'react';
import type { DatalistInputProps } from './DatalistInput.types';

// Portado de PreviewDatalistInput. Texto libre con sugerencias: el valor es lo escrito, se elija una
// o no. Id de useId y no del nombre: en un grupo repetible cada repeticion dibuja el mismo campo.
const DatalistInput = ({
    inputId,
    errorAttributes,
    suggestions,
    value,
    placeholder,
    maxLength,
    disabled,
    readOnly,
    className,
    onChange,
}: DatalistInputProps) => {
    const listId: string = useId();

    return (
        <>
            <input
                id={inputId}
                {...errorAttributes}
                type="text"
                list={listId}
                autoComplete="off"
                maxLength={maxLength}
                placeholder={placeholder}
                disabled={disabled}
                readOnly={readOnly}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={className}
            />
            <datalist id={listId}>
                {suggestions.map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                ))}
            </datalist>
        </>
    );
};

export default DatalistInput;
