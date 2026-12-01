import type { FieldValues, Path, PathValue, RegisterOptions } from 'react-hook-form';

export type BaseProps<TFieldValues extends FieldValues> = {
    name: Path<TFieldValues>;
    label: string;
    required?: boolean;
    helperText?: string;
    className?: string;
    children?: React.ReactNode;
    rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
    defaultValue?: PathValue<TFieldValues, Path<TFieldValues>>;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'name' | 'defaultValue'>;
