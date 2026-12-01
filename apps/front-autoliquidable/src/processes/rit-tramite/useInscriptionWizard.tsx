import { useMemo, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { useThemeContext } from '@shared/providers/theme';
import { useDialogContext } from '@shared/providers/dialog';
import { useEntityContext } from '@entities/municipality';
import servicePostInsertDataRequest from './InsertDataRequest';
import { ErrorIcon, SuccesIcon } from '@shared/icons';
import { inscriptionSteps } from '@entities/rit-tramite';
import type { InscriptionFormValues } from '@entities/rit-tramite';
import mapInscripcionToSolicitudRitE from './useInscriptionWizard.utils';
import { ACC_FIELDS, RL_FIELDS } from '@features/legal-representative';

const useInscriptionWizard = () => {
    const methods = useForm<InscriptionFormValues>({
        mode: 'onTouched',
        reValidateMode: 'onChange',
        shouldFocusError: true,
    });

    const { trigger } = methods;
    const { codigo } = useEntityContext();
    const { colors } = useThemeContext();
    const { showDialog, hiddenDialog } = useDialogContext();
    const [step, setStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const stepFields = inscriptionSteps[step].fields;

    const labels = useMemo(
        () =>
            inscriptionSteps.map((s) => ({
                primary: s.title,
                secondary: s.subtitle,
            })),
        []
    );

    const next = async () => {
        // si NO estamos en el paso 5 → validación normal
        if (step !== 4) {
            const ok = await trigger(stepFields as unknown as FieldPath<InscriptionFormValues>[]);
            if (!ok) return;
            setStep((prev) => prev + 1);
            return;
        }

        const rlValid = await trigger(RL_FIELDS);
        const accValid = await trigger(ACC_FIELDS);

        if (!rlValid || !accValid) return;

        setStep((prev) => prev + 1);
    };

    const back = () => setStep((prev) => prev - 1);

    const onSubmit = async (data: InscriptionFormValues) => {
        const fd = mapInscripcionToSolicitudRitE(data, codigo);

        try {
            setIsLoading(true);
            const resp = await servicePostInsertDataRequest(fd);

            if (resp.success && resp.result) {
                showDialog({
                    open: true,
                    title: 'Solicitud de inscripción enviada correctamente',
                    description:
                        'Tu solicitud fue enviada exitosamente. Recuerda que recibirás una respuesta dentro de un plazo máximo de 15 días hábiles.',
                    confirmText: 'Cerrar',
                    onConfirm: () => window.location.reload(),
                    icon: <SuccesIcon className="h-16 w-16 text-green-500" />,
                    className: 'fixed inset-0 z-50 flex items-center justify-center',
                    colors: colors,
                });
            } else {
                showDialog({
                    open: true,
                    title: 'No fue posible procesar tu solicitud de inscripción',
                    description:
                        resp.message ||
                        'El servidor no pudo completar la operación. Por favor, intenta nuevamente más tarde.',
                    cancelText: 'Cerrar',
                    onCancel: hiddenDialog,
                    showConfirmButton: false,
                    icon: <ErrorIcon className="h-16 w-16 text-yellow-500" />,
                    className: 'fixed inset-0 z-50 flex items-center justify-center',
                    colors: colors,
                });
            }
        } catch (error) {
            showDialog({
                open: true,
                title: 'Error al enviar la solicitud',
                description:
                    'Ocurrió un error inesperado al procesar tu solicitud. Por favor, vuelve a intentarlo en unos minutos.',
                cancelText: 'Cerrar',
                onCancel: hiddenDialog,
                showConfirmButton: false,
                icon: <ErrorIcon className="h-16 w-16 text-red-500" />,
                className: 'fixed inset-0 z-50 flex items-center justify-center',
                colors: colors,
            });

            console.error('❌ Error inesperado durante la inscripción:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        methods,
        step,
        next,
        back,
        onSubmit,
        labels,
        isLastStep: step === inscriptionSteps.length - 1,
        isLoading,
    };
};

export default useInscriptionWizard;
