import { useRef } from 'react';
import { CalendarIcon } from '@shared/icons';
import {
    datePattern,
    datePlaceholder,
    displayDateText,
    formatIsoValue,
    maskDateText,
    parseDateText,
} from '@shared/lib/form-runtime';
import { CALENDAR_BUTTON_CLASSES, PICKER_CLASSES } from './DateInput.constants';
import type { DateInputProps } from './DateInput.types';

// Portado de PreviewDateInput (Form-Orchestrator). El input date no deja elegir formato: con
// formato pedido el texto lo dibujamos y el calendario es un input date invisible que se abre con
// showPicker. El valor que sale es siempre AAAA-MM-DD (o el texto a medio escribir, que el schema
// rechaza): el formato solo se aplica al armar el payload.
const DateInput = ({
    id,
    ariaLabel,
    errorAttributes,
    format,
    withTime,
    value,
    min,
    max,
    disabled,
    readOnly,
    className,
    onChange,
}: DateInputProps) => {
    const pickerRef = useRef<HTMLInputElement | null>(null);
    const nativeType: 'date' | 'datetime-local' = withTime ? 'datetime-local' : 'date';

    if (format === undefined) {
        return (
            <input
                id={id}
                type={nativeType}
                aria-label={ariaLabel}
                {...errorAttributes}
                min={min}
                max={max}
                disabled={disabled}
                readOnly={readOnly}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={className}
            />
        );
    }

    const pattern: string = datePattern(format, withTime);
    const isComplete: boolean = formatIsoValue(value, pattern, withTime) !== null;

    // Completo y valido se guarda AAAA-MM-DD; a medio escribir o imposible, el texto tal cual.
    const handleTextChange = (text: string): void => {
        const masked: string = maskDateText(text, pattern);
        onChange(parseDateText(masked, pattern) ?? masked);
    };

    // showPicker puede fallar (navegador viejo, sin gesto del usuario); queda el foco.
    const openPicker = (): void => {
        const picker: HTMLInputElement | null = pickerRef.current;
        if (!picker) return;

        try {
            picker.showPicker();
        } catch {
            picker.focus();
        }
    };

    return (
        <div className="relative">
            <input
                id={id}
                type="text"
                inputMode="numeric"
                aria-label={ariaLabel}
                {...errorAttributes}
                placeholder={datePlaceholder(pattern)}
                disabled={disabled}
                readOnly={readOnly}
                value={displayDateText(value, pattern, withTime)}
                onChange={(event) => handleTextChange(event.target.value)}
                className={`${className} pr-10`}
            />
            <input
                ref={pickerRef}
                type={nativeType}
                tabIndex={-1}
                aria-hidden="true"
                min={min}
                max={max}
                disabled={disabled}
                value={isComplete ? value : ''}
                onChange={(event) => onChange(event.target.value)}
                className={PICKER_CLASSES}
            />
            <button
                type="button"
                onClick={openPicker}
                disabled={disabled || readOnly}
                aria-label="Abrir calendario"
                className={CALENDAR_BUTTON_CLASSES}
            >
                <CalendarIcon className="h-4 w-4" />
            </button>
        </div>
    );
};

export default DateInput;
