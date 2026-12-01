import type { FieldErrors, FieldValues, Path } from 'react-hook-form';

const getFieldErrorMessage = <TFieldValues extends FieldValues>(
    errors: FieldErrors<TFieldValues>,
    name: Path<TFieldValues>
): string | undefined => {
    const parts = String(name).split('.');
    let node: unknown = errors;

    for (const key of parts) {
        if (node && typeof node === 'object' && key in (node as Record<string, unknown>)) {
            node = (node as Record<string, unknown>)[key];
        } else {
            return undefined;
        }
    }

    if (node && typeof node === 'object' && 'message' in (node as Record<string, unknown>)) {
        const msg = (node as { message?: unknown }).message;
        return typeof msg === 'string' ? msg : undefined;
    }

    return undefined;
};

export default getFieldErrorMessage;
