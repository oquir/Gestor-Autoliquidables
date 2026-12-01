import { useController, useFormContext, type FieldValues } from 'react-hook-form';
import inputClasses from '@shared/lib/inputClasses';
import { ErrorMessage } from '@shared/ui/feedback';
import Label from '../Label/Label';
import type { BaseFieldProps } from './types';

const TextField = <TFieldValues extends FieldValues>({
    name,
    label,
    required,
    helperText,
    className,
    rules,
    type = 'text',
    icon,
    defaultValue,
    ...rest
}: BaseFieldProps<TFieldValues> & React.InputHTMLAttributes<HTMLInputElement>) => {
    const { control } = useFormContext<TFieldValues>();

    // useController proporciona mejor integración que register
    const {
        field,
        fieldState: { error, invalid },
    } = useController({
        name,
        control,
        rules: rules,
        defaultValue,
    });

    const errorMessage = rest.disabled ? '' : error?.message;
    const hasError = rest.disabled ? false : invalid && Boolean(errorMessage);

    return (
        <div className={['space-y-1.5', className].filter(Boolean).join(' ')}>
            <Label htmlFor={name} required={!!required}>
                {label}
            </Label>

            <div className="relative">
                {icon && (
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        {icon}
                    </span>
                )}

                <input
                    id={name}
                    type={type}
                    {...rest}
                    {...field}
                    aria-invalid={hasError}
                    aria-describedby={
                        hasError ? `${name}-error` : helperText ? `${name}-helper` : undefined
                    }
                    className={`${inputClasses(hasError)} ${icon ? 'pl-10' : ''}`}
                />
            </div>

            <ErrorMessage
                name={name}
                hasError={hasError}
                helperText={helperText}
                errorMessage={errorMessage}
            />
        </div>
    );
};

export default TextField;
