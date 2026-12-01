import type { RadioProps } from './types';

const RadioButton = ({
    label,
    name,
    value,
    checked,
    defaultChecked,
    onChange,
    disabled = false,
    className = '',
    description,
    required = false,
}: RadioProps) => {
    const inputId = name;
    const hintId = `${inputId}-hint`;
    const describedBy = description ? hintId : undefined;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange?.(e.target.value, e.target.checked, e);
    };

    return (
        <label
            htmlFor={inputId}
            className={[
                'inline-flex items-center gap-2 select-none',
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                className,
            ].join(' ')}
        >
            {/* input real (oculto) */}
            <input
                id={inputId}
                name={name}
                type="radio"
                value={value}
                checked={checked}
                defaultChecked={defaultChecked}
                onChange={handleChange}
                disabled={disabled}
                required={required}
                aria-describedby={describedBy}
                className="peer sr-only"
            />

            {/* Texto a la izquierda */}
            <span
                className={[
                    'text-gray-600 peer-checked:text-slate-900',
                    'font-medium peer-checked:font-semibold',
                ].join(' ')}
            >
                {label}
            </span>

            {/* Círculo a la derecha */}
            <span
                aria-hidden="true"
                className={[
                    'inline-flex h-4 w-4 items-center justify-center rounded-full',
                    'border border-gray-300',
                    'peer-checked:border-blue-600 peer-checked:bg-blue-600',
                    'peer-focus-visible:ring peer-focus-visible:ring-blue-200 peer-focus-visible:ring-offset-2 peer-focus-visible:outline-none',
                ].join(' ')}
            />

            {description && (
                <span id={hintId} className="sr-only">
                    {description}
                </span>
            )}
        </label>
    );
};

export default RadioButton;
