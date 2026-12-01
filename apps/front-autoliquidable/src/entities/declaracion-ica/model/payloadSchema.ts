import type { DeclaracionIcaE } from './DeclaracionIcaE';
import type { SchemaLeaf, SchemaNode, SchemaNodeType } from './payloadSchema.types';
import { collectLeaves } from './payloadSchema.utils';

// El arbol del contrato DeclaracionIcaE, para saber el TIPO de cada hoja: los ids de catalogo llegan como texto y el backend los quiere numero.

function scalar(key: string, type: Exclude<SchemaNodeType, 'object' | 'array'>): SchemaNode {
    return { key, type };
}

function hostScalar(key: string, type: Exclude<SchemaNodeType, 'object' | 'array'>): SchemaNode {
    return { key, type, providedByHost: true };
}

function object(key: string, children: SchemaNode[]): SchemaNode {
    return { key, type: 'object', children };
}

function array(key: string, items: SchemaNode): SchemaNode {
    return { key, type: 'array', items };
}

const contribuyente: SchemaNode = object('contribuyente', [
    hostScalar('codigoMunicipio', 'string'),
    scalar('idTipoDocumento', 'number'),
    scalar('idTipoPersona', 'number'),
    scalar('numeroDocumento', 'string'),
    scalar('digitoVerificacion', 'number'),
    scalar('primerNombre', 'string'),
    scalar('segundoNombre', 'string'),
    scalar('primerApellido', 'string'),
    scalar('segundoApellido', 'string'),
    scalar('nombreCompleto', 'string'),
    scalar('idCiudad', 'number'),
    scalar('direccion', 'string'),
    scalar('correo', 'string'),
    scalar('telefono', 'string'),
    scalar('numeroEstablecimiento', 'number'),
    scalar('idClasificacionMunicipio', 'number'),
]);

const baseGravable: SchemaNode = object('baseGravable', [
    scalar('totalIngresosNacionales', 'number'),
    scalar('ingresosFueraMunicipio', 'number'),
    scalar('totalIngresosOrdinarios', 'number'),
    scalar('ingresosDevolucionesDescuentos', 'number'),
    scalar('ingresosExportaciones', 'number'),
    scalar('ingresosVentaActivos', 'number'),
    scalar('ingresosExcluidosNoGravados', 'number'),
    scalar('ingresosExentosMunicipio', 'number'),
    scalar('totalIngresosGravables', 'number'),
]);

const actividades: SchemaNode = array(
    'actividades',
    object('item', [
        hostScalar('idDeclaracion', 'number'),
        scalar('idActividad', 'number'),
        scalar('ingresoGravado', 'number'),
        scalar('tarifaXMil', 'number'),
        scalar('valorImpuestoActividad', 'number'),
    ])
);

const impuestoACargo: SchemaNode = object('impuestoACargo', [
    scalar('impuestoAvisosTableros', 'number'),
    scalar('pagoUnidadesSectorFinanciero', 'number'),
    scalar('sobretasaBomberil', 'number'),
    scalar('idTipoJuegoPermitido', 'number'),
    scalar('impuestoJuegoPermitido', 'number'),
    scalar('sobretasaSeguridad', 'number'),
    scalar('estampillaSistematizacion', 'number'),
    scalar('totalImpuestoACargo', 'number'),
]);

const ajusteDeclaracion: SchemaNode = object('ajusteDeclaracion', [
    scalar('valorExencionExoneracionImpuesto', 'number'),
    scalar('retencionesAFavor', 'number'),
    scalar('autoretencionesAFavor', 'number'),
    scalar('anticipoLiquidadoAnioAnterior', 'number'),
    scalar('anticipoAnioSiguiente', 'number'),
    scalar('idTipoSancion', 'number'),
    scalar('descripcionSancion', 'string'),
    scalar('valorSancion', 'number'),
    scalar('saldoFavorPeriodoAnterior', 'number'),
    scalar('saldoPagosRecibidos', 'number'),
    scalar('totalAjusteDeclaracion', 'number'),
]);

const totalDeclaracion: SchemaNode = object('totalDeclaracion', [
    scalar('totalSaldoACargo', 'number'),
    scalar('totalSaldoAFavor', 'number'),
    scalar('descuentoProntoPago', 'number'),
    scalar('interesMora', 'number'),
    scalar('valorAporteVoluntario', 'number'),
    scalar('totalDeclaracion', 'number'),
]);

const declarante: SchemaNode = object('declarante', [
    scalar('idTipoDocumento', 'number'),
    scalar('numeroDocumento', 'string'),
    scalar('nombreCompleto', 'string'),
]);

const responsableLegal: SchemaNode = object('responsableLegal', [
    scalar('idTipoRepresentante', 'number'),
    scalar('idTipoDocumento', 'number'),
    scalar('numeroDocumento', 'string'),
    scalar('primerNombre', 'string'),
    scalar('segundoNombre', 'string'),
    scalar('primerApellido', 'string'),
    scalar('segundoApellido', 'string'),
    scalar('celular', 'string'),
    scalar('correoElectronico', 'string'),
    scalar('nroTarjetaProfesional', 'string'),
]);

export const PAYLOAD_SCHEMA: SchemaNode = object('root', [
    scalar('idTipoDeclaracion', 'number'),
    hostScalar('numeroRadicado', 'number'),
    contribuyente,
    scalar('periodoAnio', 'number'),
    scalar('idPeriodoAnual', 'number'),
    baseGravable,
    actividades,
    scalar('generacionEnergiaKw', 'number'),
    scalar('impuestoLey56', 'number'),
    impuestoACargo,
    ajusteDeclaracion,
    totalDeclaracion,
    scalar('descripcionAporteVoluntario', 'string'),
    declarante,
    responsableLegal,
]);

export function flattenLeaves(schema: SchemaNode = PAYLOAD_SCHEMA): SchemaLeaf[] {
    const leaves: SchemaLeaf[] = [];
    collectLeaves(schema, '', leaves, undefined);

    return leaves;
}

// Convierte cada hoja al tipo del contrato; lo que no nombra pasa intacto.
export function coerceIcaPayload(raw: Record<string, unknown>): DeclaracionIcaE {
    return coerceNode(PAYLOAD_SCHEMA, raw) as DeclaracionIcaE;
}

function coerceNode(node: SchemaNode, value: unknown): unknown {
    if (node.type === 'object') {
        if (value === null || typeof value !== 'object' || Array.isArray(value)) return value;

        const source = value as Record<string, unknown>;
        const out: Record<string, unknown> = { ...source };

        for (const child of node.children ?? []) {
            if (!(child.key in source)) continue;
            out[child.key] = coerceNode(child, source[child.key]);
        }

        return out;
    }

    if (node.type === 'array') {
        const items: SchemaNode | undefined = node.items;
        if (!Array.isArray(value) || !items) return value;

        return value.map((item) => coerceNode(items, item));
    }

    return coerceScalar(node.type, value);
}

// Lo inconvertible se devuelve tal cual, nunca como 0 ni NaN.
function coerceScalar(type: SchemaNodeType, value: unknown): unknown {
    if (value === undefined || value === null || value === '') return value;

    if (type === 'number') {
        if (typeof value === 'number') return value;
        const parsed: number = Number(value);

        return Number.isFinite(parsed) ? parsed : value;
    }

    if (type === 'string') return typeof value === 'string' ? value : String(value);

    if (type === 'boolean') return typeof value === 'boolean' ? value : Boolean(value);

    return value;
}
