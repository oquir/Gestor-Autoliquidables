import type { DateCapableField, DateFormatId, DateRangeValue } from '../../../types/fieldDate';
import { DATE_FIELD_TYPE } from '../constants/fieldTypes';
import { datePattern, formatIsoValue } from '../dateFormat/dateFormat';
import { DATE_INPUT_MAX, DATETIME_INPUT_MAX } from './fieldDate.constants';

// Calco de Form-Orchestrator/src/lib/fieldDate (sin lo que solo usa el constructor). Una fecha o un
// rango, cada uno con o sin hora (ausente: una fecha sin hora). No es presentacion: cambia la forma
// del valor y con ella el schema, las condiciones y el destino. Los limites (no antes de, no despues
// de) ya vienen escritos dentro del zodSchema.

export function isDateFieldType(type: string): boolean {
    return type === DATE_FIELD_TYPE;
}

export function isDateRangeField(field: DateCapableField): boolean {
    return Boolean(field.dateRange) && isDateFieldType(field.type);
}

export function includesTime(field: DateCapableField): boolean {
    return Boolean(field.includesTime) && isDateFieldType(field.type);
}

export function dateInputMax(field: DateCapableField): string {
    return includesTime(field) ? DATETIME_INPUT_MAX : DATE_INPUT_MAX;
}

// Ausente: el input del navegador y AAAA-MM-DD hacia la API.
export function dateFormatOf(field: DateCapableField): DateFormatId | undefined {
    return isDateFieldType(field.type) ? field.dateFormat : undefined;
}

// Cada fecha en el formato del campo; lo incompleto sale tal cual (el schema ya lo frena).
export function formatDateForPayload(field: DateCapableField, value: unknown): unknown {
    const format: DateFormatId | undefined = dateFormatOf(field);
    if (format === undefined) return value;

    const withTime: boolean = includesTime(field);
    const pattern: string = datePattern(format, withTime);
    const formatOne = (text: string): string => formatIsoValue(text, pattern, withTime) ?? text;

    if (isDateRangeField(field)) {
        if (typeof value !== 'object' || value === null) return value;

        const range: DateRangeValue = readDateRange(value);

        return { desde: formatOne(range.desde), hasta: formatOne(range.hasta) };
    }

    return typeof value === 'string' ? formatOne(value) : value;
}

// Sin confiar en la forma: un valor que llego de otro lado puede no ser un objeto.
export function readDateRange(value: unknown): DateRangeValue {
    if (typeof value !== 'object' || value === null) return { desde: '', hasta: '' };

    const record = value as Partial<Record<keyof DateRangeValue, unknown>>;

    return {
        desde: typeof record.desde === 'string' ? record.desde : '',
        hasta: typeof record.hasta === 'string' ? record.hasta : '',
    };
}

// Dos puntas vacias son sin valor: asi isEmpty se cumple y un rango opcional pasa el schema.
export function toDateRangeValue(range: DateRangeValue): DateRangeValue | undefined {
    return range.desde === '' && range.hasta === '' ? undefined : range;
}
