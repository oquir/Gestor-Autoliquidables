import type { SchemaErrorAttributes } from '../../types';

export interface DatalistInputProps {
    inputId: string;
    errorAttributes: SchemaErrorAttributes;
    // Ya limpias desde el export.
    suggestions: string[];
    value: string;
    placeholder: string | undefined;
    maxLength: number | undefined;
    disabled: boolean;
    readOnly: boolean;
    className: string;
    onChange: (value: string) => void;
}
