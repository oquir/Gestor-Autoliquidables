import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import serviceGetMunicipioByCodigo from '../../services/municipality'
import { useThemeContext } from '../theme'
import type { DataEntity, Options, Status } from './useEntity.types'

const useEntity = (opts: Options = {}) => {
  const { onchangecolor } = useThemeContext()
  const { auto = true, initialCode } = opts

  // 🔹 Lee ?c= si no te pasaron initialCode
  const urlCode = useMemo(() => {
    if (typeof window === 'undefined') return undefined
    const params = new URLSearchParams(window.location.search)
    const c = params.get('c') ?? ''
    return c || undefined
  }, [])

  const effectiveCode = initialCode ?? urlCode

  // 🔹 Estado único: un solo objeto para todo
  const [state, setState] = useState<{
    status: Status
    loading: boolean
    error: string | null
    codigo: string | null
    data: DataEntity | null
  }>({
    status: 'idle',
    loading: auto,
    error: null,
    codigo: effectiveCode ?? null,
    data: null,
  })

  const { status, loading, error, codigo, data } = state

  const mountedRef = useRef(true)
  const lastCodeRef = useRef<string | undefined>(undefined)

  // 🔹 Mapeo de errores
  const mapErr = (err: unknown) =>
    err instanceof Error ? err.message : 'No fue posible consultar el municipio'

  // 🔹 Función principal
  const run = useCallback(
    async (code: string | undefined) => {
      setState((s) => ({
        ...s,
        status: 'loading',
        loading: true,
        error: null,
        data: null,
      }))

      lastCodeRef.current = code

      try {
        if (!code) {
          setState({
            status: 'error',
            loading: false,
            error: 'No se recibió el código del municipio (?c=)',
            codigo: null,
            data: null,
          })

          return null
        }

        const resp = await serviceGetMunicipioByCodigo(code)
        if (!mountedRef.current) return null

        if (!resp.success || !resp.result) {
          setState({
            status: 'error',
            loading: false,
            error: resp.message || 'Municipio no registrado actualmente.',
            codigo: code,
            data: null,
          })

          return null
        }

        const entity: DataEntity = resp.result

        // ✅ Un solo setState para todos los cambios
        setState({
          status: 'success',
          loading: false,
          error: null,
          codigo: code,
          data: entity,
        })

        onchangecolor(resp.result.colorSitio ?? '#3d6bb1')

        return resp.result
      } catch (e) {
        console.error(e)
        const msg = mapErr(e)
        if (!mountedRef.current) return null

        setState({
          status: 'error',
          loading: false,
          error: msg,
          codigo: code ?? null,
          data: null,
        })

        return null
      }
    },
    [onchangecolor],
  )

  const refetch = useCallback(async () => run(lastCodeRef.current), [run])

  // 🔹 Efecto inicial
  useEffect(() => {
    mountedRef.current = true

    // eslint-disable-next-line react-hooks/set-state-in-effect -- cargar al montar es lo que hace este efecto: run() marca "cargando" y pide los datos
    if (auto) void run(effectiveCode)

    return () => {
      mountedRef.current = false
    }
  }, [auto, effectiveCode, run])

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
    [status, loading, error, data, codigo, run, refetch],
  )
}

export default useEntity
