import type { CSSProperties } from 'react';
import { fieldKey } from '@shared/lib/form-runtime';
import type { ExportedRow, RuntimeScope } from '@shared/types';
import SchemaField from './SchemaField';
import type { SchemaFormApi } from './types';

interface SchemaRowsGridProps {
    rows: ExportedRow[];
    scope: RuntimeScope;
    api: SchemaFormApi;
    groupId?: string;
    itemIndex?: number;
}

// La grilla del contrato: fila declara columnas, campo declara colStart/colSpan; sin leerlos se pierde la disposicion.
const SchemaRowsGrid = ({ rows, scope, api, groupId, itemIndex }: SchemaRowsGridProps) => (
    <div className="flex flex-col gap-2">
        {rows.map((row) => {
            // Una fila sin campos visibles seguiria contando como hijo del flex y dejaria su gap.
            if (!row.fields.some((field) => scope.visible[field.name])) return null;

            return (
                <div
                    key={row.rowId}
                    className="grid items-start gap-x-4"
                    style={
                        {
                            // gridTemplateColumns va al final para ganarle a un CSS libre del autor.
                            ...row.styles,
                            gridTemplateColumns: `repeat(${row.columns}, minmax(0, 1fr))`,
                        } as CSSProperties
                    }
                >
                    {row.fields.map((field) => {
                        const key: string = fieldKey(field.name, groupId, itemIndex);

                        return (
                            <SchemaField
                                key={field.fieldId}
                                field={field}
                                scope={scope}
                                options={api.optionsFor(field, scope.values)}
                                externalLabel={api.model.externalLabels.get(field.name)}
                                linkedTooltip={
                                    field.labelFor
                                        ? api.model.fieldsByName.get(field.labelFor)?.tooltip
                                        : undefined
                                }
                                error={api.revealed[key] ? api.errors[key] : undefined}
                                itemIndex={itemIndex}
                                onChange={(value) =>
                                    api.setValue(field.name, value, groupId, itemIndex)
                                }
                            />
                        );
                    })}
                </div>
            );
        })}
    </div>
);

export default SchemaRowsGrid;
