import type { DateFormatId } from '@shared/types';
import type { SchemaErrorAttributes } from '../../types';

export interface DateInputProps {
    id?: string;
    ariaLabel?: string;
    errorAttributes: SchemaErrorAttributes;
    // Sin formato, el input del navegador; con formato, texto con mascara y calendario aparte.
    format: DateFormatId | undefined;
    withTime: boolean;
    // El valor interno (AAAA-MM-DD) o el texto a medio escribir.
    value: string;
    min?: string;
    max: string;
    disabled: boolean;
    // Calculado: se enfoca y se lee, no se edita.
    readOnly: boolean;
    // Las arma SchemaFieldControl, que sabe si el campo esta en rojo.
    className: string;
    onChange: (value: string) => void;
}
