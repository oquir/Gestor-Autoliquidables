import type { FieldValues, Path, PathValue, RegisterOptions } from 'react-hook-form';
import type { Activity } from '../../model/Activity';
import type { ThemePalette } from '@shared/types/ThemePalette';

type SelectOption = {
    value: number;
    label: string;
    codigo: string;
};

interface OptimizedSelectFieldProps<TFieldValues extends FieldValues> {
    name: Path<TFieldValues>;
    label: string;
    required?: boolean;
    helperText?: string;
    className?: string;
    options: Activity[];
    placeholder?: string;
    isDisabled?: boolean;
    isClearable?: boolean;
    isSearchable?: boolean;
    rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
    defaultValue?: PathValue<TFieldValues, Path<TFieldValues>>;
    brandColors?: ThemePalette;
}

export type { SelectOption, OptimizedSelectFieldProps };
