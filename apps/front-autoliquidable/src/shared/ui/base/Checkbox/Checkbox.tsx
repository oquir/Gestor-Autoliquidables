import { useFormContext } from 'react-hook-form';
import type { FieldValues } from 'react-hook-form';
import type { BaseProps } from './types';
import getFieldErrorMessage from '@shared/lib/getFieldErrorMessage';
import { ErrorMessage } from '@shared/ui/feedback';

const Checkbox = <TFieldValues extends FieldValues>({
    name,
    label,
    required,
    className,
    helperText,
    ...rest
}: BaseProps<TFieldValues>) => {
    const {
        register,
        formState: { errors },
    } = useFormContext<TFieldValues>();

    const errMsg = getFieldErrorMessage(errors, name);
    const hasErr = Boolean(errMsg);

    return (
        <div className={['space-y-1', className].filter(Boolean).join(' ')}>
            <label className="inline-flex items-start gap-3 text-sm text-slate-700">
                <input
                    type="checkbox"
                    aria-invalid={hasErr || undefined}
                    {...register(name, { required })}
                    {...rest}
                    className={[
                        'mt-0.5 h-5 w-5 rounded-md border',
                        'accent-blue-600',
                        hasErr ? 'border-rose-500' : 'border-slate-300',
                    ].join(' ')}
                />
                <span>
                    {label}
                    {required && <span className="ml-1 align-middle text-rose-600">*</span>}
                </span>
            </label>

            <ErrorMessage
                name={name}
                hasError={hasErr}
                helperText={helperText}
                errorMessage={errMsg}
            />
        </div>
    );
};

export default Checkbox;
