import { enTexto } from '@shared/lib/form-runtime';
import type { DeclaracionKind, RuntimeContext } from '@shared/types';
import { fechasMaximasMock, valoresAnualesMock } from '../api/contextTables.mock';

// Las dos tablas que el runtime necesita ademas del JSON; unico archivo a tocar cuando existan sus endpoints.

export function hoyEnTexto(fecha: Date = new Date()): string {
    return enTexto(fecha);
}

// declaracion sale del modelo (deducido de projectMeta.formType), asi los helpers no saben si es ICA o retencion.
export function buildRuntimeContext(
    declaracion: DeclaracionKind,
    hoy: string = hoyEnTexto()
): RuntimeContext {
    const anioActual: number = Number.parseInt(hoy.slice(0, 4), 10);

    return {
        reglas: fechasMaximasMock(anioActual)[declaracion],
        hoy,
        valores: valoresAnualesMock(anioActual),
    };
}
