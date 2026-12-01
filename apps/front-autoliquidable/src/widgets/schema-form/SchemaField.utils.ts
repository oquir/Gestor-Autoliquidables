import type { SchemaErrorAttributes, SchemaFieldIds } from './types';

// Los nombres de campo son slugs con guion bajo: el guion de la repeticion no puede chocar con otro
// nombre. Sin el indice, dos repeticiones del grupo tendrian el mismo id y el <label for> de la
// segunda enfocaria la primera.
export function schemaFieldIds(name: string, itemIndex?: number): SchemaFieldIds {
    const input: string =
        itemIndex === undefined ? `campo-${name}` : `campo-${name}-${itemIndex + 1}`;

    return { input, label: `${input}-label`, error: `${input}-error` };
}

// Los que son varias opciones: no hay un control al que apunte un <label for>, asi que la etiqueta
// nombra al grupo con aria-labelledby.
export function isOptionGroup(type: string): boolean {
    return type === 'radio_group' || type === 'checkbox_group' || type === 'toggle_group';
}

export function errorAttributes(
    ids: SchemaFieldIds,
    error: string | undefined
): SchemaErrorAttributes {
    return error ? { 'aria-invalid': true, 'aria-describedby': ids.error } : {};
}
