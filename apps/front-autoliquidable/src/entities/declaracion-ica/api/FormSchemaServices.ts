import type { ApiResponseSingle } from '@shared/api';
import { http } from '@shared/api/http';
import type { FormExport } from '@shared/types';

// El JSON llega por endpoint (contrato propuesto, sin acordar: GET /CommonApi/FormSchema/{codigo}/{formType}); hasta entonces sirve el mock detras de un solo if.
const USAR_MOCK: boolean = true;

const FORM_SCHEMA_ENDPOINT: string = '/CommonApi/FormSchema';
const FORM_TYPE_ICA: string = 'industria_comercio';

const serviceGetFormSchemaIca = async (
    codigoMunicipio: string,
    signal?: AbortSignal
): Promise<ApiResponseSingle<FormExport>> => {
    if (USAR_MOCK) {
        // Dinamico para que los 117 kB del mock vayan en su propio chunk, no en el inicial.
        const { formSchemaMock } = await import('./FormSchemaServices.mock');

        return { success: true, result: formSchemaMock, message: '' };
    }

    if (!codigoMunicipio) {
        throw new Error('codigoMunicipio es requerido');
    }

    const url = `${FORM_SCHEMA_ENDPOINT}/${encodeURIComponent(codigoMunicipio)}/${FORM_TYPE_ICA}`;

    const { data } = await http.get<ApiResponseSingle<FormExport>>(url, { signal });

    return data;
};

export default serviceGetFormSchemaIca;
