import { CATALOG_PREFIX, SUPPORTED_KEYS, SUPPORTED_VALUES } from './formRequires.constants';

// El lado del consumidor de projectMeta.requires: que palabras de las que pide el formulario no
// sabe cumplir. Rechazar es la regla del contrato: ejecutar un formulario a medias (una fecha sin
// su formato, un concepto que no viaja) es peor que no cargarlo, porque el contribuyente declararia
// algo distinto de lo que el municipio armo, sin enterarse.

function isSupported(word: string, catalogs: ReadonlySet<string>): boolean {
    if (SUPPORTED_KEYS.has(word)) return true;

    const colon: number = word.indexOf(':');
    if (colon === -1) return false;

    const family: string = word.slice(0, colon);
    const value: string = word.slice(colon + 1);

    if (family === CATALOG_PREFIX) return catalogs.has(value);

    return SUPPORTED_VALUES[family]?.has(value) ?? false;
}

// Vacio si se puede ejecutar. Un JSON sin requires (exportado antes de que existiera) no pide nada
// que se pueda revisar: pasa, y lo que no se sepa hacer se ignora como antes.
export function unsupportedRequires(
    requires: string[] | undefined,
    catalogs: ReadonlySet<string>
): string[] {
    return (requires ?? []).filter((word) => !isSupported(word, catalogs));
}
