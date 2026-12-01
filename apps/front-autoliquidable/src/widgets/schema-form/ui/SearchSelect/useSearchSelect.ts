import { useEffect, useMemo, useRef, useState } from 'react';
import type { CatalogOption } from '@shared/types';
import type { UseSearchSelectParams, UseSearchSelectResult } from './SearchSelect.types';
import { filterOptions, findSelected } from './SearchSelect.utils';

// El modal del search_select; existe en vez de un select nativo porque montar 425+ opciones x 15 repeticiones seria lo caro.
const useSearchSelect = ({
    options,
    value,
    onChange,
}: UseSearchSelectParams): UseSearchSelectResult => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [query, setQuery] = useState<string>('');
    const searchRef = useRef<HTMLInputElement>(null);

    const selected: CatalogOption | null = findSelected(options, value);
    // Cerrado no se filtra nada: es justamente lo que evita las 6.375 opciones montadas de golpe.
    const results: CatalogOption[] = useMemo(
        () => (isOpen ? filterOptions(options, query) : []),
        [isOpen, options, query]
    );

    useEffect(() => {
        if (!isOpen) return;

        // Por ref y no con autoFocus, que Biome prohibe en general.
        searchRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen]);

    return {
        isOpen,
        query,
        searchRef,
        selected,
        results,
        // Cada apertura arranca con el buscador limpio, no con lo que se tipeo la vez anterior.
        open: () => {
            setQuery('');
            setIsOpen(true);
        },
        close: () => setIsOpen(false),
        setQuery,
        // Elegir es lo unico que se puede hacer aca: el modal no deja el campo vacio.
        choose: (option: CatalogOption) => {
            onChange(option.id);
            setIsOpen(false);
        },
    };
};

export default useSearchSelect;
