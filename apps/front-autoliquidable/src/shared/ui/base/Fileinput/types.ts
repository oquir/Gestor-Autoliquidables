import type { ThemePalette } from '@shared/types/ThemePalette';
import type { FieldValues, Path, RegisterOptions } from 'react-hook-form';

export type BaseProps<TFieldValues extends FieldValues> = {
    name: Path<TFieldValues>;
    label: string;
    required?: boolean | string;
    helperText?: string;
    className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name'>;

// Props adicionales que acepta este FileField además de las de BaseProps
export type FileFieldProps<TFieldValues extends FieldValues> = BaseProps<TFieldValues> & {
    accept?: string;
    multiple?: boolean;
    maxFiles?: number;
    maxSizeMb?: number;
    helperText?: string;
    colors: ThemePalette;
    rules?: RegisterOptions<TFieldValues, Path<TFieldValues>>;
};

export interface HiddenFileInputProps {
    name: string;
    accept: string | undefined;
    multiple: boolean;
    hasError: boolean;
    isDisabled: boolean;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur: React.FocusEventHandler<HTMLInputElement>;
}
