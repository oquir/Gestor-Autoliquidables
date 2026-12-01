import type { ExportedStep } from '@shared/types';
import SchemaGroupBand from './SchemaGroupBand';
import SchemaRowsGrid from './SchemaRowsGrid';
import { toSchemaBlocks } from './SchemaStep.utils';
import type { SchemaFormApi } from './types';

// Un paso: sus filas y grupos en orden; el titulo lo dibuja el stepper de la carcasa, no se repite aca.
const SchemaStep = ({ step, api }: { step: ExportedStep; api: SchemaFormApi }) => (
    <div className="flex flex-col gap-4">
        {toSchemaBlocks(step.rows).map((block) =>
            block.kind === 'group' ? (
                <SchemaGroupBand
                    key={block.groupId}
                    groupId={block.groupId}
                    rows={block.rows}
                    api={api}
                />
            ) : (
                <SchemaRowsGrid
                    key={block.rows[0].rowId}
                    rows={block.rows}
                    scope={api.snapshot.root}
                    api={api}
                />
            )
        )}
    </div>
);

export default SchemaStep;
