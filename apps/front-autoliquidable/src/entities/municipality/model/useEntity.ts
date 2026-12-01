import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AxiosError } from 'axios';
import serviceGetMunicipioByCodigo from '../api/EntityServices';
import { useThemeContext } from '@shared/providers/theme';
import { cfgBoth } from './RepLegMock';
import type { DataEntity, Options, Status } from './useEntity.types';

const useEntity = (opts: Options = {}) => {
    const { onchangecolor } = useThemeContext();
    const { auto = true, initialCode } = opts;

    // 🔹 Estado único: un solo objeto para todo
    const [state, setState] = useState<{
        status: Status;
        loading: boolean;
        error: string | null;
        codigo: string | null;
        data: DataEntity | null;
    }>({
        status: 'idle',
        loading: auto,
        error: null,
        codigo: null,
        data: null,
    });

    const { status, loading, error, codigo, data } = state;

    const abortRef = useRef<AbortController | null>(null);
    const mountedRef = useRef(true);
    const lastCodeRef = useRef<string | undefined>(undefined);

    // 🔹 Lee ?c= si no te pasaron initialCode
    const urlCode = useMemo(() => {
        if (typeof window === 'undefined') return undefined;
        const params = new URLSearchParams(window.location.search);
        const c = params.get('c') ?? '';
        return c || undefined;
    }, []);

    const effectiveCode = initialCode ?? urlCode;

    // 🔹 Mapeo de errores
    const mapErr = (err: unknown) => {
        const ax = err as AxiosError<{ message?: string }>;
        if (ax?.code === 'ERR_CANCELED') return '__CANCEL__';
        return (
            ax?.response?.data?.message ?? ax?.message ?? 'No fue posible consultar el municipio'
        );
    };

    // 🔹 Función principal
    const run = useCallback(
        async (code: string | undefined) => {
            abortRef.current?.abort();
            const ac = new AbortController();
            abortRef.current = ac;

            setState((s) => ({
                ...s,
                status: 'loading',
                loading: true,
                error: null,
                data: null,
            }));

            lastCodeRef.current = code;

            try {
                if (!code) {
                    setState({
                        status: 'error',
                        loading: false,
                        error: 'No se recibió el código del municipio (?c=)',
                        codigo: null,
                        data: null,
                    });

                    return null;
                }

                const resp = await serviceGetMunicipioByCodigo(code, ac.signal);
                if (!mountedRef.current) return null;

                if (!resp.success || !resp.result) {
                    setState({
                        status: 'error',
                        loading: false,
                        error: resp.message || 'Municipio no registrado actualmente.',
                        codigo: code,
                        data: null,
                    });

                    return null;
                }

                const entity: DataEntity = {
                    ...resp.result,
                    repLegalConfig: resp.result.repLegalConfig ?? cfgBoth,
                };

                // ✅ Un solo setState para todos los cambios
                setState({
                    status: 'success',
                    loading: false,
                    error: null,
                    codigo: code,
                    data: entity,
                });

                onchangecolor(resp.result.colorSitio ?? '#3d6bb1');

                return resp.result;
            } catch (e) {
                console.error(e);
                const msg = mapErr(e);
                if (msg === '__CANCEL__' || !mountedRef.current) return null;

                setState({
                    status: 'error',
                    loading: false,
                    error: msg,
                    codigo: code ?? null,
                    data: null,
                });

                return null;
            }
        },
        [onchangecolor]
    );

    const refetch = useCallback(async () => run(lastCodeRef.current), [run]);

    // 🔹 Efecto inicial
    useEffect(() => {
        mountedRef.current = true;
        setState((s) => ({ ...s, codigo: effectiveCode ?? null }));

        if (auto) {
            void run(effectiveCode);
        } else {
            setState((s) => ({ ...s, loading: false }));
        }

        return () => {
            mountedRef.current = false;
            abortRef.current?.abort();
        };
    }, [auto, effectiveCode, run]);

    // 🔹 Retorno memoizado
    return useMemo(
        () => ({
            status,
            loading,
            error,
            data,
            codigo,
            run,
            refetch,
        }),
        [status, loading, error, data, codigo, run, refetch]
    );
};

export default useEntity;
