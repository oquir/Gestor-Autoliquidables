import type { DateFormatId } from '@shared/types';
import type { SchemaErrorAttributes } from '../../types';

export interface DateRangeInputProps {
    label: string;
    errorAttributes: SchemaErrorAttributes;
    value: unknown;
    disabled: boolean;
    readOnly: boolean;
    inputId: string;
    format: DateFormatId | undefined;
    withTime: boolean;
    max: string;
    className: string;
    onChange: (value: unknown) => void;
}
