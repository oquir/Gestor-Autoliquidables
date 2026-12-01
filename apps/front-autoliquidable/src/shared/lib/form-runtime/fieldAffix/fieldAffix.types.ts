export type AffixSide = 'prefix' | 'suffix';

// Estructural, para que sirva con cualquier campo que traiga estas claves.
export interface AffixableField {
    type: string;
    prefix?: string;
    suffix?: string;
}
