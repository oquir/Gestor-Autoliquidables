import type { Activity } from '../../activity/model/Activity';
import type { CityDto } from '../../location/model/CityDto';
import type { DepartmentDto } from '../../location/model/DepartamentDto';
import type { DocumentDto } from '../../document-type/model/DocumentDto';
import type { ApiResponse } from '@shared/api';
import { http } from '@shared/api/http';

export const serviceGetDepartamentos = async (signal?: AbortSignal) => {
    const { data } = await http.get<ApiResponse<DepartmentDto>>('/CommonApi/ListaDepartamentos', {
        signal,
    });

    return data;
};

export const serviceGetCitys = async (signal?: AbortSignal) => {
    const { data } = await http.get<ApiResponse<CityDto>>('/CommonApi/ListaCiudades', { signal });

    return data;
};

export const serviceGetTiposDocumentos = async (signal?: AbortSignal) => {
    const { data } = await http.get<ApiResponse<DocumentDto>>('/CommonApi/ListaTiposDocumentos', {
        signal,
    });

    return data;
};

export const serviceGetActividadesByCodigo = async (
    codigoMunicipio: string,
    signal?: AbortSignal
) => {
    if (!codigoMunicipio) {
        throw new Error('codigoMunicipio es requerido');
    }

    const url = `/CommonApi/ListaActividadesEconomicas/${encodeURIComponent(codigoMunicipio)}`;
    const { data } = await http.get<ApiResponse<Activity>>(url, { signal });

    return data;
};
