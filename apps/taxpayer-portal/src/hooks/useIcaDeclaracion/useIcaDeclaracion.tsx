import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useDataListMunContext } from '../../providers/catalog'
import { useDialogContext } from '../../providers/dialog'
import { useEntityContext } from '../../providers/municipality'
import { useThemeContext } from '../../providers/theme'
import { ErrorIcon, SuccesIcon } from '../../components/icons'
import { buildRuntimeContext, hoyEnTexto } from '../../lib/contextTables'
import { coerceIcaPayload } from '../../lib/payloadSchema'
import { CATALOGOS_SOPORTADOS, resolverCatalogo } from '../../lib/catalogResolver'
import type { CatalogosDisponibles } from '../../lib/catalogResolver'
import serviceGetFormSchemaIca from '../../services/formSchema'
import type { OrigenFormulario } from '../../services/formSchema.types'
import servicePostDeclaracionIca from '../../services/declaracionIca'
import {
  allSteps,
  buildPayload,
  createInitialState,
  buildRuntimeModel,
  hasFills,
  resolveFills,
  resolveRuntime,
  stepErrorKeys,
  unsupportedRequires,
  validateRuntime,
  visibleSteps,
} from '../../lib/form-runtime'
import type {
  CatalogOption,
  DeclaracionIcaE,
  ExportedField,
  ExportedStep,
  FormExport,
  PreviewState,
  RuntimeContext,
  RuntimeModel,
  RuntimeSnapshot,
  RuntimeValues,
  SchemaFormApi,
  StepAdvanceOutcome,
  ValidationResult,
  WizardStepLabel,
} from '../../types'
import type { IcaDeclaracionApi, SchemaStatus } from './useIcaDeclaracion.types'
import {
  cacheDeCatalogos,
  emptyGroupItem,
  firstStepWithError,
  reconcileState,
} from './useIcaDeclaracion.utils'

// El flujo entero de ICA: trae el JSON, lo ejecuta, lleva al contribuyente por los pasos y envia el payload; puente entre el motor y la pantalla, con estado propio en bolsa plana (no react-hook-form).

// Un formulario vacio para que el modelo exista desde el primer render, sin preguntar si ya llego el JSON.
const FORMULARIO_VACIO: FormExport = {
  projectMeta: { formId: '', formType: null, version: '', createdAt: '', requires: [] },
  setupConfig: { hasIntroModal: false },
  formSchema: { gridBaseColumns: 16, steps: [] },
}

const SIN_OPCIONES: CatalogOption[] = []

const useIcaDeclaracion = (): IcaDeclaracionApi => {
  const { colors } = useThemeContext()
  const { codigo } = useEntityContext()
  const { showDialog, hiddenDialog } = useDialogContext()
  const { departments, cities, documents, activities } = useDataListMunContext()

  const [form, setForm] = useState<FormExport | null>(null)
  // De dónde salió: publicado por FormMaker o el ICA de fábrica (la pantalla lo dice).
  const [origen, setOrigen] = useState<OrigenFormulario | null>(null)
  const [publicacion, setPublicacion] = useState<{ version: number; publicadoEn: string } | null>(
    null,
  )
  const [status, setStatus] = useState<SchemaStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [step, setStep] = useState<number>(0)
  const [introStep, setIntroStep] = useState<number>(0)
  const [introDone, setIntroDone] = useState<boolean>(false)
  // Los errores se revelan por clave, no de golpe: un campo al que no se llego no aparece en rojo.
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})

  // --- El JSON del formulario -----------------------------------------------------------------

  // Al llegar un codigo nuevo, la carga arranca en el mismo render (se ajusta aqui y no en el
  // efecto, que solo pide el formulario).
  const [codigoPedido, setCodigoPedido] = useState<string | null>(null)
  if (codigo && codigo !== codigoPedido) {
    setCodigoPedido(codigo)
    setStatus('loading')
    setError(null)
  }

  useEffect(() => {
    if (!codigo) return

    const controller = new AbortController()

    serviceGetFormSchemaIca(codigo)
      .then((response) => {
        if (controller.signal.aborted) return

        if (!response.success || !response.result) {
          setStatus('error')
          setError(response.message || 'No fue posible cargar el formulario.')

          return
        }

        // El formulario pide algo que esta version no sabe hacer: ejecutarlo a medias haria
        // declarar al contribuyente algo distinto de lo que el municipio armo, sin aviso.
        const faltantes: string[] = unsupportedRequires(
          response.result.projectMeta.requires,
          CATALOGOS_SOPORTADOS,
        )
        if (faltantes.length > 0) {
          setStatus('error')
          setError(
            'Este formulario usa funciones que esta versión del aplicativo todavía no tiene. Intente nuevamente más tarde.',
          )
          console.error('El formulario de ICA pide lo que este consumidor no soporta:', faltantes)

          return
        }

        setForm(response.result)
        setOrigen(response.origen)
        setPublicacion(
          response.version !== undefined && response.publicadoEn !== undefined
            ? { version: response.version, publicadoEn: response.publicadoEn }
            : null,
        )
        setStatus('success')
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return

        setStatus('error')
        setError('No fue posible cargar el formulario.')
        console.error('Error al cargar el schema de ICA:', cause)
      })

    return () => controller.abort()
  }, [codigo])

  // --- El motor -------------------------------------------------------------------------------

  const model: RuntimeModel = useMemo(() => buildRuntimeModel(form ?? FORMULARIO_VACIO), [form])

  const [state, setState] = useState<PreviewState>(() => createInitialState(model))

  // Cuando el modelo cambia (llego otro formulario), el estado se concilia en el mismo render.
  const [modeloPrevio, setModeloPrevio] = useState<RuntimeModel>(model)
  if (model !== modeloPrevio) {
    setModeloPrevio(model)
    setState((previous) => reconcileState(model, previous))
  }

  // hoy se fija una vez por montaje: recalcularlo en cada render resolveria el formulario entero sin motivo.
  const hoy: string = useMemo(() => hoyEnTexto(), [])
  const context: RuntimeContext = useMemo(
    () => buildRuntimeContext(model.declaracion, hoy),
    [model.declaracion, hoy],
  )

  const snapshot: RuntimeSnapshot = useMemo(
    () => resolveRuntime(model, state, context),
    [model, state, context],
  )
  // El snapshot del ultimo render confirmado, para lo que corre al pulsar un boton (Siguiente,
  // Continuar, Enviar). Asi esas funciones no cambian con cada tecla y el pie del wizard no se
  // redibuja al escribir (docs/Rendimiento.md). Un clic llega despues del commit, asi que leen el
  // mismo snapshot que se ve en pantalla.
  const snapshotRef = useRef<RuntimeSnapshot>(snapshot)
  useLayoutEffect(() => {
    snapshotRef.current = snapshot
  }, [snapshot])
  // En cada tecla se validan solo las claves reveladas, las unicas cuyo error se ve: las demas
  // armarian decenas de ZodError que nadie mira (docs/Rendimiento.md). Lo que se revela al pulsar
  // Siguiente o Enviar se valida en ese momento, en revealKeys.
  const revealedKeys: ReadonlySet<string> = useMemo(
    () => new Set(Object.keys(revealed).filter((key) => revealed[key])),
    [revealed],
  )
  const validation: ValidationResult = useMemo(
    () => validateRuntime(model, snapshot, context, revealedKeys),
    [model, snapshot, context, revealedKeys],
  )

  // --- Catalogos ------------------------------------------------------------------------------

  const catalogos: CatalogosDisponibles = useMemo(
    () => ({ departments, cities, documents, activities }),
    [departments, cities, documents, activities],
  )

  const cacheCatalogos: Map<string, CatalogOption[]> = cacheDeCatalogos(catalogos)

  const optionsFor = useCallback(
    (field: ExportedField, scopeValues: RuntimeValues): CatalogOption[] => {
      const dataSource = field.dataSource
      // Sin dataSource, las opciones son las que trae el JSON.
      if (!dataSource) return field.options ?? SIN_OPCIONES

      const padre: unknown = dataSource.dependsOn ? scopeValues[dataSource.dependsOn] : undefined
      const clave = `${dataSource.catalog}|${padre === undefined || padre === null ? '' : String(padre)}`

      const cacheado: CatalogOption[] | undefined = cacheCatalogos.get(clave)
      if (cacheado) return cacheado

      const opciones: CatalogOption[] = resolverCatalogo(dataSource.catalog, catalogos, padre)
      cacheCatalogos.set(clave, opciones)

      return opciones
    },
    [catalogos, cacheCatalogos],
  )

  // --- Escritura ------------------------------------------------------------------------------

  const setValue = useCallback(
    (name: string, value: unknown, groupId?: string, index?: number) => {
      setState((previous) => {
        const item: RuntimeValues =
          groupId !== undefined && index !== undefined
            ? (previous.groups[groupId]?.[index] ?? {})
            : {}
        const field: ExportedField | undefined = model.fieldsByName.get(name)

        // Los fills se copian al MISMO ambito y solo si el campo los declara (evita reconstruir el catalogo en cada tecla).
        const filled: RuntimeValues =
          field && hasFills(field)
            ? resolveFills(field, value, optionsFor(field, { ...previous.values, ...item }))
            : {}

        if (groupId === undefined || index === undefined) {
          return {
            ...previous,
            values: { ...previous.values, [name]: value, ...filled },
          }
        }

        const items: RuntimeValues[] = [...(previous.groups[groupId] ?? [])]
        items[index] = { ...items[index], [name]: value, ...filled }

        return { ...previous, groups: { ...previous.groups, [groupId]: items } }
      })
    },
    [model, optionsFor],
  )

  const addGroupItem = useCallback(
    (groupId: string) => {
      setState((previous) => ({
        ...previous,
        groups: {
          ...previous.groups,
          [groupId]: [...(previous.groups[groupId] ?? []), emptyGroupItem(model, groupId)],
        },
      }))
    },
    [model],
  )

  const removeGroupItem = useCallback((groupId: string, index: number) => {
    setState((previous) => ({
      ...previous,
      groups: {
        ...previous.groups,
        [groupId]: (previous.groups[groupId] ?? []).filter((_, position) => position !== index),
      },
    }))
  }, [])

  // --- Validacion por pantalla ----------------------------------------------------------------

  // Revela esas claves y devuelve sus errores, validados en el momento con el snapshot en pantalla:
  // la validacion de arriba solo conoce las que ya estaban reveladas.
  const revealKeys = useCallback(
    (keys: string[]): Record<string, string> => {
      setRevealed((previous) => {
        const next: Record<string, boolean> = { ...previous }
        for (const key of keys) next[key] = true

        return next
      })

      return validateRuntime(model, snapshotRef.current, context, new Set(keys)).errors
    },
    [model, context],
  )

  const schema: SchemaFormApi = useMemo(
    () => ({
      model,
      snapshot,
      errors: validation.errors,
      revealed,
      setValue,
      addGroupItem,
      removeGroupItem,
      optionsFor,
    }),
    [
      model,
      snapshot,
      validation.errors,
      revealed,
      setValue,
      addGroupItem,
      removeGroupItem,
      optionsFor,
    ],
  )

  // --- El modal introductorio -----------------------------------------------------------------

  const introOpen: boolean = model.hasIntroModal && !introDone

  const introCount: number = model.introSteps.length

  // Dice que paso para que la carcasa mueva el foco y lo anuncie (hooks/useWizardFocus).
  const nextIntro = useCallback((): StepAdvanceOutcome => {
    const paso: ExportedStep | undefined = model.introSteps[introStep]
    if (!paso) return { kind: 'blocked', errorCount: 0 }

    const errorCount: number = Object.keys(
      revealKeys(stepErrorKeys(paso, snapshotRef.current)),
    ).length
    if (errorCount > 0) return { kind: 'blocked', errorCount }

    if (introStep < model.introSteps.length - 1) {
      setIntroStep((previous) => previous + 1)

      return { kind: 'moved' }
    }

    setIntroDone(true)

    return { kind: 'closed' }
  }, [model, introStep, revealKeys])

  const backIntro = useCallback(() => setIntroStep((previous) => Math.max(0, previous - 1)), [])

  // --- El wizard ------------------------------------------------------------------------------

  // Un paso oculto no se navega ni se cuenta en el stepper, pero sus campos calculan y viajan igual.
  const pasos: ExportedStep[] = useMemo(() => visibleSteps(model), [model])

  const labels: WizardStepLabel[] = useMemo(
    () => pasos.map((paso) => ({ primary: paso.title, secondary: paso.subtitle })),
    [pasos],
  )

  const isLastStep: boolean = pasos.length > 0 && step === pasos.length - 1

  const next = useCallback((): StepAdvanceOutcome => {
    const paso: ExportedStep | undefined = pasos[step]
    if (!paso) return { kind: 'blocked', errorCount: 0 }

    const errorCount: number = Object.keys(
      revealKeys(stepErrorKeys(paso, snapshotRef.current)),
    ).length
    if (errorCount > 0) return { kind: 'blocked', errorCount }

    setStep((previous) => Math.min(previous + 1, pasos.length - 1))

    return { kind: 'moved' }
  }, [pasos, step, revealKeys])

  const back = useCallback(() => setStep((previous) => Math.max(0, previous - 1)), [])

  // --- Envio ----------------------------------------------------------------------------------

  const enviar = useCallback(async (): Promise<void> => {
    const declaracion: DeclaracionIcaE = coerceIcaPayload(buildPayload(model, snapshotRef.current))
    // El codigo del municipio lo pone el front (?c= de la URL), no el formulario.
    declaracion.contribuyente = {
      ...declaracion.contribuyente,
      codigoMunicipio: codigo ?? undefined,
    }

    try {
      setIsLoading(true)
      const respuesta = await servicePostDeclaracionIca(declaracion)

      if (respuesta.success) {
        showDialog({
          open: true,
          title: 'Declaración enviada correctamente',
          description:
            'Su declaración de industria y comercio fue recibida. El comprobante llegará al correo electrónico registrado.',
          confirmText: 'Cerrar',
          onConfirm: () => window.location.reload(),
          icon: <SuccesIcon className="h-16 w-16 text-green-500" />,
          className: 'fixed inset-0 z-50 flex items-center justify-center',
          colors,
        })

        return
      }

      showDialog({
        open: true,
        title: 'No fue posible procesar su declaración',
        description:
          respuesta.message ||
          'El servidor no pudo completar la operación. Por favor, intente nuevamente más tarde.',
        cancelText: 'Cerrar',
        onCancel: hiddenDialog,
        showConfirmButton: false,
        icon: <ErrorIcon className="h-16 w-16 text-yellow-500" />,
        className: 'fixed inset-0 z-50 flex items-center justify-center',
        colors,
      })
    } catch (cause: unknown) {
      showDialog({
        open: true,
        title: 'Error al enviar la declaración',
        description:
          'Ocurrió un error inesperado al procesar su declaración. Por favor, vuelva a intentarlo en unos minutos.',
        cancelText: 'Cerrar',
        onCancel: hiddenDialog,
        showConfirmButton: false,
        icon: <ErrorIcon className="h-16 w-16 text-red-500" />,
        className: 'fixed inset-0 z-50 flex items-center justify-center',
        colors,
      })

      console.error('Error inesperado al enviar la declaración de ICA:', cause)
    } finally {
      setIsLoading(false)
    }
  }, [model, codigo, colors, showDialog, hiddenDialog])

  // Guarda contra el doble envio: un Enter repetido llega antes de que React repinte isLoading.
  const enviando = useRef<boolean>(false)

  // Lo llama el submit del formulario (la carcasa hace el preventDefault). Con errores lleva a la
  // pantalla del primero; la carcasa le pone el foco despues del render que la muestra.
  const submit = useCallback((): StepAdvanceOutcome => {
    if (enviando.current) return { kind: 'submitted' }

    // El submit revisa TODAS las pantallas visibles, incluido el modal: volver atras puede romper
    // un check ya pasado. allSteps deja fuera los ocultos, asi el indice coincide con el del wizard.
    const claves: string[][] = allSteps(model).map((paso) =>
      stepErrorKeys(paso, snapshotRef.current),
    )
    const errores: Record<string, string> = revealKeys(claves.flat())
    const errorCount: number = Object.keys(errores).length
    if (errorCount > 0) {
      const fallido: number | null = firstStepWithError(claves, errores)
      // El modal ocupa los primeros indices de claves; si el problema esta ahi se reabre, no se mueve el paso.
      if (fallido !== null && fallido < model.introSteps.length) {
        setIntroDone(false)
        setIntroStep(fallido)
      } else if (fallido !== null) {
        setStep(fallido - model.introSteps.length)
      }

      return { kind: 'blocked', errorCount }
    }

    enviando.current = true
    void enviar().finally(() => {
      enviando.current = false
    })

    return { kind: 'submitted' }
  }, [model, revealKeys, enviar])

  return {
    schema,
    status,
    error,
    origen,
    publicacion,
    issues: validation.issues,
    introOpen,
    introStep,
    introCount,
    nextIntro,
    backIntro,
    step,
    labels,
    isLastStep,
    isLoading,
    next,
    back,
    submit,
  }
}

export default useIcaDeclaracion
