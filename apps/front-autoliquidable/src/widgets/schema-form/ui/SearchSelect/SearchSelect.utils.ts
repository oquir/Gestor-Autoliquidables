import type { CatalogOption } from '@shared/types';

// Sin tildes y en minusculas: nadie escribe "PROPAGACIÓN" en un buscador.
function normalize(text: string): string {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

// Se busca sobre el codigo y la descripcion juntos, que es lo que la fila muestra.
export function filterOptions(options: CatalogOption[], query: string): CatalogOption[] {
    const needle: string = normalize(query.trim());
    if (needle === '') return options;

    return options.filter((option) =>
        normalize(`${option.code ?? ''} ${option.label}`).includes(needle)
    );
}

export function findSelected(options: CatalogOption[], value: unknown): CatalogOption | null {
    if (value === undefined || value === null || value === '') return null;

    const id: string = String(value);

    return options.find((option) => option.id === id) ?? null;
}

export function optionText(option: CatalogOption): string {
    return option.code ? `${option.code} · ${option.label}` : option.label;
}

// El simbolo por mil se lee como un porcentaje en pantalla, y son ordenes de magnitud distintos.
export function formatTarifa(tarifa: number): string {
    return `${tarifa}X1000`;
}
