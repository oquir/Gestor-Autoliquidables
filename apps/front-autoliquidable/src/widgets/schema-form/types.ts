import type {
    CatalogOption,
    ExportedField,
    ExportedRow,
    RuntimeModel,
    RuntimeSnapshot,
    RuntimeValues,
} from '@shared/types';

// Lo que el renderer necesita para dibujar, armado por el proceso; NADA aca puede nombrar ICA.
export interface SchemaFormApi {
    model: RuntimeModel;
    snapshot: RuntimeSnapshot;
    errors: Record<string, string>;
    // Se revelan por clave, no de golpe.
    revealed: Record<string, boolean>;
    setValue: (name: string, value: unknown, groupId?: string, index?: number) => void;
    addGroupItem: (groupId: string) => void;
    removeGroupItem: (groupId: string, index: number) => void;
    // El renderer no sabe que catalogos existen: pregunta por el campo y recibe opciones.
    optionsFor: (field: ExportedField, scopeValues: RuntimeValues) => CatalogOption[];
}

// Los ids de un campo, unicos por repeticion del grupo: el control, su etiqueta y su error.
export interface SchemaFieldIds {
    input: string;
    label: string;
    error: string;
}

// Lo que liga un control con su error para el lector de pantalla. Vacio sin error a la vista.
export interface SchemaErrorAttributes {
    'aria-invalid'?: true;
    'aria-describedby'?: string;
}

// Las filas de un paso agrupadas: sueltas en una grilla, las de un grupo repetible en su propio bloque.
export type SchemaBlock =
    | { kind: 'rows'; rows: ExportedRow[] }
    | { kind: 'group'; groupId: string; rows: ExportedRow[] };
