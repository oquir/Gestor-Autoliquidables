import type { ApiResponseSingle } from '@shared/api';
import type { DataEntity } from '@entities/municipality';
import { http } from '@shared/api/http';

const servicePostInsertDataRequest = async (
    payload: FormData,
    signal?: AbortSignal
): Promise<ApiResponseSingle<DataEntity>> => {
    const url = '/RITApi/InsertarSolicitudRIT';

    const { data } = await http.post<ApiResponseSingle<DataEntity>>(url, payload, {
        signal,
        headers: {
            Accept: 'application/json',
        },
    });

    return data;
};

export default servicePostInsertDataRequest;
