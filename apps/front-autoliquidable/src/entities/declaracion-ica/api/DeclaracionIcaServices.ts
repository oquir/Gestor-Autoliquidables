import type { ApiResponseSingle } from '@shared/api';
import { http } from '@shared/api/http';
import type { DeclaracionIcaE } from '../model/DeclaracionIcaE';

// Contrato propuesto sin acordar (POST → ApiResponseSingle<DeclaracionIcaE>); el PDF lo manda el backend por correo, asi que contribuyente.correo es el canal de entrega, no un dato de contacto.
const DECLARACION_ICA_ENDPOINT: string = '/AutoliquidableApi/InsertarDeclaracionIca';

const servicePostDeclaracionIca = async (
    payload: DeclaracionIcaE,
    signal?: AbortSignal
): Promise<ApiResponseSingle<DeclaracionIcaE>> => {
    const { data } = await http.post<ApiResponseSingle<DeclaracionIcaE>>(
        DECLARACION_ICA_ENDPOINT,
        payload,
        { signal, headers: { Accept: 'application/json' } }
    );

    return data;
};

export default servicePostDeclaracionIca;
