import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useDataListMunContext } from '@entities/catalog';
import {
    buildRuntimeContext,
    coerceIcaPayload,
    hoyEnTexto,
    serviceGetFormSchemaIca,
    servicePostDeclaracionIca,
} from '@entities/declaracion-ica';
import type { DeclaracionIcaE } from '@entities/declaracion-ica';
import { useEntityContext } from '@entities/municipality';
import { ErrorIcon, SuccesIcon } from '@shared/icons';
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
} from '@shared/lib/form-runtime';
import { useDialogContext } from '@shared/providers/dialog';
import { useThemeContext } from '@shared/providers/theme';
import type {
    CatalogOption,
    ExportedField,
    ExportedStep,
    FormExport,
    PreviewState,
    RuntimeContext,
    RuntimeModel,
    RuntimeSnapshot,
    RuntimeValues,
    ValidationResult,
} from '@shared/types';
import type { SchemaFormApi } from '@widgets/schema-form';
import type { WizardStepLabel } from '@widgets/wizard-shell';
import { CATALOGOS_SOPORTADOS, resolverCatalogo } from './catalogResolver';
import type { CatalogosDisponibles } from './catalogResolver.types';
import type { IcaDeclaracionApi, SchemaStatus } from './useIcaDeclaracion.types';
import { emptyGroupItem, firstStepWithError, reconcileState } from './useIcaDeclaracion.utils';

// El flujo entero de ICA: trae el JSON, lo ejecuta, lleva al contribuyente por los pasos y envia el payload; puente entre el motor y la pantalla, con estado propio en bolsa plana (no react-hook-form).

// Un formulario vacio para que el modelo exista desde el primer render, sin preguntar si ya llego el JSON.
const FORMULARIO_VACIO: FormExport = {
    projectMeta: { formId: '', formType: null, version: '', createdAt: '', requires: [] },
    setupConfig: { hasIntroModal: false },
    formSchema: { gridBaseColumns: 16, steps: [] },
};

const SIN_OPCIONES: CatalogOption[] = [];

const useIcaDeclaracion = (): IcaDeclaracionApi => {
    const { colors } = useThemeContext();
    const { codigo } = useEntityContext();
    const { showDialog, hiddenDialog } = useDialogContext();
    const { departments, cities, documents, activities } = useDataListMunContext();

    const [form, setForm] = useState<FormExport | null>(null);
    const [status, setStatus] = useState<SchemaStatus>('idle');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [step, setStep] = useState<number>(0);
    const [introStep, setIntroStep] = useState<number>(0);
    const [introDone, setIntroDone] = useState<boolean>(false);
    // Los errores se revelan por clave, no de golpe: un campo al que no se llego no aparece en rojo.
    const [revealed, setRevealed] = useState<Record<string, boolean>>({});

    // --- El JSON del formulario -----------------------------------------------------------------

    useEffect(() => {
        if (!codigo) return;

        const controller = new AbortController();
        setStatus('loading');
        setError(null);

        serviceGetFormSchemaIca(codigo, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return;

                if (!response.success || !response.result) {
                    setStatus('error');
                    setError(response.message || 'No fue posible cargar el formulario.');

                    return;
                }

                // El formulario pide algo que esta version no sabe hacer: ejecutarlo a medias haria
                // declarar al contribuyente algo distinto de lo que el municipio armo, sin aviso.
                const faltantes: string[] = unsupportedRequires(
                    response.result.projectMeta.requires,
                    CATALOGOS_SOPORTADOS
                );
                if (faltantes.length > 0) {
                    setStatus('error');
                    setError(
                        'Este formulario usa funciones que esta versión del aplicativo todavía no tiene. Intente nuevamente más tarde.'
                    );
                    console.error(
                        'El formulario de ICA pide lo que este consumidor no soporta:',
                        faltantes
                    );

                    return;
                }

                setForm(response.result);
                setStatus('success');
            })
            .catch((cause: unknown) => {
                if (controller.signal.aborted) return;

                setStatus('error');
                setError('No fue posible cargar el formulario.');
                console.error('Error al cargar el schema de ICA:', cause);
            });

        return () => controller.abort();
    }, [codigo]);

    // --- El motor -------------------------------------------------------------------------------

    const model: RuntimeModel = useMemo(() => buildRuntimeModel(form ?? FORMULARIO_VACIO), [form]);

    const [state, setState] = useState<PreviewState>(() => createInitialState(model));

    useEffect(() => {
        setState((previous) => reconcileState(model, previous));
    }, [model]);

    // hoy se fija una vez por montaje: recalcularlo en cada render resolveria el formulario entero sin motivo.
    const hoy: string = useMemo(() => hoyEnTexto(), []);
    const context: RuntimeContext = useMemo(
        () => buildRuntimeContext(model.declaracion, hoy),
        [model.declaracion, hoy]
    );

    const snapshot: RuntimeSnapshot = useMemo(
        () => resolveRuntime(model, state, context),
        [model, state, context]
    );
    const validation: ValidationResult = useMemo(
        () => validateRuntime(model, snapshot, context),
        [model, snapshot, context]
    );

    // --- Catalogos ------------------------------------------------------------------------------

    const catalogos: CatalogosDisponibles = useMemo(
        () => ({ departments, cities, documents, activities }),
        [departments, cities, documents, activities]
    );

    // Cache por catalogo y padre en una ref (no useMemo, para poder tirarlo durante el render): sin el, cada tecla reconstruiria las 425 opciones.
    const cacheRef = useRef<{ datos: CatalogosDisponibles; mapa: Map<string, CatalogOption[]> }>({
        datos: catalogos,
        mapa: new Map(),
    });
    if (cacheRef.current.datos !== catalogos) {
        cacheRef.current = { datos: catalogos, mapa: new Map() };
    }
    const cacheCatalogos: Map<string, CatalogOption[]> = cacheRef.current.mapa;

    const optionsFor = useCallback(
        (field: ExportedField, scopeValues: RuntimeValues): CatalogOption[] => {
            const dataSource = field.dataSource;
            // Sin dataSource, las opciones son las que trae el JSON.
            if (!dataSource) return field.options ?? SIN_OPCIONES;

            const padre: unknown = dataSource.dependsOn
                ? scopeValues[dataSource.dependsOn]
                : undefined;
            const clave = `${dataSource.catalog}|${padre === undefined || padre === null ? '' : String(padre)}`;

            const cacheado: CatalogOption[] | undefined = cacheCatalogos.get(clave);
            if (cacheado) return cacheado;

            const opciones: CatalogOption[] = resolverCatalogo(
                dataSource.catalog,
                catalogos,
                padre
            );
            cacheCatalogos.set(clave, opciones);

            return opciones;
        },
        [catalogos, cacheCatalogos]
    );

    // --- Escritura ------------------------------------------------------------------------------

    const setValue = useCallback(
        (name: string, value: unknown, groupId?: string, index?: number) => {
            setState((previous) => {
                const item: RuntimeValues =
                    groupId !== undefined && index !== undefined
                        ? (previous.groups[groupId]?.[index] ?? {})
                        : {};
                const field: ExportedField | undefined = model.fieldsByName.get(name);

                // Los fills se copian al MISMO ambito y solo si el campo los declara (evita reconstruir el catalogo en cada tecla).
                const filled: RuntimeValues =
                    field && hasFills(field)
                        ? resolveFills(
                              field,
                              value,
                              optionsFor(field, { ...previous.values, ...item })
                          )
                        : {};

                if (groupId === undefined || index === undefined) {
                    return {
                        ...previous,
                        values: { ...previous.values, [name]: value, ...filled },
                    };
                }

                const items: RuntimeValues[] = [...(previous.groups[groupId] ?? [])];
                items[index] = { ...items[index], [name]: value, ...filled };

                return { ...previous, groups: { ...previous.groups, [groupId]: items } };
            });
        },
        [model, optionsFor]
    );

    const addGroupItem = useCallback(
        (groupId: string) => {
            setState((previous) => ({
                ...previous,
                groups: {
                    ...previous.groups,
                    [groupId]: [
                        ...(previous.groups[groupId] ?? []),
                        emptyGroupItem(model, groupId),
                    ],
                },
            }));
        },
        [model]
    );

    const removeGroupItem = useCallback((groupId: string, index: number) => {
        setState((previous) => ({
            ...previous,
            groups: {
                ...previous.groups,
                [groupId]: (previous.groups[groupId] ?? []).filter(
                    (_, position) => position !== index
                ),
            },
        }));
    }, []);

    // --- Validacion por pantalla ----------------------------------------------------------------

    // Revela los errores de esas claves y responde si la pantalla quedo limpia.
    const validateKeys = useCallback(
        (keys: string[]): boolean => {
            setRevealed((previous) => {
                const next: Record<string, boolean> = { ...previous };
                for (const key of keys) next[key] = true;

                return next;
            });

            return keys.every((key) => validation.errors[key] === undefined);
        },
        [validation.errors]
    );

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
        ]
    );

    // --- El modal introductorio -----------------------------------------------------------------

    const introOpen: boolean = model.hasIntroModal && !introDone;

    const nextIntro = useCallback(() => {
        const paso: ExportedStep | undefined = model.introSteps[introStep];
        if (!paso) return;

        if (!validateKeys(stepErrorKeys(paso, snapshot))) return;

        if (introStep < model.introSteps.length - 1) {
            setIntroStep((previous) => previous + 1);

            return;
        }

        setIntroDone(true);
    }, [model, introStep, snapshot, validateKeys]);

    const backIntro = useCallback(() => setIntroStep((previous) => Math.max(0, previous - 1)), []);

    // --- El wizard ------------------------------------------------------------------------------

    // Un paso oculto no se navega ni se cuenta en el stepper, pero sus campos calculan y viajan igual.
    const pasos: ExportedStep[] = useMemo(() => visibleSteps(model), [model]);

    const labels: WizardStepLabel[] = useMemo(
        () => pasos.map((paso) => ({ primary: paso.title, secondary: paso.subtitle })),
        [pasos]
    );

    const isLastStep: boolean = pasos.length > 0 && step === pasos.length - 1;

    const next = useCallback(() => {
        const paso: ExportedStep | undefined = pasos[step];
        if (!paso) return;

        if (!validateKeys(stepErrorKeys(paso, snapshot))) return;

        setStep((previous) => Math.min(previous + 1, pasos.length - 1));
    }, [pasos, step, snapshot, validateKeys]);

    const back = useCallback(() => setStep((previous) => Math.max(0, previous - 1)), []);

    // --- Envio ----------------------------------------------------------------------------------

    // El submit revisa TODAS las pantallas visibles, incluido el modal: volver atras puede romper un
    // check ya pasado. allSteps deja fuera los ocultos, asi el indice coincide con el del wizard.
    const claves: string[][] = useMemo(
        () => allSteps(model).map((paso) => stepErrorKeys(paso, snapshot)),
        [model, snapshot]
    );

    const enviar = useCallback(async (): Promise<void> => {
        const declaracion: DeclaracionIcaE = coerceIcaPayload(buildPayload(model, snapshot));
        // El codigo del municipio lo pone el front (?c= de la URL), no el formulario.
        declaracion.contribuyente = {
            ...declaracion.contribuyente,
            codigoMunicipio: codigo ?? undefined,
        };

        try {
            setIsLoading(true);
            const respuesta = await servicePostDeclaracionIca(declaracion);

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
                });

                return;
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
            });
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
            });

            console.error('Error inesperado al enviar la declaración de ICA:', cause);
        } finally {
            setIsLoading(false);
        }
    }, [model, snapshot, codigo, colors, showDialog, hiddenDialog]);

    // Guarda contra el doble envio: un Enter repetido llega antes de que React repinte isLoading.
    const enviando = useRef<boolean>(false);

    const onSubmit = useCallback(
        (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            if (enviando.current) return;

            if (!validateKeys(claves.flat())) {
                const fallido: number | null = firstStepWithError(claves, validation.errors);
                // El modal ocupa los primeros indices de claves; si el problema esta ahi se reabre, no se mueve el paso.
                if (fallido === null) return;

                if (fallido < model.introSteps.length) {
                    setIntroDone(false);
                    setIntroStep(fallido);

                    return;
                }

                setStep(fallido - model.introSteps.length);

                return;
            }

            enviando.current = true;
            void enviar().finally(() => {
                enviando.current = false;
            });
        },
        [claves, validateKeys, validation.errors, model.introSteps.length, enviar]
    );

    return {
        schema,
        status,
        error,
        issues: validation.issues,
        introOpen,
        introStep,
        nextIntro,
        backIntro,
        step,
        labels,
        isLastStep,
        isLoading,
        next,
        back,
        onSubmit,
    };
};

export default useIcaDeclaracion;
