import { useMemo, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { useThemeContext } from '@shared/providers/theme';
import { useDialogContext } from '@shared/providers/dialog';
import { useEntityContext } from '@entities/municipality';
import servicePostInsertDataRequest from './InsertDataRequest';
import { ErrorIcon, SuccesIcon } from '@shared/icons';
import { cancelSteps } from '@entities/rit-tramite';
import type { CancelFormValues } from '@entities/rit-tramite';
import mapCancelToSolicitudRitE from './useCancelWizard.utils';

const useCancelWizard = () => {
    const methods = useForm<CancelFormValues>({
        mode: 'onTouched',
        reValidateMode: 'onChange',
    });

    const { trigger } = methods;
    const { colors } = useThemeContext();
    const { codigo } = useEntityContext();
    const { showDialog, hiddenDialog } = useDialogContext();
    const [step, setStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const stepFields = cancelSteps[step].fields;

    const labels = useMemo(
        () =>
            cancelSteps.map((s) => ({
                primary: s.title,
                secondary: s.subtitle,
            })),
        []
    );

    const next = async () => {
        // Validación normal para todos los pasos
        const ok = await trigger(stepFields as unknown as FieldPath<CancelFormValues>[]);
        if (!ok) return;

        setStep((prev) => prev + 1);
    };

    const back = () => setStep((prev) => prev - 1);

    const onSubmit = async (data: CancelFormValues) => {
        const fd = mapCancelToSolicitudRitE(data, codigo);

        try {
            setIsLoading(true);
            const resp = await servicePostInsertDataRequest(fd);

            if (resp.success && resp.result) {
                showDialog({
                    open: true,
                    title: 'Solicitud de cancelación enviada correctamente',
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
                    title: 'No fue posible procesar tu solicitud de cancelación',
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

            console.error('❌ Error inesperado durante la cancelación:', error);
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
        isLastStep: step === cancelSteps.length - 1,
        isLoading,
    };
};

export default useCancelWizard;
