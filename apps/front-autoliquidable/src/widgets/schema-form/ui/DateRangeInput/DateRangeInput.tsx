import { readDateRange, toDateRangeValue } from '@shared/lib/form-runtime';
import type { DateRangeValue } from '@shared/types';
import DateInput from '../DateInput/DateInput';
import {
    END_CAPTION_CLASSES,
    END_CLASSES,
    RANGE_GRID_CLASSES,
    RANGE_GRID_WITH_TIME_CLASSES,
} from './DateRangeInput.constants';
import type { DateRangeInputProps } from './DateRangeInput.types';

// Portado de PreviewDateRangeInput. El valor es { desde, hasta }; dos puntas vacias son sin valor.
const DateRangeInput = ({
    label,
    errorAttributes,
    value,
    disabled,
    readOnly,
    inputId,
    format,
    withTime,
    max,
    className,
    onChange,
}: DateRangeInputProps) => {
    const range: DateRangeValue = readDateRange(value);

    const update = (patch: Partial<DateRangeValue>): void => {
        onChange(toDateRangeValue({ ...range, ...patch }));
    };

    return (
        <div className={withTime ? RANGE_GRID_WITH_TIME_CLASSES : RANGE_GRID_CLASSES}>
            <div className={END_CLASSES}>
                <span className={END_CAPTION_CLASSES}>Desde</span>
                <DateInput
                    id={inputId}
                    ariaLabel={`${label}: desde`}
                    errorAttributes={errorAttributes}
                    format={format}
                    withTime={withTime}
                    value={range.desde}
                    max={range.hasta || max}
                    disabled={disabled}
                    readOnly={readOnly}
                    className={className}
                    onChange={(desde) => update({ desde })}
                />
            </div>

            <div className={END_CLASSES}>
                <span className={END_CAPTION_CLASSES}>Hasta</span>
                <DateInput
                    ariaLabel={`${label}: hasta`}
                    errorAttributes={errorAttributes}
                    format={format}
                    withTime={withTime}
                    value={range.hasta}
                    min={range.desde || undefined}
                    max={max}
                    disabled={disabled}
                    readOnly={readOnly}
                    className={className}
                    onChange={(hasta) => update({ hasta })}
                />
            </div>
        </div>
    );
};

export default DateRangeInput;
