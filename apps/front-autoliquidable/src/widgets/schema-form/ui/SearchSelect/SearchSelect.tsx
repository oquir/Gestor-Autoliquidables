import type { CSSProperties } from 'react';
import { RowDownIcon } from '@shared/icons';
import { useThemeContext } from '@shared/providers/theme';
import type { SearchSelectProps } from './SearchSelect.types';
import useSearchSelect from './useSearchSelect';
import { formatTarifa, optionText } from './SearchSelect.utils';

// Un buscador en modal, no un desplegable: el catalogo trae 425+ opciones y el campo se repite hasta 15 veces.
const SearchSelect = ({
    inputId,
    errorAttributes,
    label,
    placeholder,
    options,
    value,
    disabled,
    invalid,
    showsTarifa,
    onChange,
}: SearchSelectProps) => {
    const { colors } = useThemeContext();
    const search = useSearchSelect({ options, value, onChange });

    const paleta = {
        '--sel-base': colors.base,
        '--sel-light': colors.light,
    } as CSSProperties;

    return (
        <>
            <button
                id={inputId}
                {...errorAttributes}
                type="button"
                disabled={disabled}
                onClick={search.open}
                style={paleta}
                className={[
                    'flex w-full items-center justify-between gap-2 rounded-md bg-gray-25 px-3 py-2',
                    'text-left text-sm transition hover:cursor-pointer',
                    'disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-gray-500',
                    invalid ? 'border-[1px] border-rose-500' : 'border-[0px]',
                ].join(' ')}
            >
                <span
                    className={`truncate ${search.selected ? 'text-slate-800' : 'text-zinc-400'}`}
                >
                    {search.selected ? optionText(search.selected) : (placeholder ?? 'Buscar…')}
                </span>
                <RowDownIcon className="h-3 w-3 shrink-0 text-slate-400" />
            </button>

            {search.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <dialog
                        open
                        aria-label={`Buscar ${label}`}
                        style={paleta}
                        className="static flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white p-0 shadow-2xl"
                    >
                        <header className="shrink-0 bg-[var(--sel-base)] px-5 py-4">
                            <h2 className="text-base font-semibold text-white">Buscar {label}</h2>
                            <p className="text-xs text-white/80">
                                Seleccione una opción del catálogo
                            </p>
                        </header>

                        <div className="shrink-0 border-b border-gray-55 p-4">
                            <input
                                ref={search.searchRef}
                                value={search.query}
                                onChange={(event) => search.setQuery(event.target.value)}
                                placeholder="Buscar por código o descripción…"
                                aria-label={`Buscar ${label}`}
                                className="w-full rounded-md bg-gray-25 px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-zinc-400"
                            />
                        </div>

                        {search.results.length === 0 ? (
                            <p className="flex-1 px-5 py-6 text-sm text-slate-500">
                                No se encontró ninguna opción para “{search.query}”.
                            </p>
                        ) : (
                            <ul className="min-h-0 flex-1 list-none divide-y divide-gray-55 overflow-auto">
                                {search.results.map((option) => (
                                    <li
                                        key={option.id}
                                        className={
                                            option.id === search.selected?.id
                                                ? 'bg-[var(--sel-light)]'
                                                : undefined
                                        }
                                    >
                                        <button
                                            type="button"
                                            onClick={() => search.choose(option)}
                                            className="flex w-full items-start justify-between gap-3 px-5 py-3 text-left transition-colors hover:cursor-pointer hover:bg-gray-25"
                                        >
                                            <span className="min-w-0">
                                                {option.code && (
                                                    <span className="block text-xs font-semibold text-slate-500">
                                                        {option.code}
                                                    </span>
                                                )}
                                                <span className="block text-sm text-slate-800">
                                                    {option.label}
                                                </span>
                                            </span>
                                            {option.tarifa !== undefined ? (
                                                <span className="shrink-0 rounded-full bg-gray-25 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                                    {formatTarifa(option.tarifa)}
                                                </span>
                                            ) : (
                                                showsTarifa && (
                                                    <span className="shrink-0 rounded-full bg-gray-25 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                                                        sin tarifa
                                                    </span>
                                                )
                                            )}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-gray-55 px-4 py-3">
                            <span className="text-[11px] text-slate-500">
                                {search.results.length} de {options.length}
                            </span>
                            <button
                                type="button"
                                onClick={search.close}
                                className="rounded-md bg-secondary px-3 py-1.5 text-xs text-gray-45 transition-colors hover:cursor-pointer hover:bg-gray-200"
                            >
                                Cancelar
                            </button>
                        </footer>
                    </dialog>
                </div>
            )}
        </>
    );
};

export default SearchSelect;
