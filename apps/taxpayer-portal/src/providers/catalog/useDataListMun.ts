import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useEntityContext } from '../municipality'
import {
  serviceGetActividadesByCodigo,
  serviceGetCitys,
  serviceGetDepartamentos,
  serviceGetTiposDocumentos,
} from '../../services/catalog'
import type { CityDto } from '../../types'
import type { DepartmentDto } from '../../types'
import type { DocumentDto } from '../../types'
import type { Activity } from '../../types'
import { normalizeStr, toArray } from './useDataListMun.utils'
import type { DataListsMun, Options, SelectOption, Status } from './useDataListMun.types'

const useDataListMun = (opts: Options = {}) => {
  const { codigo, loading: entityLoading, status: entityStatus } = useEntityContext()
  const { auto = true } = opts

  const initialCode: string | undefined = opts.initialCode ?? codigo ?? undefined
  const isEntityReady = entityStatus === 'success' && entityLoading === false

  if (isEntityReady && (initialCode == null || initialCode.trim() === '')) {
    throw new Error(
      'useDataListsMun: initialCode es requerido y no puede ser null/undefined/empty.',
    )
  }

  // 🔹 Estado único para agrupar todo y reducir renders
  const [state, setState] = useState<{
    departments: DepartmentDto[]
    cities: CityDto[]
    documents: DocumentDto[]
    activities: Activity[]
    codigoMunicipio: string
    status: Status
    loading: boolean
    error: string | null
  }>({
    departments: [],
    cities: [],
    documents: [],
    activities: [],
    codigoMunicipio: '',
    status: 'idle',
    loading: auto,
    error: null,
  })

  const {
    departments,
    cities,
    documents,
    activities,
    codigoMunicipio,
    status,
    loading: loadingEstado,
    error,
  } = state

  const activitiesCacheRef = useRef<Map<string, Activity[]>>(new Map())
  const mountedRef = useRef(true)
  const lastCodeRef = useRef<string | undefined>(undefined)

  const mapErr = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback)

  const run = useCallback(
    async (code?: string) => {
      const effective = (code ?? initialCode)?.trim() ?? ''

      if (!effective) {
        setState((s) => ({
          ...s,
          status: 'error',
          error: 'Código de municipio requerido.',
          loading: false,
        }))
        return null
      }

      setState((s) => ({ ...s, status: 'loading', loading: true, error: null }))
      lastCodeRef.current = effective

      try {
        const [depRes, cityRes, docsRes] = await Promise.all([
          serviceGetDepartamentos(),
          serviceGetCitys(),
          serviceGetTiposDocumentos(),
        ])

        if (!depRes.success) {
          throw new Error(depRes.message || 'Error al cargar departamentos')
        } else if (!cityRes.success) {
          throw new Error(cityRes.message || 'Error al cargar ciudades')
        } else if (!docsRes.success) {
          throw new Error(docsRes.message || 'Error al cargar tipos de documento')
        }

        const deps = toArray(depRes.result).sort((a, b) =>
          normalizeStr(a.departamento).localeCompare(normalizeStr(b.departamento), 'es'),
        )

        const cts = toArray(cityRes.result).sort((a, b) =>
          normalizeStr(a.ciudad).localeCompare(normalizeStr(b.ciudad), 'es'),
        )

        const docs = toArray(docsRes.result)

        // 🔹 Cache o fetch de actividades
        let acts: Activity[]
        const cached = activitiesCacheRef.current.get(effective)

        if (cached) {
          acts = cached
        } else {
          const actsRes = await serviceGetActividadesByCodigo(effective)

          if (!actsRes.success) {
            throw new Error(actsRes.message || 'Error al cargar actividades')
          }

          acts = toArray(actsRes.result)
          activitiesCacheRef.current.set(effective, acts)
        }

        if (!mountedRef.current) return null

        // ✅ Solo un setState → un único render
        setState({
          departments: deps,
          cities: cts,
          documents: docs,
          activities: acts,
          codigoMunicipio: effective,
          status: 'success',
          loading: false,
          error: null,
        })

        return { departments: deps, cities: cts, documents: docs, activities: acts }
      } catch (e) {
        const msg = mapErr(e, 'No fue posible cargar listas de datos')
        if (!mountedRef.current) return null
        setState((s) => ({ ...s, status: 'error', error: msg, loading: false }))
        return null
      }
    },
    [initialCode],
  )

  const refetchActivitiesByCodigo = useCallback(async (code: string) => {
    if (!code) {
      setState((s) => ({ ...s, activities: [], codigoMunicipio: '' }))
      return []
    }

    try {
      const cached = activitiesCacheRef.current.get(code)

      if (cached) {
        if (mountedRef.current) {
          setState((s) => ({ ...s, activities: cached, codigoMunicipio: code }))
        }

        return cached
      }

      setState((s) => ({ ...s, status: 'loading', loading: true }))
      const actsRes = await serviceGetActividadesByCodigo(code)

      if (!mountedRef.current) return []
      if (!actsRes.success) throw new Error(actsRes.message || 'Error al cargar actividades')

      const acts = toArray(actsRes.result)
      activitiesCacheRef.current.set(code, acts)

      setState((s) => ({
        ...s,
        activities: acts,
        codigoMunicipio: code,
        status: 'success',
        loading: false,
      }))
      return acts
    } catch (e) {
      const msg = mapErr(e, 'No fue posible cargar actividades')
      if (!mountedRef.current) return []

      setState((s) => ({
        ...s,
        status: 'error',
        error: msg,
        loading: false,
        activities: [],
      }))

      return []
    }
  }, [])

  const refetch = useCallback(async () => run(lastCodeRef.current), [run])

  useEffect(() => {
    mountedRef.current = true

    // eslint-disable-next-line react-hooks/set-state-in-effect -- cargar al montar es lo que hace este efecto: run() marca "cargando" y pide los datos
    if (auto && isEntityReady) void run(initialCode)

    return () => {
      mountedRef.current = false
    }
  }, [auto, isEntityReady, initialCode, run])

  // Sin auto no hay nada que cargar; con auto, mientras el municipio no este listo se espera.
  const loading: boolean = !auto ? false : !isEntityReady ? true : loadingEstado

  const loadingComputed = entityLoading || status === 'loading' || status === 'idle'

  // 🔹 Memoizaciones
  const citiesByDeptId = useMemo(() => {
    const map = new Map<number, CityDto[]>()
    for (const c of cities) {
      if (!map.has(c.idDepartamento)) map.set(c.idDepartamento, [])
      ;(map.get(c.idDepartamento) as CityDto[]).push(c)
    }

    return map
  }, [cities])

  const getCitiesByDeptId = useCallback(
    (deptId: number) => citiesByDeptId.get(deptId) ?? [],
    [citiesByDeptId],
  )

  const departmentOptions: SelectOption[] = useMemo(
    () => departments.map((d) => ({ value: d.idDepartamento, label: d.departamento })),
    [departments],
  )

  const cityOptionsByDept = useCallback(
    (deptId: number): SelectOption[] =>
      getCitiesByDeptId(deptId).map((c) => ({ value: c.idCiudad, label: c.ciudad })),
    [getCitiesByDeptId],
  )

  const documentOptions: SelectOption[] = useMemo(
    () => documents.map((d) => ({ value: d.idTipoDocumento, label: d.tipoDocumento })),
    [documents],
  )

  const activityOptions: SelectOption[] = useMemo(
    () =>
      activities.map((a) => ({
        value: a.idActividad,
        label: `${a.codigoCIIU} — ${a.descripcion}`,
      })),
    [activities],
  )

  const data: DataListsMun = useMemo(
    () => ({ departments, cities, documents, activities, codigoMunicipio }),
    [departments, cities, documents, activities, codigoMunicipio],
  )

  return useMemo(
    () => ({
      status,
      loading: loadingComputed || loading,
      error,
      data,
      departments,
      cities,
      documents,
      activities,
      codigoMunicipio,
      departmentOptions,
      cityOptionsByDept,
      documentOptions,
      activityOptions,
      getCitiesByDeptId,
      setCodigoMunicipio: (val: string) => setState((s) => ({ ...s, codigoMunicipio: val })),
      run,
      refetch,
      refetchActivitiesByCodigo,
    }),
    [
      status,
      loadingComputed,
      loading,
      error,
      data,
      departments,
      cities,
      documents,
      activities,
      codigoMunicipio,
      departmentOptions,
      cityOptionsByDept,
      documentOptions,
      activityOptions,
      getCitiesByDeptId,
      run,
      refetch,
      refetchActivitiesByCodigo,
    ],
  )
}

export default useDataListMun
