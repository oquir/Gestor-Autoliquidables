import type { RefObject } from 'react';
import type { CatalogOption } from '@shared/types';
import type { SchemaErrorAttributes } from '../../types';

export interface SearchSelectProps {
    inputId: string;
    errorAttributes: SchemaErrorAttributes;
    label: string;
    // El texto del boton sin opcion elegida; sin el, "Buscar…".
    placeholder: string | undefined;
    options: CatalogOption[];
    value: unknown;
    disabled: boolean;
    invalid: boolean;
    // Distingue "esta actividad no trae tarifa" de "este catalogo no tiene tarifas".
    showsTarifa: boolean;
    onChange: (value: unknown) => void;
}

export interface UseSearchSelectParams {
    options: CatalogOption[];
    value: unknown;
    onChange: (value: unknown) => void;
}

export interface UseSearchSelectResult {
    isOpen: boolean;
    query: string;
    searchRef: RefObject<HTMLInputElement | null>;
    selected: CatalogOption | null;
    results: CatalogOption[];
    open: () => void;
    close: () => void;
    setQuery: (query: string) => void;
    choose: (option: CatalogOption) => void;
}
