import { PRESENTATIONAL_FIELD_TYPES } from '../constants/fieldTypes';

// Distingue campos con valor de los presentacionales; sin las ayudas de etiqueta externa del original, ya resueltas en model.externalLabels.

export function isPresentationalField(type: string): boolean {
    return PRESENTATIONAL_FIELD_TYPES.includes(type);
}

export function isInputField(type: string): boolean {
    return !isPresentationalField(type);
}
