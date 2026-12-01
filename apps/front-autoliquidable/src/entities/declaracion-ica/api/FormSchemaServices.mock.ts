import type { FormExport } from '@shared/types';
import formSchemaJson from './formSchema.mock.json';

// MOCK: se borra entero (con formSchema.mock.json y el USAR_MOCK de FormSchemaServices.ts) cuando exista el endpoint del schema.
export const formSchemaMock: FormExport = formSchemaJson as unknown as FormExport;
