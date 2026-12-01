import type { FieldValues, Path, PathValue, RegisterOptions } from 'react-hook-form';

export type BaseProps<TFieldValues extends FieldValues> = {
    name: Path<TFieldValues>;
    label: string;
    required?: boolean;
    helperText?: string;
    className?: string;
    children?: React.ReactNode;
    rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'name'>;

export type Option = Readonly<{ value: string; label?: string }>;

export type InputishFromSelect<TFieldValues extends FieldValues> = Omit<
    BaseProps<TFieldValues>,
    'children' | 'size' | 'multiple' | 'value' | 'defaultValue' | 'onChange' | 'onBlur'
> &
    Omit<
        React.InputHTMLAttributes<HTMLInputElement>,
        'size' | 'multiple' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'name' | 'list'
    >;

export type DatalistProps<TFieldValues extends FieldValues> = InputishFromSelect<TFieldValues> & {
    options?: ReadonlyArray<Option>;
    listId?: string;
    strict?: boolean;
    children?: React.ReactNode;
    rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
    defaultValue?: PathValue<TFieldValues, Path<TFieldValues>>;
};
