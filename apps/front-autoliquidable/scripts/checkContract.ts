// Gate del contrato: comprueba, solo compilando, que el tipo calcado acepta el JSON real de Form-Orchestrator.

import formSchemaMock from '../src/entities/declaracion-ica/api/formSchema.mock.json';
import type { FormExport } from '../src/shared/types/formSchema';

// Ensancha las uniones del contrato a su tipo primitivo, que es como llega un modulo JSON, y deja intacto lo demas (claves, anidamiento, arrays).
type Widened<T> = T extends string
    ? string
    : T extends number
      ? number
      : T extends boolean
        ? boolean
        : T extends readonly (infer U)[]
          ? Widened<U>[]
          : T extends object
            ? { [K in keyof T]: Widened<T[K]> }
            : T;

export const contrato: Widened<FormExport> = formSchemaMock;
