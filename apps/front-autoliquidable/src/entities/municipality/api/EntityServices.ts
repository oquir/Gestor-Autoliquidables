import type { ApiResponseSingle } from '@shared/api';
import type { DataEntity } from '../model/DataEntity';
import { http } from '@shared/api/http';

const serviceGetMunicipioByCodigo = async (codigoMunicipio: string, signal?: AbortSignal) => {
    const url = `/CommonApi/ConsultarMunicipio/${encodeURIComponent(codigoMunicipio)}`;

    const { data } = await http.get<ApiResponseSingle<DataEntity>>(url, {
        signal,
    });

    return data;
};

export default serviceGetMunicipioByCodigo;
