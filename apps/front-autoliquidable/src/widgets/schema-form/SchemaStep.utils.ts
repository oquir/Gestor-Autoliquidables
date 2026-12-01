import type { ExportedRow } from '@shared/types';
import type { SchemaBlock } from './types';

// Agrupa filas consecutivas del mismo groupId en un solo bloque, en vez de una vez por fila.
export function toSchemaBlocks(rows: ExportedRow[]): SchemaBlock[] {
    const blocks: SchemaBlock[] = [];

    for (const row of rows) {
        const last: SchemaBlock | undefined = blocks[blocks.length - 1];

        if (!row.groupId) {
            if (last?.kind === 'rows') last.rows.push(row);
            else blocks.push({ kind: 'rows', rows: [row] });
            continue;
        }

        if (last?.kind === 'group' && last.groupId === row.groupId) {
            last.rows.push(row);
            continue;
        }

        blocks.push({ kind: 'group', groupId: row.groupId, rows: [row] });
    }

    return blocks;
}
