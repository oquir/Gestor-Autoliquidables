import { useCallback } from 'react';
import useTabContext from './useTabContext';
import { TypeForm } from './TypeForm';
import { InfoIcon } from '@shared/icons';
import { useThemeContext } from '@shared/providers/theme';
import { useDialogContext } from '@shared/providers/dialog';
import { useIsMobile } from '@shared/lib';

/** Valor permitido para el formulario, derivado de tu constante TypeForm */
const useNavBar = () => {
    const { onChangeForm, typeForm } = useTabContext();
    const { showDialog, hiddenDialog } = useDialogContext();
    const { colors } = useThemeContext();
    const isMobile = useIsMobile();

    /** Obtiene la etiqueta a partir del value */
    const labelOf = useCallback((value: typeof typeForm) => {
        return TypeForm.find((i) => i.value === value)?.label ?? String(value);
    }, []);

    /** Normaliza la etiqueta según sea móvil o no */
    const toLabelFrom = useCallback(
        (value: typeof typeForm) => {
            const base = labelOf(value);
            return isMobile ? base.replace('RIT', '').trim() : base;
        },
        [isMobile, labelOf]
    );

    /** Confirma el cambio y aplica la mutación */
    const confirm = useCallback(
        (next: typeof typeForm) => {
            if (next && next !== typeForm) {
                onChangeForm(next);
            }
            hiddenDialog();
        },
        [hiddenDialog, onChangeForm, typeForm]
    );

    /** Solicita cambio mostrando el diálogo de confirmación */
    const requestChange = useCallback(
        (value: typeof typeForm) => {
            if (value === typeForm) return;

            showDialog({
                open: true,
                title: `¿Cambiar a ${value}?`,
                description: 'Al cambiar se borrarán todos los datos ya ingresados.',
                confirmText: `Cambiar a ${value}`,
                cancelText: 'Mantener',
                onConfirm: () => confirm(value),
                onCancel: hiddenDialog,
                icon: <InfoIcon className="h-16 w-16 text-blue-500" />,
                className: 'fixed inset-0 z-50 flex items-center justify-center',
                colors: colors,
            });
        },
        [typeForm, showDialog, confirm, hiddenDialog, colors]
    );

    return {
        typeForm,
        labelOf,
        toLabelFrom,
        requestChange,
        confirm,
    };
};

export default useNavBar;
