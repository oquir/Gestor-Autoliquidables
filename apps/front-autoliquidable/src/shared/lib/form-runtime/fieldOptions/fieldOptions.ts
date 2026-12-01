import {
    INLINE_CAPABLE_FIELD_TYPES,
    MULTI_VALUE_FIELD_TYPES,
    OPTION_BASED_FIELD_TYPES,
} from '../constants/fieldTypes';
import type { InlineCapableField } from './fieldOptions.types';

// Que tipos llevan opciones y como se dibujan. Portado de Form-Orchestrator sin las tres funciones
// que deciden si el AUTOR puede escribirlas a mano: aca las opciones siempre las trae el consumidor.

export function isOptionBasedField(type: string): boolean {
    return OPTION_BASED_FIELD_TYPES.includes(type);
}

export function isMultiValueField(type: string): boolean {
    return MULTI_VALUE_FIELD_TYPES.includes(type);
}

// Si las opciones van en una sola linea. Ausente es como siempre -- una debajo de otra. Es solo
// presentacion: no toca el valor, ni el schema, ni cuantas opciones se pueden elegir.
export function supportsInlineOptions(type: string): boolean {
    return INLINE_CAPABLE_FIELD_TYPES.includes(type);
}

export function showsOptionsInline(field: InlineCapableField): boolean {
    return Boolean(field.inlineOptions) && supportsInlineOptions(field.type);
}
