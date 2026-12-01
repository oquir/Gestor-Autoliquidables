export const toNull = (value?: string | null): string | null =>
    value && value.trim() !== '' ? value.trim() : null;
