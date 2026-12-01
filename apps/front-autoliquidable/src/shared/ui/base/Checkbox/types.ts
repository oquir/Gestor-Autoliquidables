import type { FieldValues, Path } from 'react-hook-form';

export type BaseProps<TFieldValues extends FieldValues> = {
    name: Path<TFieldValues>;
    label: string;
    required?: boolean | string;
    helperText?: string;
    className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name' | 'type'>;
