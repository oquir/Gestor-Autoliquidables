import type { FieldValues, Path, PathValue, RegisterOptions } from 'react-hook-form';

export type BaseFieldProps<TFieldValues extends FieldValues> = {
    name: Path<TFieldValues>;
    label: string;
    required?: boolean;
    helperText?: string;
    rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
    className?: string | null;
    icon?: React.ReactNode;
    defaultValue?: PathValue<TFieldValues, Path<TFieldValues>>;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name' | 'defaultValue'>;
