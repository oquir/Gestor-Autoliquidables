import { useEffect, useMemo, useRef, useState } from 'react';
import { useFormContext, useWatch, type Path } from 'react-hook-form';
import type { InscriptionFormValues } from '@entities/rit-tramite';
import type { RepLegMock } from '@entities/municipality';
import { RL_FIELDS, ACC_FIELDS, FILES_ACC, type TabKey } from './useLegalRepresentative.types';

const useLegalRepresentative = (config?: RepLegMock) => {
    const {
        formState: { errors },
        setValue,
        clearErrors,
        trigger,
    } = useFormContext<InscriptionFormValues>();

    const cuenta = useWatch({ name: 'cuentaConContadorRevisor' }) as 'SI' | 'NO' | undefined;

    const isNo = cuenta === 'NO';
    const isYes = cuenta === 'SI';

    const isAccEnabled = !!config?.accountant?.enabled;
    const isAccOptional = !!config?.accountant?.optional;

    // 🟦 Tabs dinámicos
    const tabs = useMemo(() => {
        const list: Array<{ key: TabKey; label: string }> = [];

        if (config?.showLegalRep !== false) {
            list.push({ key: 'rl', label: 'Representante Legal' });
        }

        if (isAccEnabled) {
            list.push({
                key: 'acc',
                label:
                    config.accountant?.label ??
                    (isAccOptional ? '¿Cuenta con Contador o Revisor?' : 'Contador / Revisor'),
            });
        }

        return list;
    }, [config, isAccEnabled, isAccOptional]);

    const [active, setActive] = useState<TabKey>('rl');

    // Si cambia la configuración dinamicamente, ajustamos la tab activa
    useEffect(() => {
        if (!tabs.some((t) => t.key === active)) {
            setActive(tabs[0]?.key ?? 'rl');
        }
    }, [tabs, active]);

    // 🟧 Errores dinámicos
    const hasError = (fields: Array<Path<InscriptionFormValues>>) =>
        fields.some((f) => !!errors[f]);

    const rlHasErr = hasError(RL_FIELDS);
    const accHasErr = hasError(ACC_FIELDS);

    // 🟩 Focusing accesible
    const rlBtnRef = useRef<HTMLButtonElement>(null);
    const accBtnRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (active !== 'rl' && rlHasErr && !accHasErr) rlBtnRef.current?.focus();
        if (active !== 'acc' && accHasErr && !rlHasErr) accBtnRef.current?.focus();
        if (active === 'acc' && rlHasErr && accHasErr) rlBtnRef.current?.focus();
    }, [active, rlHasErr, accHasErr]);

    // 🟦 Inicialización SI / NO
    useEffect(() => {
        if (!isAccEnabled) return;

        if (!isAccOptional) {
            // obligatorio → siempre SI
            if (cuenta !== 'SI')
                setValue('cuentaConContadorRevisor', 'SI', { shouldValidate: true });
        } else {
            // opcional → default NO
            if (!cuenta) setValue('cuentaConContadorRevisor', 'NO', { shouldValidate: false });
        }
    }, [isAccEnabled, isAccOptional, cuenta, setValue]);

    // 🟥 Reset automático de ACC dinámico
    // Reset de campos ACC cuando selecciona NO
    useEffect(() => {
        if (!isNo) return;

        // 🔹 Campos de texto ACC (automático)
        const TEXT_ACC = ACC_FIELDS.filter((f) => !FILES_ACC.includes(f));

        TEXT_ACC.forEach((field) => {
            setValue(field, '' as unknown as InscriptionFormValues[typeof field], {
                shouldValidate: false,
            });
        });

        // 🔹 Limpiar archivos
        const emptyFiles: FileList =
            typeof window !== 'undefined' ? new DataTransfer().files : ({} as FileList);

        FILES_ACC.forEach((field) => {
            setValue(field, emptyFiles as InscriptionFormValues[typeof field], {
                shouldValidate: false,
            });
        });

        clearErrors(ACC_FIELDS);
    }, [isNo, setValue, clearErrors]);

    // 🟩 Revalidar automáticamente ACC cuando selecciona SI
    useEffect(() => {
        if (isYes) trigger(ACC_FIELDS);
    }, [isYes, trigger]);

    return {
        tabs,
        active,
        setActive,
        rlHasErr,
        accHasErr,
        rlBtnRef,
        accBtnRef,
        isAccEnabled,
        isAccOptional,
        isYes,
        isNo,
    };
};

export default useLegalRepresentative;
