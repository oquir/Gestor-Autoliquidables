import type { ExportedField } from '@shared/types';
import type { SchemaErrorAttributes } from '../types';

export interface NumberInputProps {
    field: ExportedField;
    value: unknown;
    disabled: boolean;
    // Un calculado: se lee y se enfoca pero no se edita.
    readOnly: boolean;
    inputId: string;
    errorAttributes: SchemaErrorAttributes;
    placeholder: string | undefined;
    // Las clases las arma SchemaFieldControl, que ya sabe si el campo esta en rojo.
    className: string;
    onChange: (value: unknown) => void;
}
