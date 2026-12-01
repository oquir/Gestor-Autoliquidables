import type { Activity } from '@entities/activity';
import {
    PERIODOS_ANUALES_MOCK,
    TARIFA_POR_MIL_MOCK,
    TIPOS_DECLARACION_MOCK,
    TIPOS_PERSONA_MOCK,
    TIPOS_SANCION_MOCK,
} from '@entities/declaracion-ica/api/catalogos.mock';
import type { DocumentDto } from '@entities/document-type';
import type { CityDto, DepartmentDto } from '@entities/location';
import type { CatalogOption } from '@shared/types';
import type { CatalogosDisponibles } from './catalogResolver.types';

// Traduce los nombres de catalogo del JSON a opciones reales; vive en processes/ porque una entity no puede importar a otra (@entities/location, activity, document-type).
// El id va SIEMPRE como texto: coerceValue no lo convierte para los tipos con opciones, y un id numerico reprueba un campo bien llenado sin forma de corregirlo.

export function departamentoAOpcion(dto: DepartmentDto): CatalogOption {
    return { id: String(dto.idDepartamento), label: dto.departamento };
}

export function ciudadAOpcion(dto: CityDto): CatalogOption {
    return { id: String(dto.idCiudad), label: dto.ciudad };
}

export function documentoAOpcion(dto: DocumentDto): CatalogOption {
    return { id: String(dto.idTipoDocumento), label: dto.tipoDocumento };
}

// code y tarifa son las columnas que dataSource.fills copia a otros campos; tarifa es mock.
export function actividadAOpcion(dto: Activity): CatalogOption {
    return {
        id: String(dto.idActividad),
        label: dto.descripcion,
        code: dto.codigoCIIU,
        tarifa: TARIFA_POR_MIL_MOCK,
    };
}

// Sin padre elegido devuelve vacio, que es lo que el motor espera de un catalogo parametrizado.
export function ciudadesDeDepartamento(cities: CityDto[], padre: unknown): CityDto[] {
    if (padre === undefined || padre === null || padre === '') return [];

    const idDepartamento: string = String(padre);

    return cities.filter((city) => String(city.idDepartamento) === idDepartamento);
}

// Los catalogos que resolverCatalogo sabe traer; projectMeta.requires los compara contra los
// `catalog:*` que pide el JSON. Un case nuevo abajo va tambien aca.
export const CATALOGOS_SOPORTADOS: ReadonlySet<string> = new Set([
    'departamentos',
    'municipios',
    'tipos_documento',
    'actividades',
    'tipos_persona',
    'periodos_anuales',
    'tipos_declaracion',
    'tipos_sancion',
]);

// Los ocho catalogos del JSON: cuatro del cache de @entities/catalog y cuatro de un mock.
export function resolverCatalogo(
    nombre: string,
    datos: CatalogosDisponibles,
    padre?: unknown
): CatalogOption[] {
    switch (nombre) {
        case 'departamentos':
            return datos.departments.map(departamentoAOpcion);

        case 'municipios':
            return ciudadesDeDepartamento(datos.cities, padre).map(ciudadAOpcion);

        case 'tipos_documento':
            return datos.documents.map(documentoAOpcion);

        case 'actividades':
            return datos.activities.map(actividadAOpcion);

        case 'tipos_persona':
            return TIPOS_PERSONA_MOCK;

        case 'periodos_anuales':
            return PERIODOS_ANUALES_MOCK;

        case 'tipos_declaracion':
            return TIPOS_DECLARACION_MOCK;

        case 'tipos_sancion':
            return TIPOS_SANCION_MOCK;

        // Un catalogo desconocido devuelve vacio en vez de romper la pantalla.
        default:
            return [];
    }
}
