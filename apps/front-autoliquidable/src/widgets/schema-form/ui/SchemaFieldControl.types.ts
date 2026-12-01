import type { CatalogOption, ExportedField } from '@shared/types';
import type { SchemaErrorAttributes, SchemaFieldIds } from '../types';

export interface SchemaFieldControlProps {
    field: ExportedField;
    // Los arma SchemaField: unicos por repeticion del grupo.
    ids: SchemaFieldIds;
    // aria-invalid y aria-describedby hacia el mensaje de error; vacio sin error a la vista.
    errorAttributes: SchemaErrorAttributes;
    value: unknown;
    // Ya resueltas por quien dibuja; el control no sabe de donde salen.
    options: CatalogOption[];
    disabled: boolean;
    // Un calculado: se lee y se enfoca pero no se edita. Los de elegir opciones no tienen solo
    // lectura y quedan deshabilitados.
    readOnly: boolean;
    invalid: boolean;
    onChange: (value: unknown) => void;
}
