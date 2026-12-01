import type { CSSProperties } from 'react';
import { checkKey } from '@shared/lib/form-runtime';
import { useThemeContext } from '@shared/providers/theme';
import type { ExportedRepeatableGroup, ExportedRow, RuntimeScope } from '@shared/types';
import SchemaRowsGrid from './SchemaRowsGrid';
import type { SchemaFormApi } from './types';

interface SchemaGroupBandProps {
    groupId: string;
    rows: ExportedRow[];
    api: SchemaFormApi;
}

// Un grupo repetible; cada repeticion tiene su propio ambito y se dibuja como tarjeta aparte con su indice.
const SchemaGroupBand = ({ groupId, rows, api }: SchemaGroupBandProps) => {
    const { colors } = useThemeContext();
    const group: ExportedRepeatableGroup | undefined = api.model.groupsById.get(groupId);
    const scopes: RuntimeScope[] = api.snapshot.groups[groupId] ?? [];

    const maximo: number = group?.max ?? 15;
    const minimo: number = group?.min ?? 1;
    const puedeAgregar: boolean = scopes.length < maximo;
    const puedeQuitar: boolean = scopes.length > minimo;

    // El error de un check es del grupo entero, no de una fila: se dibuja arriba de las repeticiones.
    const erroresDeCheck: string[] = (group?.checks ?? []).flatMap((check) => {
        const key: string = checkKey(groupId, check.id);

        return api.revealed[key] && api.errors[key] ? [api.errors[key]] : [];
    });

    const paleta = {
        '--grupo-base': colors.base,
        '--grupo-dark': colors.dark,
    } as CSSProperties;

    return (
        <section className="rounded-lg bg-gray-25 p-4" style={paleta}>
            <header className="mb-3 flex items-center justify-between gap-2">
                <div>
                    <p className="text-sm font-semibold text-slate-800">
                        {group?.title ?? 'Grupo'}
                    </p>
                    <p className="text-xs text-slate-500">
                        {scopes.length} de {maximo} · mínimo {minimo}
                    </p>
                </div>
                <button
                    type="button"
                    disabled={!puedeAgregar}
                    onClick={() => api.addGroupItem(groupId)}
                    className="rounded-md bg-[var(--grupo-base)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:cursor-pointer hover:bg-[var(--grupo-dark)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    + Agregar
                </button>
            </header>

            {erroresDeCheck.length > 0 && (
                <ul className="mb-3 flex list-none flex-col gap-1 rounded-md bg-rose-50 p-3">
                    {erroresDeCheck.map((mensaje) => (
                        <li key={mensaje} className="text-xs font-medium text-rose-600">
                            {mensaje}
                        </li>
                    ))}
                </ul>
            )}

            <ul className="flex list-none flex-col gap-3">
                {scopes.map((scope, index) => (
                    <li
                        // biome-ignore lint/suspicious/noArrayIndexKey: las repeticiones no tienen id propio
                        key={index}
                        className="rounded-md bg-white p-3"
                    >
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500">
                                #{index + 1}
                            </span>
                            <button
                                type="button"
                                disabled={!puedeQuitar}
                                onClick={() => api.removeGroupItem(groupId, index)}
                                title={puedeQuitar ? 'Eliminar' : `Debe haber al menos ${minimo}`}
                                className="text-xs text-slate-500 transition-colors hover:cursor-pointer hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                                Eliminar
                            </button>
                        </div>

                        <SchemaRowsGrid
                            rows={rows}
                            scope={scope}
                            api={api}
                            groupId={groupId}
                            itemIndex={index}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default SchemaGroupBand;
