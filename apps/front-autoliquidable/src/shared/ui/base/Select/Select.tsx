import { useController, useFormContext, type FieldValues } from 'react-hook-form';
import { RowDownIcon } from '@shared/icons';
import inputClasses from '@shared/lib/inputClasses';
import { ErrorMessage } from '@shared/ui/feedback';
import Label from '../Label/Label';
import type { BaseProps } from './types';

const Select = <TFieldValues extends FieldValues>({
    name,
    label,
    required,
    helperText,
    className,
    children,
    rules,
    defaultValue,
    ...rest
}: BaseProps<TFieldValues>) => {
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
                <select
                    id={name}
                    {...rest}
                    {...field}
                    aria-invalid={hasError}
                    aria-describedby={
                        hasError ? `${name}-error` : helperText ? `${name}-helper` : undefined
                    }
                    className={[inputClasses(hasError), 'appearance-none pr-10'].join(' ')}
                >
                    {children}
                </select>
                <RowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-3 w-3 -translate-y-1/2 text-slate-400" />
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

export default Select;
