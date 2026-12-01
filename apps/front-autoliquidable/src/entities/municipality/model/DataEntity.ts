import type { RepLegMock } from './RepLegMock';

export type DataEntity = {
    municipio: string;
    departamento: string;
    colorSitio?: string | null;
    repLegalConfig?: RepLegMock;
};
